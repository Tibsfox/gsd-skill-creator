/**
 * IO boundary of the dream session: reads the memory directory, the session
 * streams and earlier dream records. Read-only; nothing here writes.
 *
 * @module dream/gather
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve as resolvePath } from 'node:path';
import { relative } from 'node:path';
import { isWithheldText, parseMemoryDoc, parseMemoryIndex, parseSessionStream, sessionOutcome } from './memory-docs.js';
import { seedsFromIndex, seedsFromMarkdown, seedsFromPicks, type IdeaDecisions, type IdeaSeed } from './ideation.js';
import { scrubDreamRecord } from './privacy.js';
import { ensureProcessAllowed } from '../security/process-context.js';
import type { AdoptionInfo, AreaKind, AreaStat, ProjectInput, UnwrittenConcept } from './survey.js';
import type { DreamSessionRecord, MemoryDoc, MemoryIndex, SessionSignal } from './types.js';
import type { CommitInfo } from './probes.js';
import { parseLedgerSignals, countWrapperCalls, countCutCommands, parseCueInjections, type LedgerSignal, type CueInjection } from './ledger.js';
import { dedupeTraceLines, parseTraceEvents, type TraceEvent } from './trace-events.js';
import { extractCitations, parseVerifiedBy, type VerifierFacts } from './verifier-census.js';
import { parseVerdicts, type FindingVerdicts } from './verdicts.js';

/**
 * Default file-memory directory for a project: Claude Code keeps it at
 * <home>/.claude/projects/<cwd with non-alphanumerics as '-'>/memory.
 * Falls back to <cwd>/.claude/memory when that does not exist.
 */
export function defaultMemoryDir(cwd: string, home: string | undefined): string {
  if (home) {
    const dir = join(home, '.claude', 'projects', cwd.replace(/[^A-Za-z0-9]/g, '-'), 'memory');
    if (existsSync(dir)) return dir;
  }
  return join(cwd, '.claude', 'memory');
}

/** Read every memory markdown file and MEMORY.md. */
export function gatherMemory(memoryDir: string): { docs: MemoryDoc[]; index: MemoryIndex | null; indexRaw: string; indexMtime: number } {
  if (!existsSync(memoryDir)) return { docs: [], index: null, indexRaw: '', indexMtime: 0 };
  const docs: MemoryDoc[] = [];
  let index: MemoryIndex | null = null;
  let indexRaw = '';
  let indexMtime = 0;
  for (const f of readdirSync(memoryDir).sort()) {
    if (!f.endsWith('.md')) continue;
    const p = join(memoryDir, f);
    const st = statSync(p);
    if (!st.isFile()) continue;
    const raw = readFileSync(p, 'utf8');
    if (f === 'MEMORY.md') { index = parseMemoryIndex(raw); indexRaw = raw; indexMtime = st.mtimeMs; continue; }
    docs.push(parseMemoryDoc(f, raw, st.mtimeMs));
  }
  return { docs, index, indexRaw, indexMtime };
}

/** Start time of a session stream: the timestamp in its name, else its mtime. */
export function streamStartMs(fileName: string, mtimeMs: number): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})-(\d{2})-(\d{2})-(\d{2})/.exec(fileName);
  if (m) {
    const t = Date.parse(m[1] + '-' + m[2] + '-' + m[3] + 'T' + m[4] + ':' + m[5] + ':' + m[6] + 'Z');
    if (Number.isFinite(t)) return t;
  }
  return mtimeMs;
}

/**
 * Outcome recorded by `observe.mjs end <outcome>` in the stream's sibling
 * <stem>.meta.json; null when absent or not one of success|failure|neutral.
 */
export function recordedOutcome(streamPath: string): 'success' | 'failure' | 'neutral' | null {
  const metaPath = streamPath.replace(/\.jsonl$/, '.meta.json');
  if (!existsSync(metaPath)) return null;
  try {
    const o = (JSON.parse(readFileSync(metaPath, 'utf8')) as { outcome?: unknown }).outcome;
    return o === 'success' || o === 'failure' || o === 'neutral' ? o : null;
  } catch { return null; }
}

