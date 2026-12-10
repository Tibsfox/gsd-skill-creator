/**
 * Dream gateway tools -- read-only MCP access to the dream wiki's api/ export.
 *
 * Registers four tools over `<wikiDir>/api/latest.json` (the record of the
 * latest dream, as written by renderDreamWiki):
 *   - dream_latest -- bounded digest of the latest dream (src/dream/digest.ts)
 *   - dream_ideas  -- ranked ideas, filtered by status and seed kind
 *   - dream_memory -- one memory note (name, description, type, findings)
 *   - dream_search -- keyword search over ideas, findings and memory notes
 *
 * Read-only: nothing is written anywhere. Withheld material is filtered again
 * at read time with the dream engine's one scrub (privacy.ts scrubDreamRecord)
 * and, when a memory directory is configured, the CURRENT withheld set of that
 * store (withheldIdsOf over every memory file's frontmatter and body markers
 * plus the MEMORY.md index flags), so a memory withheld after the last dream
 * is not served. A configured memory directory that cannot be read fails
 * closed: the tools refuse to serve. Memory bodies are never
 * in the export and never returned, home-directory paths are scrubbed from
 * every string value of every response, every list and string is bounded, and
 * the export file itself is size-capped.
 *
 * @module mcp/gateway/tools/dream-tools
 */

import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { DreamSessionRecord, DreamFinding, MemoryDoc, MemoryIndex, MemoryNote } from '../../../dream/types.js';
import { isStubRecord } from '../../../dream/types.js';
import type { IdeaEntry } from '../../../dream/ideation.js';
import { dreamDigest, formatDigest } from '../../../dream/digest.js';
import { scrubRecord, sessionSlug } from '../../../dream/wiki.js';
import { scrubDreamRecord } from '../../../dream/privacy.js';
import { scrubHomePaths } from '../../../dream/session.js';
import { isWithheldText, parseMemoryDoc, parseMemoryIndex, withheldIdsOf, type WithheldSet } from '../../../dream/memory-docs.js';
// ── Options and limits ─────────────────────────────────────────────────────

/** Configuration for the dream tools. */
export interface DreamToolsConfig {
  /** The dream wiki directory (the one holding api/latest.json). */
  wikiDir: string;
  /** Clock for the digest's age, epoch ms. Defaults to the system clock. */
  now?: () => number;
  /**
   * The file-memory directory the dream read (the one holding MEMORY.md).
   * When given, the current withheld set of that store (frontmatter and body
   * markers of every memory file, plus MEMORY.md index flags) is applied at
   * read time, even when the flag was added after the last dream. When given
   * but unreadable, every tool refuses to serve (fail closed).
   */
  memoryDir?: string;
}

/** Names of the tools this module registers (all read-only). */
export const DREAM_TOOL_NAMES = ['dream_latest', 'dream_ideas', 'dream_memory', 'dream_search'] as const;

/** Longest string returned in any field (except the digest markdown). */
export const DREAM_MAX_STRING = 300;
/** Longest digest markdown returned by dream_latest. */
export const DREAM_MAX_MARKDOWN = 4000;
/** Largest api/latest.json accepted, in bytes; a bigger file is refused. */
export const DREAM_MAX_FILE_BYTES = 8 * 1024 * 1024;
/** Largest number of list items any tool returns. */
export const DREAM_MAX_LIMIT = 50;
/** Largest number of findings attached to one memory note. */
export const DREAM_MAX_MEMORY_FINDINGS = 20;
/** Largest number of count entries dream_latest returns. */
export const DREAM_MAX_COUNTS = 40;
/** Largest number of seed kinds listed per idea. */
export const DREAM_MAX_KINDS = 8;
/** Largest number of memory files read for the withheld set; more fails closed. */
export const DREAM_MAX_MEMORY_FILES = 5000;

const NO_DREAM = 'No dream found in the wiki directory (api/latest.json is missing or unreadable). Run `skill-creator dream` first.';
/** Error when the configured memory directory cannot be read (fail closed). */
export const DREAM_MEMORY_UNREADABLE = 'The memory directory configured for withheld flags is missing or unreadable, so withheld memories cannot be checked; the dream tools refuse to serve. Pass --dream-memory-dir <dir> to the gateway.';

// ── Helpers ────────────────────────────────────────────────────────────────

