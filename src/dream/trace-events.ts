/**
 * IO boundary of the dream provenance phase: reads the session tool traces
 * (.planning/sessions/*.tool-trace.jsonl, written by the PostToolUse flight
 * recorder) and keeps only events that touch a file in a Claude Code memory
 * directory. Read-only. Each kept event carries the memory file's basename,
 * never its path, so no absolute home path leaves this module.
 *
 * Trace lines look like {"t":"<ISO>","tool":"Read","file":"<path>"} or
 * {"t":"<ISO>","tool":"Bash","cmd":"<command, possibly cut>"}.
 *
 * Exact repeats are dropped at parse time. From November 2026 the trace hook
 * was registered in both the project and the user settings, so it ran twice
 * per tool call and wrote each line twice a few ms apart (about half the
 * lines of the Nov and Dec traces). A line with the same tool, file and cmd
 * as the line before it, within TRACE_REPEAT_MS, is that second write, not a
 * second call. isTraceRepeat and dedupeTraceLines are the one definition;
 * the ledger's countTraceCalls and gather.ts use them too.
 *
 * @module dream/trace-events
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { isWithheldText } from './memory-docs.js';

export type TraceTool = 'Read' | 'Write' | 'Edit' | 'Bash';

/** One memory-file touch from a tool trace. */
export interface TraceEvent {
  /** Trace file name without `.tool-trace.jsonl`. */
  sessionId: string;
  /** Epoch ms. */
  t: number;
  /** Read, Write or Edit from the `file` field; Bash when the command names the file (treated as a read, never a write). */
  tool: TraceTool;
  /** Basename of the memory file, e.g. `feedback_foo.md`. */
  memoryFile: string;
}

export interface TraceParseOptions {
  /**
   * Only memory dirs of this Claude Code project slug
   * (`<home>/.claude/projects/<slug>/memory`); any slug when absent.
   * A repo-local `.claude/memory` dir is always accepted.
   */
  projectSlug?: string;
  /** Also keep Bash commands that name a memory file (default true). */
  includeBash?: boolean;
  /**
   * Drop exact repeats (isTraceRepeat) while parsing (default true). Pass
   * false only for text already deduplicated by dedupeTraceLines over the
   * whole file: a filtered subset no longer has each line's true neighbour.
   */
  dedupe?: boolean;
}

const NAME = '[A-Za-z0-9][A-Za-z0-9._-]*\\.md';
const FILE_RE = new RegExp('(?:^|/)\\.claude/(?:projects/([^/]+)/)?memory/(' + NAME + ')$');
const CMD_RE = new RegExp('\\.claude/(?:projects/([^/\\s"\'`]+)/)?memory/(' + NAME + ')(?![A-Za-z0-9._-])', 'g');

/** Two trace lines closer than this (ms) with the same tool, file and cmd are one call written twice. */
export const TRACE_REPEAT_MS = 200;

/** The fields of a trace line that identify a tool call. */
export interface TraceLineKey {
  /** Epoch ms; NaN when the line has no parseable time. */
  t: number;
  tool: string;
  file?: string;
  cmd?: string;
}

/** Key of one trace line, or null for a line that is not a JSON object with a string tool. Pure. */
export function traceLineKey(line: string): TraceLineKey | null {
  if (!line.trim()) return null;
  let o: unknown;
  try { o = JSON.parse(line); } catch { return null; }
  if (typeof o !== 'object' || o === null) return null;
  const rec = o as { t?: unknown; tool?: unknown; file?: unknown; cmd?: unknown };
  if (typeof rec.tool !== 'string') return null;
  const t = typeof rec.t === 'string' ? Date.parse(rec.t) : typeof rec.t === 'number' ? rec.t : NaN;
  return {
    t, tool: rec.tool,
    ...(typeof rec.file === 'string' ? { file: rec.file } : {}),
    ...(typeof rec.cmd === 'string' ? { cmd: rec.cmd } : {}),
  };
}

/**
 * True when `cur` exactly repeats `prev`, the line before it: same tool, same
 * file and same cmd (both absent counts as same), at most TRACE_REPEAT_MS
 * apart. Lines without a parseable time are never repeats.
 */
export function isTraceRepeat(prev: TraceLineKey | null, cur: TraceLineKey): boolean {
  if (prev === null || !Number.isFinite(prev.t) || !Number.isFinite(cur.t)) return false;
  return prev.tool === cur.tool && prev.file === cur.file && prev.cmd === cur.cmd && Math.abs(cur.t - prev.t) <= TRACE_REPEAT_MS;
}