/**
 * Read session streams. Only streams touched at or after `sinceMs` are
 * parsed; every stream started after `lastDreamTs` is counted.
 */
export function gatherSessions(
  sessionsDir: string,
  opts: { sinceMs: number; lastDreamTs: number; repoRoot?: string },
): { signals: SessionSignal[]; sessionsSinceLast: number; recentOutcomes: Array<'success' | 'failure' | 'neutral'> } {
  if (!existsSync(sessionsDir)) return { signals: [], sessionsSinceLast: 0, recentOutcomes: [] };
  const signals: SessionSignal[] = [];
  const perSession: { start: number; outcome: 'success' | 'failure' | 'neutral' }[] = [];
  let sessionsSinceLast = 0;
  for (const f of readdirSync(sessionsDir).sort()) {
    if (!f.endsWith('.jsonl') || f.endsWith('.tool-trace.jsonl')) continue;
    const p = join(sessionsDir, f);
    const st = statSync(p);
    if (!st.isFile()) continue;
    const start = streamStartMs(f, st.mtimeMs);
    if (start > opts.lastDreamTs) sessionsSinceLast++;
    if (st.mtimeMs < opts.sinceMs) continue;
    const sessionId = f.replace(/\.jsonl$/, '');
    const sig = parseSessionStream(sessionId, readFileSync(p, 'utf8'), opts.repoRoot);
    for (const s of sig) signals.push(s);
    if (start > opts.lastDreamTs) perSession.push({ start, outcome: recordedOutcome(p) ?? sessionOutcome(sig) });
  }
  perSession.sort((a, b) => a.start - b.start);
  return { signals, sessionsSinceLast, recentOutcomes: perSession.map((s) => s.outcome).slice(-10) };
}

/**
 * Read earlier dream records from <outDir>/data, with the full current withheld
 * scrub re-applied (privacy.ts scrubDreamRecord, the one the wiki and rescrub
 * use), so the digest, history, eval and other readers see what the wiki shows.
 * `withheldIds` is the current store's withheld set (withheldIdsOf), for
 * memories a stored record cannot show as withheld. Unreadable files are skipped.
 */
export function gatherRecords(outDir: string, withheldIds?: ReadonlySet<string>): DreamSessionRecord[] {
  const dir = join(outDir, 'data');
  if (!existsSync(dir)) return [];
  const out: DreamSessionRecord[] = [];
  for (const f of readdirSync(dir).sort()) {
    if (!f.endsWith('.json')) continue;
    try {
      const r = JSON.parse(readFileSync(join(dir, f), 'utf8')) as DreamSessionRecord;
      if (r && r.schema === 1 && typeof r.dreamId === 'string' && Array.isArray(r.phases)) out.push(scrubDreamRecord(r, withheldIds));
    } catch {
      // skip unreadable record
    }
  }
  return out;
}

// ─── Lucid-phase inputs ──────────────────────────────────────────────────────

/** Directories never read for seeds: generated output, private and raw logs. */
const SEED_EXCLUDE = /(^|\/)(node_modules|\.git|dream-wiki|missions|sessions|fox-companies|patterns|corpus|batches|digests|logs|results|ship|tutorials|release-notes|SESSION-RETRO\.md|RELEASE-NOTES-[^/]*|[^/]*hook-report[^/]*)(\/|$)/;

function walkMarkdown(dir: string, visit: (path: string) => void, excludeAbs: string): void {
  if (!existsSync(dir)) return;
  for (const f of readdirSync(dir).sort()) {
    const p = join(dir, f);
    if (p === excludeAbs || SEED_EXCLUDE.test(p.replace(/\\/g, '/'))) continue;
    let st;
    try { st = statSync(p); } catch { continue; }
    if (st.isDirectory()) walkMarkdown(p, visit, excludeAbs);
    else if (f.endsWith('.md')) visit(p);
  }
}

/**
 * Harvest idea seeds: docs/research open-question sections, follow-up
 * sections across docs and .planning, study and deferred rows of every
 * PICKS.md, and open threads in the MEMORY.md index text.
 */