function clip(s: string | undefined, max = DREAM_MAX_STRING): string {
  const t = s ?? '';
  return t.length <= max ? t : t.slice(0, max - 3) + '...';
}

type ToolResult = { content: [{ type: 'text'; text: string }]; isError?: boolean };

/**
 * JSON envelope. Home-directory paths are scrubbed from every string value
 * before serializing (JSON doubles backslashes, so scrubbing the serialized
 * text would miss Windows paths), and once more over the text for keys.
 */
function jsonContent(data: unknown): ToolResult {
  const text = JSON.stringify(data, (_k, v: unknown) => (typeof v === 'string' ? scrubHomePaths(v) : v), 2);
  return { content: [{ type: 'text' as const, text: scrubHomePaths(text) }] };
}

/** Clip every string in a JSON-like value. */
function clipDeep<T>(v: T, max = DREAM_MAX_STRING): T {
  if (typeof v === 'string') return clip(v, max) as T;
  if (Array.isArray(v)) return v.map((x) => clipDeep(x, max)) as T;
  if (v !== null && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clipDeep(x, max)])) as T;
  return v;
}

function errorContent(message: string): ToolResult {
  return { ...jsonContent({ error: message }), isError: true };
}

const isHiddenText = (...parts: (string | undefined)[]) => parts.some((p) => isWithheldText(p));

/** A memory note that must not be surfaced. */
export function isWithheldNote(m: Pick<MemoryNote, 'id' | 'name' | 'description' | 'withheld'>): boolean {
  return m.withheld === true || isHiddenText(m.id, m.name, m.description);
}

// Nested shape check: entries the tools read must have the right types.
const str = z.string();
const strs = z.array(z.string());
const RecordSchema = z.object({
  schema: z.literal(1),
  dreamId: str,
  now: z.number(),
  gate: z.object({ fire: z.boolean(), reason: str }).passthrough(),
  counts: z.record(z.string(), z.unknown()),
  phases: z.array(z.object({
    id: str, title: str, stats: z.record(z.string(), z.unknown()),
    findings: z.array(z.object({ id: str, title: str, detail: str, action: str, severity: str, memoryIds: strs, evidence: z.array(z.unknown()) }).passthrough()),
  }).passthrough()),
  memories: z.array(z.object({
    id: str, name: str, description: str, type: str, links: strs, findingIds: strs, withheld: z.boolean().optional(),
  }).passthrough()),
  ideas: z.array(z.object({
    id: str, title: str, status: str, kinds: strs, note: str.optional(),
    seeds: z.array(z.object({ source: str, text: str }).passthrough()),
    bridge: z.object({ arxiv: str, text: str }).passthrough().optional(),
  }).passthrough()).optional(),
}).passthrough();

/** Parsed and scrubbed records, keyed by file path, reused while mtime and size match. */
const recordCache = new Map<string, { mtimeMs: number; size: number; rec: DreamSessionRecord }>();

async function readRecord(wikiDir: string): Promise<DreamSessionRecord | null> {
  const rec = await readRecordAt(join(wikiDir, 'api', 'latest.json'));
  if (!rec || !isStubRecord(rec)) return rec;
  // A stub (unchanged inputs) is never served as the latest dream: follow it
  // once to the full record it stands for, else report no dream.
  const target = await readRecordAt(join(wikiDir, 'api', 'sessions', sessionSlug(rec.stubOf as string) + '.json'));
  return target && !isStubRecord(target) ? target : null;
}

async function readRecordAt(path: string): Promise<DreamSessionRecord | null> {
  let st: Awaited<ReturnType<typeof stat>>;
  try { st = await stat(path); } catch { return null; }
  if (!st.isFile() || st.size > DREAM_MAX_FILE_BYTES) return null;
  const hit = recordCache.get(path);
  if (hit && hit.mtimeMs === st.mtimeMs && hit.size === st.size) return hit.rec;
  let raw: string;
  try { raw = await readFile(path, 'utf8'); } catch { return null; }
  if (raw.length > DREAM_MAX_FILE_BYTES) return null;
  let r: unknown;
  try { r = JSON.parse(raw); } catch { return null; }
  if (!RecordSchema.safeParse(r).success) return null;
  let rec: DreamSessionRecord;
  try { rec = scrubRecord(r as DreamSessionRecord); } catch { return null; }
  recordCache.set(path, { mtimeMs: st.mtimeMs, size: st.size, rec });
  return rec;
}

