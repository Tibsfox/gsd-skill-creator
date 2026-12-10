/**
 * Index promotion and archive-by-fade (dream phase 'index-promotion').
 *
 * MEMORY.md is the only memory text that is always in context; a topic file
 * is delivered only when an agent chooses to open it. The 2026-12-09 dream
 * experiments found that unindexed memories are almost never opened (about
 * 5% had any read in eight months of traces, against about 31% of indexed
 * ones), that line position inside the index does not matter apart from the
 * CURRENT HEAD block, and that idle age alone never certifies deletion
 * (notes/experiment-index-position-delivery.md, experiment-archive-growth.md).
 * So the index budget is kept by promotion and fading, never by deletion:
 *
 *   - an unindexed memory opened (Read, or a Bash command naming it) in at
 *     least two distinct non-sweep sessions of the trace window is proposed
 *     for promotion into the index (review). A read that the same session
 *     follows with an Edit or Write of the same memory within a few minutes
 *     (default 5) is maintenance, not a memory found the hard way, and does
 *     not count toward promotion;
 *   - an indexed memory is never proposed for demotion on read counts, since
 *     its index line is always in context and may carry the whole rule;
 *   - an indexed memory whose topic file was neither modified nor read for
 *     90 days or more, and whose index line sits outside the CURRENT HEAD and
 *     HOT sections, is listed as a fade-from-index candidate (info,
 *     reversible; the file is kept);
 *   - fade candidates need trace coverage: when fewer than half the days of
 *     the window, or of the last 90 days, have any trace, no fade is proposed
 *     and the phase says so.
 *
 * Reads from dream sessions are excluded: the caller names them, and any
 * session that reads more than 50 distinct memory files is treated as a sweep.
 *
 * Advisory only: pure, no IO, no clock (nowMs is passed in), no writes.
 * Withheld memories are skipped before any count is listed; their ids, names
 * and text never reach a finding. Index headings and link titles are never
 * echoed either; index lines are cited by number.
 *
 * @module dream/index-promotion
 */

import { isWithheldText } from './memory-docs.js';
import { sweepSessions } from './provenance.js';
import { isWithheldName, type TraceEvent } from './trace-events.js';
import type { DreamFinding, MemoryDoc, MemoryIndex } from './types.js';

const DAY_MS = 86_400_000;

export interface IndexPromotionOptions {
  /** Pass time, epoch ms. */
  nowMs: number;
  /** Session ids whose reads never count (the dream's own sessions, e.g. 'current'). */
  ignoreSessions: ReadonlySet<string>;
  /** Distinct sessions needed for a promotion proposal (default 2). */
  minSessions?: number;
  /** Idle days, unread and unmodified, before an indexed memory may fade (default 90). */
  fadeDays?: number;
  /** A session reading more distinct memory files than this is a sweep (default 50). */
  sweepReadLimit?: number;
  /**
   * A read followed by an Edit or Write of the same memory in the same session
   * within this many ms is maintenance and does not count toward promotion
   * (default 5 minutes).
   */
  maintenanceWindowMs?: number;
  /** Coverage (0..1) the window and the fade horizon each need before fades are proposed (default 0.5). */
  minCoverage?: number;
  /**
   * UTC days ('YYYY-MM-DD') on which any tool trace was recorded, from the
   * gatherer. When absent, days with a memory-file event in a counted
   * session are used, which understates coverage (the safe direction).
   */
  tracedDays?: Iterable<string>;
  /**
   * Which heading decides the section of an index line: the nearest one
   * (default, as in the experiment note) or any enclosing heading.
   */
  protectedScope?: 'nearest' | 'enclosing';
  /** Findings listed one by one per kind before the rest is summarised (default 25). */
  maxListed?: number;
}

export interface IndexPromotionResult {
  stats: Record<string, number | string>;
  findings: DreamFinding[];
}

/** Section headings whose lines never fade. Case-sensitive words. */
const PROTECTED_HEADING = /\bCURRENT HEAD\b|\bHOT\b/;

function cmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** UTC day key of an epoch-ms time. */
export function dayKey(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

function base(id: string): string {
  return id.split('/').pop() ?? id;
}

/**
 * 1-based line numbers of MEMORY.md that sit in a protected section
 * (CURRENT HEAD or HOT). 'nearest': the closest heading above the line
 * decides; 'enclosing': any heading on the stack above it. Fenced blocks
 * are skipped. Pure.
 */
export function protectedIndexLines(raw: string, scope: 'nearest' | 'enclosing' = 'nearest'): Set<number> {
  const out = new Set<number>();
  const stack: Array<{ level: number; prot: boolean }> = [];
  let inFence = false;
  raw.replace(/^\uFEFF/, '').split(/\r?\n/).forEach((line, i) => {
    if (/^\s*(?:\`\`\`|~~~)/.test(line)) { inFence = !inFence; return; }
    if (inFence) return;
    const h = /^\s{0,3}(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      const level = h[1].length;
      while (stack.length > 0 && stack[stack.length - 1].level >= level) stack.pop();
      stack.push({ level, prot: PROTECTED_HEADING.test(h[2]) });
      return;
    }
    const prot = scope === 'nearest'
      ? stack.length > 0 && stack[stack.length - 1].prot
      : stack.some((s) => s.prot);
    if (prot) out.add(i + 1);
  });
  return out;
}

/** `[[slug]]` targets on MEMORY.md lines outside fenced blocks, as written. Pure. */
export function indexWikilinks(raw: string): Set<string> {
  const out = new Set<string>();
  let inFence = false;
  for (const line of raw.split(/\r?\n/)) {
    if (/^\s*(?:\`\`\`|~~~)/.test(line)) { inFence = !inFence; continue; }
    if (inFence) continue;
    for (const m of line.matchAll(/\[\[([^\]\n|]+)(?:\|[^\]\n]*)?\]\]/g)) out.add(m[1].trim());
  }
  return out;
}

const isRead = (e: TraceEvent) => e.tool === 'Read' || e.tool === 'Bash';
const isWrite = (e: TraceEvent) => e.tool === 'Write' || e.tool === 'Edit';

/**
 * Index promotion and fade proposals. `index` and `rawIndexText` are the
 * parsed and raw MEMORY.md (null / '' when there is none). The trace window
 * runs from the first day with a counted event to the day of `nowMs`
 * (UTC); events after `nowMs` are ignored. Pure.
 */
export function indexPromotion(
  index: MemoryIndex | null,
  rawIndexText: string,
  docs: readonly MemoryDoc[],
  traceEvents: readonly TraceEvent[],
  opts: IndexPromotionOptions,
  withheldIds: ReadonlySet<string>,
): IndexPromotionResult {
  const nowMs = opts.nowMs;
  const minSessions = opts.minSessions ?? 2;
  const fadeDays = opts.fadeDays ?? 90;
  const sweepLimit = opts.sweepReadLimit ?? 50;
  const minCoverage = opts.minCoverage ?? 0.5;
  const maxListed = opts.maxListed ?? 25;
  const maintenanceMs = opts.maintenanceWindowMs ?? 5 * 60_000;

  // Withheld keys, by base name and by memory name.
  const hiddenBase = new Set<string>([...withheldIds].map(base));
  for (const d of docs) if (d.withheld) hiddenBase.add(base(d.id));
  // Memories flagged on their MEMORY.md line, and files an explicit marker withholds
  // there, are withheld even when the caller's set is narrower (fail closed).
  for (const e of index?.entries ?? []) if (e.flagged) hiddenBase.add(base(e.file));
  const withheldFiles = (index as { withheldFiles?: ReadonlySet<string> } | null)?.withheldFiles;
  for (const f of withheldFiles ?? []) hiddenBase.add(base(f));
  const isHidden = (file: string): boolean =>
    hiddenBase.has(base(file)) || isWithheldName(base(file));
  const visible = new Map<string, MemoryDoc>();
  for (const d of docs) {
    if (d.id === 'MEMORY.md' || isHidden(d.id) || isWithheldText(d.name)) continue;
    visible.set(base(d.id), d);
  }

  // Sweeps on the raw events (before withheld or window filters), plus named dream sessions.
  const sweeps = new Set(sweepSessions(traceEvents, sweepLimit));
  const excluded = (s: string) => opts.ignoreSessions.has(s) || sweeps.has(s);
  const counted = traceEvents.filter((e) => e.t <= nowMs && !excluded(e.sessionId));

  // Window and coverage.
  const nowDay = dayKey(nowMs);
  const nowDayStart = Date.parse(nowDay + 'T00:00:00Z');
  const litDays = new Set<string>();
  const tracedSource = opts.tracedDays !== undefined ? 'trace files' : 'memory events';
  if (opts.tracedDays !== undefined) {
    for (const d of opts.tracedDays) if (/^\d{4}-\d{2}-\d{2}$/.test(d) && d <= nowDay) litDays.add(d);
  } else {
    for (const e of counted) litDays.add(dayKey(e.t));
  }
  const sortedLit = [...litDays].sort();
  const firstDay = sortedLit[0];
  const windowDays = firstDay === undefined ? 0 : Math.round((nowDayStart - Date.parse(firstDay + 'T00:00:00Z')) / DAY_MS) + 1;
  const coverage = windowDays === 0 ? 0 : sortedLit.length / windowDays;
  const horizonStart = dayKey(nowDayStart - (fadeDays - 1) * DAY_MS);
  const horizonLit = sortedLit.filter((d) => d >= horizonStart).length;
  const horizonCoverage = horizonLit / fadeDays;
  const coverageOk = windowDays > 0 && coverage >= minCoverage && horizonCoverage >= minCoverage;

  // Index membership.
  const indexedLine = new Map<string, number>();
  let danglingEntries = 0;
  let withheldEntries = 0;
  for (const e of index?.entries ?? []) {
    const b = base(e.file);
    if (e.flagged || isHidden(b)) { withheldEntries++; continue; }
    if (!visible.has(b)) { danglingEntries++; continue; }
    if (!indexedLine.has(b)) indexedLine.set(b, e.line);
  }
  const wikiNamed = new Set<string>();
  const byName = new Map<string, string>();
  for (const [b, d] of visible) { byName.set(d.name, b); byName.set(b.replace(/\.md$/, ''), b); byName.set(b, b); }
  for (const slug of indexWikilinks(rawIndexText)) {
    const b = byName.get(slug) ?? byName.get(base(slug)) ?? byName.get(base(slug).replace(/\.md$/, ''));
    if (b !== undefined && !indexedLine.has(b)) wikiNamed.add(b);
  }

  // Per-memory reads (counted sessions) and last touches.
  const readSessions = new Map<string, Set<string>>();
  const lastRead = new Map<string, number>();
  const lastWrite = new Map<string, number>();
  let strayReads = 0;
  let maintenanceReads = 0;
  // Same-session write times per memory, to tell maintenance reads (read, then edit) apart.
  const sessionWrites = new Map<string, number[]>();
  for (const e of traceEvents) {
    if (!isWrite(e)) continue;
    const k = e.sessionId + '\u0000' + base(e.memoryFile);
    const ts = sessionWrites.get(k) ?? [];
    ts.push(e.t);
    sessionWrites.set(k, ts);
  }
  const isMaintenance = (e: TraceEvent): boolean =>
    (sessionWrites.get(e.sessionId + '\u0000' + base(e.memoryFile)) ?? []).some((w) => w >= e.t && w - e.t <= maintenanceMs);
  for (const e of counted) {
    const b = base(e.memoryFile);
    if (b === 'MEMORY.md' || isHidden(b)) continue;
    if (!visible.has(b)) { if (isRead(e)) strayReads++; continue; }
    if (isRead(e)) {
      // Every read is a touch for fading; only non-maintenance reads count for promotion.
      lastRead.set(b, Math.max(lastRead.get(b) ?? -Infinity, e.t));
      if (isMaintenance(e)) { maintenanceReads++; continue; }
      const s = readSessions.get(b) ?? new Set<string>();
      s.add(e.sessionId);
      readSessions.set(b, s);
    }
  }
  // Modifications count from every session, dream ones included (conservative).
  for (const e of traceEvents) {
    if (e.t > nowMs || !isWrite(e)) continue;
    const b = base(e.memoryFile);
    if (!visible.has(b)) continue;
    lastWrite.set(b, Math.max(lastWrite.get(b) ?? -Infinity, e.t));
  }

  const findings: DreamFinding[] = [];
  const safeEvidence = (xs: string[]) => xs.filter((x) => !isWithheldText(x));

  // 1. Promotion.
  const promote = [...visible.keys()]
    .filter((b) => !indexedLine.has(b) && !wikiNamed.has(b))
    .map((b) => ({ b, sessions: [...(readSessions.get(b) ?? [])].sort() }))
    .filter((x) => x.sessions.length >= minSessions)
    .sort((x, y) => y.sessions.length - x.sessions.length || cmp(x.b, y.b));
  promote.slice(0, maxListed).forEach((x, k) => {
    const d = visible.get(x.b) as MemoryDoc;
    findings.push({
      id: 'promote-' + k, severity: 'review',
      title: 'Unindexed memory opened in ' + x.sessions.length + ' sessions',
      detail: 'This memory has no MEMORY.md line, yet agents opened it in ' + x.sessions.length +
        ' distinct sessions of the trace window (dream sessions, sweeps and read-then-edit maintenance excluded). Unindexed memories are rarely opened at all, so repeated use means it is being found the hard way.',
      memoryIds: [d.id],
      evidence: safeEvidence(x.sessions.map((s) => 'session ' + s)),
      action: 'Consider promoting it to a one-line MEMORY.md entry that carries the rule itself, not only a pointer. Advisory; nothing is changed.',
    });
  });
  if (promote.length > maxListed) {
    const rest = promote.slice(maxListed).map((x) => (visible.get(x.b) as MemoryDoc).id);
    findings.push({
      id: 'promote-' + maxListed, severity: 'review',
      title: rest.length + ' more unindexed memories were opened in ' + minSessions + ' or more sessions',
      detail: 'Not listed one by one; same rule as above.', memoryIds: rest, evidence: [],
      action: 'Review them for promotion when the index is next edited.',
    });
  }

  // 2. Fade.
  const protectedLines = protectedIndexLines(rawIndexText, opts.protectedScope ?? 'nearest');
  const cutoff = nowMs - fadeDays * DAY_MS;
  const idleIndexed: Array<{ b: string; line: number }> = [];
  let protectedIdle = 0;
  for (const [b, line] of indexedLine) {
    const d = visible.get(b) as MemoryDoc;
    const modified = Math.max(d.modifiedMs, lastWrite.get(b) ?? -Infinity);
    const read = lastRead.get(b) ?? -Infinity;
    if (modified > cutoff || read > cutoff) continue;
    if (protectedLines.has(line)) { protectedIdle++; continue; }
    idleIndexed.push({ b, line });
  }
  idleIndexed.sort((x, y) => x.line - y.line || cmp(x.b, y.b));
  const fades = coverageOk ? idleIndexed : [];
  fades.slice(0, maxListed).forEach((x, k) => {
    const d = visible.get(x.b) as MemoryDoc;
    findings.push({
      id: 'fade-' + k, severity: 'info',
      title: 'Indexed memory idle ' + fadeDays + '+ days: fade-from-index candidate',
      detail: 'The topic file was neither modified nor opened for at least ' + fadeDays +
        ' days and its index line is outside the CURRENT HEAD and HOT sections. Low reads alone are no reason to demote (the line is always in context); this is idle age with adequate trace coverage.',
      memoryIds: [d.id],
      evidence: ['MEMORY.md line ' + x.line],
      action: 'If the line no longer earns its place, move it out of MEMORY.md and keep the file (reversible: re-add the line). Never delete the memory.',
    });
  });
  if (fades.length > maxListed) {
    const rest = fades.slice(maxListed);
    findings.push({
      id: 'fade-' + maxListed, severity: 'info',
      title: rest.length + ' more indexed memories are fade-from-index candidates',
      detail: 'Not listed one by one; same rule as above.',
      memoryIds: rest.map((x) => (visible.get(x.b) as MemoryDoc).id),
      evidence: rest.map((x) => 'MEMORY.md line ' + x.line),
      action: 'Review them when the index is next edited; fade, never delete.',
    });
  }
  if (!coverageOk) {
    findings.push({
      id: 'fade-coverage', severity: 'info',
      title: 'Trace coverage too thin for fade proposals',
      detail: 'Only ' + pct(coverage) + ' of the ' + windowDays + '-day trace window and ' + pct(horizonCoverage) +
        ' of the last ' + fadeDays + ' days have any trace (source: ' + tracedSource + '); fading needs at least ' +
        pct(minCoverage) + ' of each. An untraced day hides reads, so idle age cannot be told from missing data. ' +
        idleIndexed.length + ' indexed memories look idle but are not proposed.',
      memoryIds: [], evidence: [],
      action: 'Keep tool tracing on continuously; fade proposals resume once coverage is adequate.',
    });
  }

  const stats: Record<string, number | string> = {
    'visible memories': visible.size,
    'withheld (not counted)': new Set([...hiddenBase].filter((b) => b !== 'MEMORY.md')).size,
    indexed: indexedLine.size,
    'named by index wikilink (not proposed)': wikiNamed.size,
    unindexed: visible.size - indexedLine.size - wikiNamed.size,
    'ignored sessions': [...new Set(traceEvents.map((e) => e.sessionId))].filter((s) => opts.ignoreSessions.has(s)).length,
    'sweep sessions': [...sweeps].filter((s) => !opts.ignoreSessions.has(s)).length,
    'maintenance reads (read then edited, not counted)': maintenanceReads,
    'sessions reading visible memories': new Set([...readSessions.values()].flatMap((s) => [...s])).size,
    'window days': windowDays,
    'traced days': sortedLit.length,
    'trace coverage': pct(coverage),
    ['coverage, last ' + fadeDays + ' days']: pct(horizonCoverage),
    'coverage source': tracedSource,
    'fade gate': coverageOk ? 'open' : 'closed (coverage < ' + pct(minCoverage) + ')',
    'promotion candidates': promote.length,
    'idle indexed (outside HEAD/HOT)': idleIndexed.length,
    'idle indexed (HEAD/HOT, kept)': protectedIdle,
    'fade candidates': fades.length,
    'dangling index entries': danglingEntries,
    'withheld index entries': withheldEntries,
    'reads of files not in store': strayReads,
  };
  return { stats, findings };
}

function pct(x: number): string {
  return Math.round(x * 100) + '%';
}