export function gatherSeeds(repoRoot: string, outDir: string, index: { raw: string; parsed: MemoryIndex | null; mtime: number }, withheldIds?: ReadonlySet<string>): IdeaSeed[] {
  const seeds: IdeaSeed[] = [];
  const visit = (p: string) => {
    const rel = relative(repoRoot, p).replace(/\\/g, '/');
    if (isWithheldText(rel)) return;
    let raw: string;
    let st;
    try { raw = readFileSync(p, 'utf8'); st = statSync(p); } catch { return; }
    if (rel.endsWith('/PICKS.md')) { for (const s of seedsFromPicks(rel, raw, st.mtimeMs)) seeds.push(s); return; }
    // docs/ outside research and audits is user-facing prose, not open work.
    if (rel.startsWith('docs/') && !rel.startsWith('docs/research/') && !rel.startsWith('docs/audits/')) return;
    const kind = rel.startsWith('docs/research/') ? 'open-question' : 'followup';
    for (const s of seedsFromMarkdown(rel, raw, st.mtimeMs, kind)) seeds.push(s);
  };
  const out = resolvePath(outDir);
  walkMarkdown(join(repoRoot, 'docs'), visit, out);
  walkMarkdown(join(repoRoot, '.planning'), visit, out);
  for (const s of seedsFromIndex(index.raw, index.parsed, index.mtime, withheldIds)) seeds.push(s);
  return seeds;
}

/** Tokens naming src subsystems and files, for the looks-built heuristic. */
export function gatherSrcTerms(repoRoot: string): Set<string> {
  const terms = new Set<string>();
  const add = (name: string) => { for (const t of name.toLowerCase().replace(/\.(test\.)?tsx?$/, '').split(/[-_.]+/)) if (t.length >= 4) terms.add(t); };
  const walk = (dir: string, depth: number) => {
    if (!existsSync(dir) || depth > 3) return;
    for (const f of readdirSync(dir)) {
      if (f === '__tests__' || f === 'node_modules') continue;
      const p = join(dir, f);
      let st;
      try { st = statSync(p); } catch { continue; }
      if (st.isDirectory()) { add(f); walk(p, depth + 1); }
      else if (/\.tsx?$/.test(f) && !f.includes('.test.')) add(f);
    }
  };
  walk(join(repoRoot, 'src'), 0);
  return terms;
}

/** Operator idea decisions; the dream reads this file and never writes it. */
export function gatherDecisions(outDir: string): IdeaDecisions {
  const p = join(outDir, 'ideas-decisions.json');
  if (!existsSync(p)) return {};
  try {
    const v = JSON.parse(readFileSync(p, 'utf8')) as unknown;
    return typeof v === 'object' && v !== null && !Array.isArray(v) ? (v as IdeaDecisions) : {};
  } catch {
    return {};
  }
}

/**
 * Reviewer verdicts on findings (<outDir>/findings-decisions.json). Like the
 * idea decisions, the dream reads this file and never writes it: only an
 * explicit `dream judge` does. A missing or unparsable file is an empty
 * ledger, and a malformed entry is skipped (parseVerdicts).
 */
export function gatherVerdicts(outDir: string): FindingVerdicts {
  const p = join(outDir, 'findings-decisions.json');
  if (!existsSync(p)) return {};
  try {
    return parseVerdicts(JSON.parse(readFileSync(p, 'utf8')) as unknown);
  } catch {
    return {};
  }
}

/** Hand-written creative pieces for the studio: <outDir>/creative/*.md. */
export function gatherCreative(outDir: string): { slug: string; markdown: string; mtimeMs: number }[] {
  return gatherNotes(outDir, 'creative');
}

/** Hand-written wiki notes: <outDir>/notes/*.md. */
export function gatherNotes(outDir: string, sub = 'notes'): { slug: string; markdown: string; mtimeMs: number }[] {
  const dir = join(outDir, sub);
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.md')).sort().map((f) => ({
    slug: f.replace(/\.md$/, '').replace(/[^A-Za-z0-9._-]+/g, '-'),
    markdown: readFileSync(join(dir, f), 'utf8'),
    mtimeMs: statSync(join(dir, f)).mtimeMs,
  }));
}