/** Withheld sets keyed by memory directory, reused while every .md file's name, mtime and size match. */
const withheldCache = new Map<string, { key: string; set: WithheldSet }>();

/**
 * The current withheld set of a file-memory store: withheldIdsOf over every
 * memory file (frontmatter and body markers, name and description patterns)
 * plus the MEMORY.md index flags. Cached on the names, mtimes and sizes of
 * the directory's .md files, so an in-place frontmatter edit is seen at once.
 * Returns null when the directory cannot be read (callers fail closed). A
 * memory file too large or unreadable is withheld rather than skipped.
 */
export async function currentWithheldSet(memoryDir: string): Promise<WithheldSet | null> {
  let names: string[];
  try {
    const st = await stat(memoryDir);
    if (!st.isDirectory()) return null;
    names = (await readdir(memoryDir)).filter((f) => f.endsWith('.md')).sort();
  } catch { return null; }
  if (names.length > DREAM_MAX_MEMORY_FILES) return null;
  const stats: { f: string; mtimeMs: number; size: number }[] = [];
  const unreadable: string[] = [];
  for (const f of names) {
    try {
      const st = await stat(join(memoryDir, f));
      if (st.isFile()) stats.push({ f, mtimeMs: st.mtimeMs, size: st.size });
    } catch { unreadable.push(f); }
  }
  const key = stats.map((x) => x.f + ':' + x.mtimeMs + ':' + x.size).join('|') + '#' + unreadable.join('|');
  const hit = withheldCache.get(memoryDir);
  if (hit && hit.key === key) return hit.set;
  const docs: MemoryDoc[] = [];
  let index: MemoryIndex | null = null;
  for (const { f, mtimeMs, size } of stats) {
    if (size > DREAM_MAX_FILE_BYTES) {
      if (f === 'MEMORY.md') return null;
      unreadable.push(f);
      continue;
    }
    let raw: string;
    try { raw = await readFile(join(memoryDir, f), 'utf8'); } catch {
      if (f === 'MEMORY.md') return null;
      unreadable.push(f);
      continue;
    }
    if (f === 'MEMORY.md') index = parseMemoryIndex(raw);
    else docs.push(parseMemoryDoc(f, raw, mtimeMs));
  }
  const set = withheldIdsOf(docs, index);
  // A file that could not be read cannot be shown to be safe: withhold it.
  for (const f of unreadable) if (f !== 'MEMORY.md') set.add(f);
  withheldCache.set(memoryDir, { key, set });
  return set;
}

/** A loaded record, or the error a tool returns instead. */
export type DreamLoad = { ok: true; record: DreamSessionRecord } | { ok: false; error: string };

/**
 * Read, validate and scrub the latest dream. Fails with NO_DREAM when the
 * export is missing or invalid, and with DREAM_MEMORY_UNREADABLE when a
 * memory directory is configured but cannot be read (fail closed).
 */
export async function loadDream(wikiDir: string, memoryDir?: string): Promise<DreamLoad> {
  let withheld: WithheldSet | undefined;
  if (memoryDir !== undefined) {
    const w = await currentWithheldSet(memoryDir);
    if (!w) return { ok: false, error: DREAM_MEMORY_UNREADABLE };
    withheld = w;
  }
  const cached = await readRecord(wikiDir);
  if (!cached) return { ok: false, error: NO_DREAM };
  try {
    // The cache holds the pattern-scrubbed record; the withheld set is read
    // fresh (cached on file mtimes), so it is applied here, after the cache,
    // with the same scrub the wiki and the CLI use.
    return { ok: true, record: scrubDreamRecord(cached, withheld) };
  } catch {
    return { ok: false, error: NO_DREAM };
  }
}

/**
 * Read and validate the latest dream record from `<wikiDir>/api/latest.json`.
 * Returns null when it is missing, too large, unparseable or not a valid
 * schema-1 record (nested entries included), or when `memoryDir` is given
 * but cannot be read. The scrub (privacy.ts scrubDreamRecord) is re-applied
 * with the current withheld set of `memoryDir`: withheld memories, every
 * finding, idea, link and edge that names one, and withheld notes are dropped.
 */
export async function loadLatestDream(wikiDir: string, memoryDir?: string): Promise<DreamSessionRecord | null> {
  const r = await loadDream(wikiDir, memoryDir);
  return r.ok ? r.record : null;
}