/**
 * The tool-call lines of one trace file with exact repeats dropped (each line
 * is compared with the tool-call line just before it in the file, kept or
 * not). Lines that are not tool calls are left out. Pure.
 */
export function dedupeTraceLines(raw: string): { lines: string[]; total: number; dropped: number } {
  const lines: string[] = [];
  let prev: TraceLineKey | null = null;
  let total = 0, dropped = 0;
  for (const line of raw.split(/\r?\n/)) {
    const k = traceLineKey(line);
    if (k === null) continue;
    total++;
    if (isTraceRepeat(prev, k)) dropped++;
    else lines.push(line);
    prev = k;
  }
  return { lines, total, dropped };
}

/** Claude Code's project slug for a working directory (non-alphanumerics become '-'). */
export function projectSlugFor(cwd: string): string {
  return cwd.replace(/[^A-Za-z0-9]/g, '-');
}

/** True when a memory file name must not be surfaced (raw, and with _ and - read as spaces). */
export function isWithheldName(name: string): boolean {
  return isWithheldText(name) || isWithheldText(name.replace(/[_-]+/g, ' '));
}

/** Basename of a memory file for a path inside a memory dir, else null. Withheld names give null. */
export function memoryBasename(path: string, projectSlug?: string): string | null {
  const m = FILE_RE.exec(path.replace(/\\/g, '/'));
  if (!m) return null;
  if (projectSlug !== undefined && m[1] !== undefined && m[1] !== projectSlug) return null;
  return isWithheldName(m[2]) ? null : m[2];
}

/** Memory file basenames named in a shell command (de-duplicated, in order). */
export function memoryFilesInCommand(cmd: string, projectSlug?: string): string[] {
  const out: string[] = [];
  CMD_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  const text = cmd.replace(/\\/g, '/');
  while ((m = CMD_RE.exec(text)) !== null) {
    if (projectSlug !== undefined && m[1] !== undefined && m[1] !== projectSlug) continue;
    if (isWithheldName(m[2]) || out.includes(m[2])) continue;
    out.push(m[2]);
  }
  return out;
}

/**
 * Parse one trace file's text. Lines that are not JSON, lack a parseable
 * timestamp or touch no memory file are skipped, and so is an exact repeat
 * of the tool-call line before it (isTraceRepeat; see opts.dedupe). Pure.
 */
export function parseTraceEvents(sessionId: string, raw: string, opts: TraceParseOptions = {}): TraceEvent[] {
  const out: TraceEvent[] = [];
  const includeBash = opts.includeBash !== false;
  const dedupe = opts.dedupe !== false;
  let prev: TraceLineKey | null = null;
  for (const line of raw.split(/\r?\n/)) {
    const k = traceLineKey(line);
    if (k === null) continue;
    const repeat = dedupe && isTraceRepeat(prev, k);
    prev = k;
    if (repeat) continue;
    const t = k.t;
    if (!Number.isFinite(t)) continue;
    const tool = k.tool;
    if ((tool === 'Read' || tool === 'Write' || tool === 'Edit') && k.file !== undefined) {
      const name = memoryBasename(k.file, opts.projectSlug);
      if (name) out.push({ sessionId, t, tool, memoryFile: name });
    } else if (tool === 'Bash' && includeBash && k.cmd !== undefined) {
      for (const name of memoryFilesInCommand(k.cmd, opts.projectSlug)) out.push({ sessionId, t, tool: 'Bash', memoryFile: name });
    }
  }
  return out;
}

/**
 * Read every `*.tool-trace.jsonl` in a sessions directory. With `sinceMs`,
 * files last modified before it are skipped. Sorted by session, then time.
 */
export function gatherTraceEvents(sessionsDir: string, opts: TraceParseOptions & { sinceMs?: number } = {}): TraceEvent[] {
  if (!existsSync(sessionsDir)) return [];
  const out: TraceEvent[] = [];
  for (const f of readdirSync(sessionsDir).sort()) {
    if (!f.endsWith('.tool-trace.jsonl')) continue;
    const p = join(sessionsDir, f);
    let st;
    try { st = statSync(p); } catch { continue; }
    if (!st.isFile()) continue;
    if (opts.sinceMs !== undefined && st.mtimeMs < opts.sinceMs) continue;
    let raw: string;
    try { raw = readFileSync(p, 'utf8'); } catch { continue; }
    const sessionId = f.slice(0, -'.tool-trace.jsonl'.length);
    for (const e of parseTraceEvents(sessionId, raw, opts)) out.push(e);
  }
  return out;
}