// ---------------------------------------------------------------------------
// Project survey gathering (src, College, other tracked areas)
// ---------------------------------------------------------------------------

const TEST_FILE = /(^|\/)(__tests__|tests?)\/|\.test\.[cm]?[jt]sx?$|\.spec\.[cm]?[jt]sx?$/;
const SURVEY_SKIP_TOP = new Set(['node_modules', 'dist', '.git', '.planning']);

function runGit(repoRoot: string, args: string[]): string | null {
  ensureProcessAllowed(undefined, 'dream/gather', 'exec-file-sync', 'git', args);
  try {
    return execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8', maxBuffer: 512 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
  } catch {
    return null;
  }
}

/** Recent commit subjects and touched files, newest first (read-only; for the external probes). */
export function gatherCommits(repoRoot: string, limit = 3000): CommitInfo[] {
  const out = runGit(repoRoot, ['log', '-n', String(limit), '--no-merges', '--format=%x1e%H%x1f%ct%x1f%s', '--name-only']);
  if (out === null) return [];
  return out.split('\x1e').filter((b) => b.trim()).map((b) => {
    const [head, ...files] = b.split('\n');
    const [sha, ct, ...rest] = (head ?? '').split('\x1f');
    const ms = Number(ct) * 1000;
    return { subject: rest.join('\x1f'), files: files.filter(Boolean), ...(sha ? { sha } : {}), ...(Number.isFinite(ms) && ms > 0 ? { ms } : {}) };
  });
}

/**
 * Inputs for the ledger and provenance phases, from every stream and tool
 * trace (no time window: edges and outcomes need the whole history). One pass
 * per trace file: exact repeats are dropped over the whole file first
 * (dedupeTraceLines; the trace hook ran twice from Nov 2026), tool calls are
 * the lines left, and only those that mention a memory dir are parsed for
 * events. Never persisted or rendered.
 */
export function gatherLedgerInputs(sessionsDir: string, opts: { projectSlug?: string } = {}): { ledgerSignals: LedgerSignal[]; traceEvents: TraceEvent[]; toolCalls: Map<string, number>; wrapperCalls: Map<string, number>; cutCommands: Map<string, number>; recordedOutcomes: Map<string, 'success' | 'failure' | 'neutral'> } {
  const ledgerSignals: LedgerSignal[] = [];
  const traceEvents: TraceEvent[] = [];
  const toolCalls = new Map<string, number>();
  // Script-tool lines (ledger.ts WRAPPER_TOOLS) and shell commands at the trace hook's length cut; only sessions that have any.
  const wrapperCalls = new Map<string, number>();
  const cutCommands = new Map<string, number>();
  const recordedOutcomes = new Map<string, 'success' | 'failure' | 'neutral'>();
  if (!existsSync(sessionsDir)) return { ledgerSignals, traceEvents, toolCalls, wrapperCalls, cutCommands, recordedOutcomes };
  const SUFFIX = '.tool-trace.jsonl';
  for (const f of readdirSync(sessionsDir).sort()) {
    if (!f.endsWith('.jsonl')) continue;
    const p = join(sessionsDir, f);
    let raw: string;
    try { if (!statSync(p).isFile()) continue; raw = readFileSync(p, 'utf8'); } catch { continue; }
    if (!f.endsWith(SUFFIX)) {
      const sid = f.replace(/\.jsonl$/, '');
      for (const s of parseLedgerSignals(sid, raw)) ledgerSignals.push(s);
      const rec = recordedOutcome(p);
      if (rec !== null) recordedOutcomes.set(sid, rec);
      continue;
    }
    const id = f.slice(0, -SUFFIX.length);
    const { lines } = dedupeTraceLines(raw);
    toolCalls.set(id, lines.length);
    const wrapped = countWrapperCalls(raw);
    if (wrapped > 0) wrapperCalls.set(id, wrapped);
    const cutN = countCutCommands(raw);
    if (cutN > 0) cutCommands.set(id, cutN);
    const memLines = lines.filter((line) => line.includes('memory'));
    // Already deduplicated against each line's true neighbour; the subset must not be re-checked.
    for (const e of parseTraceEvents(id, memLines.join('\n'), { projectSlug: opts.projectSlug, dedupe: false })) traceEvents.push(e);
  }
  return { ledgerSignals, traceEvents, toolCalls, wrapperCalls, cutCommands, recordedOutcomes };
}