/** Ideas shaped for output: no seed texts, at most three sources. */
function ideaView(i: IdeaEntry) {
  return {
    id: clip(i.id),
    title: clip(i.title),
    status: clip(i.status, 40),
    kinds: i.kinds.slice(0, DREAM_MAX_KINDS).map((k) => clip(k, 40)),
    support: i.support,
    freshness: i.freshness,
    momentum: i.momentum,
    ageDays: i.ageDays,
    builtOverlap: i.builtOverlap,
    ...(i.bridge ? { bridge: { arxiv: i.bridge.arxiv, text: clip(i.bridge.text, 160) } } : {}),
    ...(i.note ? { note: clip(i.note) } : {}),
    sources: [...new Set(i.seeds.map((s) => s.source))].slice(0, 3).map((x) => clip(x)),
    firstSeen: i.firstSeen,
    timesSeen: i.timesSeen,
  };
}

function findingView(f: DreamFinding, phase: string) {
  return { id: clip(f.id), phase: clip(phase), title: clip(f.title), severity: clip(f.severity, 40), action: clip(f.action) };
}

function allFindings(r: DreamSessionRecord): { f: DreamFinding; phase: string }[] {
  return r.phases.flatMap((p) => p.findings.map((f) => ({ f, phase: p.id })));
}

/** Lower-cased query terms (at most 12, each at least 2 chars). */
function terms(q: string): string[] {
  return [...new Set(q.toLowerCase().split(/[^\p{L}\p{N}_.-]+/u).filter((t) => t.length >= 2))].slice(0, 12);
}

/** Search hit. */
export interface DreamSearchHit {
  type: 'idea' | 'finding' | 'memory';
  id: string;
  title: string;
  snippet: string;
  /** Number of query terms the item contains. */
  score: number;
}

/**
 * Keyword search over a (scrubbed) dream record: ideas (title, note, seed
 * texts), findings (title, detail, action) and memory notes (name,
 * description). Seed texts are matched but never returned. Items are ranked by the number of query terms they contain;
 * ties keep the order ideas, findings, memories. Pure.
 */
export function searchDream(r: DreamSessionRecord, q: string, limit: number): DreamSearchHit[] {
  const ts = terms(q);
  if (ts.length === 0) return [];
  const score = (hay: string) => { const h = hay.toLowerCase(); return ts.filter((t) => h.includes(t)).length; };
  const hits: DreamSearchHit[] = [];
  for (const i of r.ideas ?? []) {
    const s = score([i.title, i.note ?? '', ...i.seeds.map((x) => x.text)].join(' '));
    if (s > 0) hits.push({ type: 'idea', id: clip(i.id), title: clip(i.title), snippet: clip(i.note ?? '', 200), score: s });
  }
  for (const { f } of allFindings(r)) {
    const s = score([f.title, f.detail, f.action].join(' '));
    if (s > 0) hits.push({ type: 'finding', id: clip(f.id), title: clip(f.title), snippet: clip(f.detail, 200), score: s });
  }
  for (const m of r.memories) {
    if (isWithheldNote(m)) continue;
    const s = score([m.name, m.description].join(' '));
    if (s > 0) hits.push({ type: 'memory', id: clip(m.id), title: clip(m.name), snippet: clip(m.description, 200), score: s });
  }
  const order = { idea: 0, finding: 1, memory: 2 } as const;
  return hits
    .map((h, n) => ({ h, n }))
    .sort((a, b) => b.h.score - a.h.score || order[a.h.type] - order[b.h.type] || a.n - b.n)
    .slice(0, limit)
    .map((x) => x.h);
}

/** The first DREAM_MAX_COUNTS entries by sorted key, keys and values clipped. */
function boundedCounts(counts: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.keys(counts).sort().slice(0, DREAM_MAX_COUNTS)
    .map((k) => [clip(k, 80), clipDeep(counts[k])]));
}

// ── Registration ───────────────────────────────────────────────────────────

/**
 * Register the read-only dream tools (dream_latest, dream_ideas,
 * dream_memory, dream_search) on the given MCP server.
 */