/** The cue hook's injection log, relative to the repo root (written by cue-memory-inject.cjs). */
export const CUE_INJECT_LOG = '.planning/memory/cue-inject.jsonl';
const MAX_CUE_LOG_BYTES = 8 * 1024 * 1024;

/**
 * Injections the cue hook logged, as counts (parseCueInjections drops the
 * record ids). null when no log exists or it cannot be read: the ledger then
 * reports the channel as unobserved, which is different from zero injections.
 */
export function gatherCueInjections(repoRoot: string): CueInjection[] | null {
  const p = join(repoRoot, CUE_INJECT_LOG);
  try {
    const st = statSync(p);
    if (!st.isFile() || st.size > MAX_CUE_LOG_BYTES) return null;
    return parseCueInjections(readFileSync(p, 'utf8'));
  } catch { return null; }
}

/** Tracked files (git ls-files), or a bounded walk of src and .college without git. */
function listProjectFiles(repoRoot: string): { files: string[]; git: boolean } {
  const out = runGit(repoRoot, ['ls-files', '-z']);
  if (out !== null) return { files: out.split('\0').filter(Boolean), git: true };
  const files: string[] = [];
  const walk = (rel: string, depth: number) => {
    if (depth > 12) return;
    let names: string[];
    try { names = readdirSync(join(repoRoot, rel)); } catch { return; }
    for (const n of names) {
      if (n === 'node_modules' || n === '.git') continue;
      const r = rel ? rel + '/' + n : n;
      let st;
      try { st = statSync(join(repoRoot, r)); } catch { continue; }
      if (st.isDirectory()) walk(r, depth + 1); else files.push(r);
    }
  };
  walk('src', 0);
  walk('.college', 0);
  return { files, git: false };
}

/** Area slug for a tracked path; null for root files and skipped trees. */
export function areaOf(path: string): { path: string; kind: AreaKind } | null {
  const parts = path.split('/');
  if (parts.length < 2) return null;
  if (SURVEY_SKIP_TOP.has(parts[0])) return null;
  if (parts[0] === 'src') return parts.length > 2 ? { path: 'src/' + parts[1], kind: 'src-module' } : null;
  if (parts[0] === '.college' && parts[1] === 'departments') {
    if (parts.length < 4 || parts[2] === 'test-department') return null;
    return { path: '.college/departments/' + parts[2], kind: 'college-department' };
  }
  return { path: parts[0], kind: 'top-level' };
}

/**
 * src top-level dirs that tools/module-reachability.mjs reaches from a shipped
 * entry point now (read-only; it walks imports). Null when the tool is absent
 * or fails, so the caller falls back to the baseline alone.
 */
function liveReachedModules(repoRoot: string): Set<string> | null {
  const tool = join(repoRoot, 'tools', 'module-reachability.mjs');
  if (!existsSync(tool)) return null;
  ensureProcessAllowed(undefined, 'dream/gather', 'exec-file-sync', process.execPath, [tool, '--json']);
  try {
    const out = execFileSync(process.execPath, [tool, '--json'], { cwd: repoRoot, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'], timeout: 120_000 });
    const j = JSON.parse(out) as { src?: { reached?: unknown } };
    const reached = j.src?.reached;
    return Array.isArray(reached) ? new Set(reached.filter((x): x is string => typeof x === 'string')) : null;
  } catch {
    return null;
  }
}

/** Newest docs/ADOPTION-BASELINE-v*.json, read from disk (it may be untracked). */
function readAdoptionBaseline(repoRoot: string): { version: string | null; byModule: Map<string, AdoptionInfo> } {
  const byModule = new Map<string, AdoptionInfo>();
  const dir = join(repoRoot, 'docs');
  let names: string[] = [];
  try { names = readdirSync(dir).filter((n) => /^ADOPTION-BASELINE-v[\d.]+\.json$/.test(n)); } catch { return { version: null, byModule }; }
  const ver = (n: string) => (n.match(/v([\d.]+)\.json$/)?.[1] ?? '').split('.').map(Number);
  names.sort((a, b) => { const x = ver(a), y = ver(b); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] ?? 0) - (y[i] ?? 0); if (d) return d; } return 0; });
  const newest = names[names.length - 1];
  if (!newest) return { version: null, byModule };
  try {
    const rows = JSON.parse(readFileSync(join(dir, newest), 'utf8')) as unknown;
    if (!Array.isArray(rows)) return { version: null, byModule };
    for (const r of rows as Array<Record<string, unknown>>) {
      if (typeof r.module !== 'string') continue;
      byModule.set(r.module, {
        status: String(r.status ?? 'unknown'),
        reachable: r.reachableFromProduction === true,
        realCallers: Number(r.realCallerCount ?? 0),
        testCount: Number(r.testCount ?? 0),
        allowlisted: r.allowlisted === true,
      });
    }
    return { version: 'v' + (newest.match(/v([\d.]+)\.json$/)?.[1] ?? ''), byModule };
  } catch {
    return { version: null, byModule };
  }
}

const ID_LINE = /^\s*id:\s*['"`]([^'"`]+)['"`]/;
const TARGET = /targetId:\s*['"`]([^'"`]+)['"`]/g;

/**
 * Gather survey facts. Read-only; works without git (no activity data) and
 * without an adoption baseline (no wiring data).
 */
export function gatherProject(repoRoot: string, now: number, windowDays = 365): ProjectInput {
  const { files, git } = listProjectFiles(repoRoot);
  const areas = new Map<string, AreaStat>();
  const area = (a: { path: string; kind: AreaKind }) => {
    let s = areas.get(a.path);
    if (!s) { s = { path: a.path, kind: a.kind, files: 0, tests: 0, lastChangeMs: null, commits90: 0 }; areas.set(a.path, s); }
    return s;
  };
  const collegeTs: string[] = [];
  for (const f of files) {
    if (isWithheldText(f)) continue;
    const a = areaOf(f);
    if (!a) continue;
    const s = area(a);
    s.files++;
    if (TEST_FILE.test(f)) s.tests++;
    if (a.kind === 'college-department') {
      const rest = f.slice(a.path.length + 1);
      if (rest.endsWith('.gitkeep')) s.placeholders = (s.placeholders ?? 0) + 1;
      else if (rest.startsWith('try-sessions/')) s.trySessions = (s.trySessions ?? 0) + 1;
      else if (rest.startsWith('concepts/') && /\.ts$/.test(rest) && !TEST_FILE.test(rest) && !/(^|\/)index\.ts$/.test(rest)) s.concepts = (s.concepts ?? 0) + 1;
    }
    if (f.startsWith('.college/') && /\.ts$/.test(f) && !TEST_FILE.test(f)) collegeTs.push(f);
  }
  for (const s of areas.values()) if (s.kind === 'college-department') { s.concepts ??= 0; s.trySessions ??= 0; s.placeholders ??= 0; }

  // Git activity: newest commit and 90-day commit count per area.
  let gitAvailable = false;
  if (git) {
    const log = runGit(repoRoot, ['log', '--since=' + windowDays + '.days', '--format=>%ct', '--name-only', '--no-renames']);
    if (log !== null) {
      gitAvailable = true;
      let ts = 0;
      let touched = new Set<string>();
      const flush = () => {
        for (const p of touched) {
          const s = areas.get(p);
          if (!s) continue;
          if (s.lastChangeMs === null || ts > s.lastChangeMs) s.lastChangeMs = ts;
          if (now - ts <= 90 * 86_400_000) s.commits90++;
        }
        touched = new Set();
      };
      for (const line of log.split('\n')) {
        if (line.startsWith('>')) { flush(); ts = Number(line.slice(1)) * 1000; continue; }
        if (!line) continue;
        const a = areaOf(line);
        if (a) touched.add(a.path);
      }
      flush();
    }
  }

  // Adoption baseline for src modules, corrected by the live reachability
  // tool: the baseline is written at release time, so a module wired since
  // then would otherwise stay "unwired" until the next release (found by the
  // 2026-12-10 dream session: token-budget, skilldex-auditor, brainstorm).
  const baseline = readAdoptionBaseline(repoRoot);
  const live = liveReachedModules(repoRoot);
  for (const s of areas.values()) {
    if (s.kind !== 'src-module') continue;
    const info = baseline.byModule.get(s.path.slice(4));
    if (!info) continue;
    s.adoption = live && !info.reachable && live.has(s.path.slice(4)) ? { ...info, reachable: true, reachedLive: true } : info;
  }

  // College cross-references to ids no concept defines.
  const ids = new Set<string>();
  const refs: { target: string; file: string; line: number; ts: number }[] = [];
  for (const f of collegeTs) {
    let raw: string;
    let mt = 0;
    try { raw = readFileSync(join(repoRoot, f), 'utf8'); mt = statSync(join(repoRoot, f)).mtimeMs; } catch { continue; }
    const lines = raw.split('\n');
    lines.forEach((l, i) => {
      const m = ID_LINE.exec(l);
      if (m) ids.add(m[1]);
      if (f.startsWith('.college/departments/') && !f.includes('/test-department/')) {
        for (const t of l.matchAll(TARGET)) refs.push({ target: t[1], file: f, line: i + 1, ts: mt });
      }
    });
  }
  const unwrittenMap = new Map<string, UnwrittenConcept>();
  for (const r of refs) {
    if (ids.has(r.target) || isWithheldText(r.target)) continue;
    let u = unwrittenMap.get(r.target);
    if (!u) { u = { target: r.target, dept: r.file.split('/')[2], from: [], ts: 0 }; unwrittenMap.set(r.target, u); }
    u.from.push({ file: r.file, line: r.line });
    u.ts = Math.max(u.ts, r.ts);
  }
  // Near misses: a target that matches exactly one defined id once the department
  // prefix and degree number are stripped (elec-x vs elc-1.13-x) is a typo to retarget.
  const stem = (id: string) => id.replace(/^[a-z]+-(?:\d+(?:\.\d+)*-)?/, '');
  const byStem = new Map<string, string[]>();
  for (const id of ids) { const s = stem(id); if (s && s !== id) byStem.set(s, [...(byStem.get(s) ?? []), id]); }
  for (const u of unwrittenMap.values()) { const m = byStem.get(stem(u.target)); if (m && m.length === 1 && m[0] !== u.target) u.nearMiss = m[0]; }
  const unwritten = [...unwrittenMap.values()].sort((a, b) => b.from.length - a.from.length || (a.target < b.target ? -1 : 1));
  for (const u of unwritten) {
    const s = areas.get('.college/departments/' + u.dept);
    if (s) s.unwrittenRefs = (s.unwrittenRefs ?? 0) + u.from.length;
  }

  return {
    areas: [...areas.values()].sort((a, b) => (a.path < b.path ? -1 : 1)),
    unwritten,
    baselineVersion: baseline.version,
    ...(live ? { liveReach: true } : {}),
    gitAvailable,
    gitWindowDays: windowDays,
  };
}

/** Markdown beside the code (src, College, tools, apps, ...): next steps and open questions. */
export function gatherCodeNotes(repoRoot: string, outDir: string): IdeaSeed[] {
  const { files } = listProjectFiles(repoRoot);
  const out = resolvePath(outDir);
  const seeds: IdeaSeed[] = [];
  for (const f of files) {
    if (!f.endsWith('.md') || isWithheldText(f)) continue;
    if (f.startsWith('docs/') || f.startsWith('.planning/') || !f.includes('/')) continue;
    if (/(^|\/)(node_modules|dist|release-notes|CHANGELOG|fixtures?)(\/|\.|$)/i.test(f) || TEST_FILE.test(f)) continue;
    const p = join(repoRoot, f);
    if (resolvePath(p).startsWith(out)) continue;
    let raw: string;
    let st;
    try { raw = readFileSync(p, 'utf8'); st = statSync(p); } catch { continue; }
    for (const s of seedsFromMarkdown(f, raw, st.mtimeMs, 'code-note')) seeds.push(s);
  }
  return seeds;
}

/**
 * Facts for the verifier-census phase: known repo paths (tracked plus
 * untracked, not ignored), a guarded existence check for ignored files, hook
 * names and the project-claude hook sources, each feedback memory's
 * verifiedBy frontmatter, and the shas the visible feedback memories cite,
 * resolved in a first pass. Withheld memories are never re-read; ids are
 * matched by base name (an index link may say memory/x.md). Read-only.
 */
export function gatherVerifierFacts(repoRoot: string, memoryDir: string, docs: readonly MemoryDoc[], withheldIds: ReadonlySet<string>): VerifierFacts {
  // Without git, paths and shas are unknown rather than dead.
  const hasGit = runGit(repoRoot, ['rev-parse', '--verify', '-q', 'HEAD']) !== null;
  const z = (o: string | null) => (o ?? '').split('\0').filter(Boolean);
  const paths = new Set([...z(runGit(repoRoot, ['ls-files', '-z'])), ...z(runGit(repoRoot, ['ls-files', '-z', '--others', '--exclude-standard']))]);
  const safe = (p: string) => !!p && !p.startsWith('/') && !p.split('/').includes('..') && !/^[A-Za-z]:/.test(p);
  const exists = (p: string) => safe(p) && existsSync(join(repoRoot, p));
  const hookNames = new Set<string>();
  for (const d of ['.claude/hooks', 'project-claude/hooks']) {
    try { for (const n of readdirSync(join(repoRoot, d))) if (/\.(?:cjs|mjs|js|sh)$/.test(n) && !/\.test\./.test(n)) hookNames.add(n); } catch { /* absent */ }
  }
  const hookSources = new Map<string, string>();
  for (const n of hookNames) {
    const p = join(repoRoot, 'project-claude', 'hooks', n);
    try { if (existsSync(p)) hookSources.set(n, readFileSync(p, 'utf8')); } catch { /* unreadable */ }
  }
  const baseKey = (id: string) => (id.split('/').pop() ?? id).replace(/\.md$/i, '').toLowerCase();
  const withheldBase = new Set([...withheldIds].map(baseKey));
  const visible = docs.filter((d) => d.id !== 'MEMORY.md' && !d.withheld && !withheldBase.has(baseKey(d.id)) && (d.type === 'feedback' || d.id.startsWith('feedback_')));
  const verifiedBy = new Map<string, string[]>();
  for (const d of visible) {
    try { const v = parseVerifiedBy(readFileSync(join(memoryDir, d.id), 'utf8')); if (v.length) verifiedBy.set(d.id, v); } catch { /* gone */ }
  }
  const shas = new Set<string>();
  for (const d of visible) for (const c of extractCitations(d.body, hookNames, verifiedBy.get(d.id) ?? [])) if (c.kind === 'sha') shas.add(c.target);
  const live = new Set<string>();
  for (const s of shas) if (runGit(repoRoot, ['rev-parse', '--verify', '-q', s + '^{commit}'])?.trim()) live.add(s);
  if (!hasGit) return { exists, hookNames, hookSources, verifiedBy };
  return { paths, exists, hookNames, hookSources, verifiedBy, shaExists: (s) => live.has(s) };
}

/** UTC days with any tool-trace line, skipping the named (dream) sessions. Read-only. */
export function gatherTraceDays(sessionsDir: string, ignoreSessions: ReadonlySet<string> = new Set(['current'])): string[] {
  const days = new Set<string>();
  if (!existsSync(sessionsDir)) return [];
  const SUFFIX = '.tool-trace.jsonl';
  for (const f of readdirSync(sessionsDir)) {
    if (!f.endsWith(SUFFIX) || ignoreSessions.has(f.slice(0, -SUFFIX.length))) continue;
    let raw: string;
    try { const p = join(sessionsDir, f); if (!statSync(p).isFile()) continue; raw = readFileSync(p, 'utf8'); } catch { continue; }
    for (const m of raw.matchAll(/"t"\s*:\s*"(\d{4}-\d{2}-\d{2})T/g)) days.add(m[1]);
  }
  return [...days].sort();
}