export function registerDreamTools(server: McpServer, opts: DreamToolsConfig): void {
  const clock = opts.now ?? (() => Date.now());

  server.tool(
    'dream_latest',
    'Digest of the latest dream: findings needing attention, top ideas, proposals (read-only)',
    {
      limit: z.number().int().min(1).max(20).optional().describe('Items per list (default: the digest board quotas, 5 work + 2 research)'),
    },
    async (args) => {
      const loaded = await loadDream(opts.wikiDir, opts.memoryDir);
      if (!loaded.ok) return errorContent(loaded.error);
      const r = loaded.record;
      const digest = clipDeep(dreamDigest(r, args.limit, clock(), 'report.html in the wiki directory'));
      return jsonContent({
        digest,
        markdown: clip(formatDigest(digest), DREAM_MAX_MARKDOWN),
        counts: boundedCounts(r.counts as Record<string, unknown>),
        gate: { fire: r.gate.fire, reason: clip(r.gate.reason) },
      });
    },
  );

  server.tool(
    'dream_ideas',
    'Ranked ideas from the latest dream, filtered by status and seed kind (read-only)',
    {
      status: z.enum(['open', 'accepted', 'dismissed', 'done']).optional().describe('Only ideas with this status'),
      kind: z.enum(['open-question', 'paper', 'followup', 'memory-thread', 'memory-gap', 'module-wiring', 'concept-gap', 'code-note'])
        .optional().describe('Only ideas with a seed of this kind'),
      limit: z.number().int().min(1).max(DREAM_MAX_LIMIT).default(10).describe('Maximum ideas (default 10)'),
    },
    async (args) => {
      const loaded = await loadDream(opts.wikiDir, opts.memoryDir);
      if (!loaded.ok) return errorContent(loaded.error);
      const r = loaded.record;
      const matching = (r.ideas ?? [])
        .filter((i) => !args.status || i.status === args.status)
        .filter((i) => !args.kind || i.kinds.includes(args.kind));
      const ideas = matching.slice(0, args.limit ?? 10).map(ideaView);
      return jsonContent({ dreamId: clip(r.dreamId), total: matching.length, resultCount: ideas.length, ideas });
    },
  );

  server.tool(
    'dream_memory',
    'One memory note from the latest dream: name, description, type and findings; never the body (read-only)',
    {
      id: z.string().min(1).max(200).describe('Memory file name, e.g. feedback_foo.md'),
    },
    async (args) => {
      if (isHiddenText(args.id)) return errorContent('This memory is withheld and is not surfaced.');
      const loaded = await loadDream(opts.wikiDir, opts.memoryDir);
      if (!loaded.ok) return errorContent(loaded.error);
      const r = loaded.record;
      const m = r.memories.find((x) => x.id === args.id || x.id === args.id + '.md');
      if (!m) return errorContent('No memory note with that id in the latest dream (it may be withheld or absent).');
      if (isWithheldNote(m)) return errorContent('This memory is withheld and is not surfaced.');
      const byId = new Map(allFindings(r).map(({ f, phase }) => [f.id, { f, phase }]));
      const ids = new Set(m.findingIds);
      for (const { f } of byId.values()) if (f.memoryIds.includes(m.id)) ids.add(f.id);
      const findings = [...ids].map((id) => byId.get(id)).filter((x): x is { f: DreamFinding; phase: string } => x !== undefined)
        .slice(0, DREAM_MAX_MEMORY_FINDINGS).map(({ f, phase }) => findingView(f, phase));
      return jsonContent({
        dreamId: clip(r.dreamId),
        memory: {
          id: clip(m.id),
          name: clip(m.name),
          description: clip(m.description),
          type: clip(m.type, 40),
          modifiedMs: m.modifiedMs,
          indexed: m.indexed,
          ...(m.perishability ? { perishability: clipDeep(m.perishability) } : {}),
          links: m.links.filter((l) => !isHiddenText(l)).slice(0, 20).map((l) => clip(l)),
          findings,
        },
      });
    },
  );

  server.tool(
    'dream_search',
    'Keyword search over the latest dream: ideas, findings and memory notes (read-only)',
    {
      q: z.string().min(1).max(200).describe('Search terms'),
      limit: z.number().int().min(1).max(DREAM_MAX_LIMIT).default(10).describe('Maximum hits (default 10)'),
    },
    async (args) => {
      const loaded = await loadDream(opts.wikiDir, opts.memoryDir);
      if (!loaded.ok) return errorContent(loaded.error);
      const r = loaded.record;
      const results = searchDream(r, args.q, args.limit ?? 10);
      return jsonContent({ dreamId: clip(r.dreamId), query: clip(args.q, 200), resultCount: results.length, results });
    },
  );
}
