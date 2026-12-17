/**
 * Sweep census: one reading, per dream, of the bulk passes over the memory
 * store, for every phase that counts co-occurrence in sessions.
 *
 * A maintenance or consolidation session that reads or rewrites much of the
 * store looks, to a phase that counts sessions, like a great deal of task use.
 * Three readings of such a pass existed before this module, and on the
 * 2026-12-13 data only one worked (dream session s7, explore-connection
 * notes):
 *
 * - Read sweeps: provenance and index promotion leave out a session that reads
 *   more than 50 distinct memory files. Both read the merged events, in which
 *   transcript events replace hook traces once transcripts start
 *   (memoryTouchEvents), and a read made inside a script or by a subagent is
 *   not a Read in the main transcript. Six hook-trace sessions were over the
 *   limit before that record; the merged events showed one.
 * - Re-stamp sweeps: clock.ts, for dates only.
 * - Write bursts: no rule. One session of 2026-12-11 wrote 25 memories, two
 *   script turns of 13 and 12, and supplied 392 of 806 provenance candidates.
 *
 * The census computes two flags per session, once, from all the sources:
 *
 * - write burst: at least SWEEP_MIN_SIZE distinct memories (MEMORY.md never
 *   counts) written within SWEEP_WINDOW_MS, clock.ts's constants, so no new
 *   parameter;
 * - read sweep: the read-sweep rule (more than `readLimit` distinct memory
 *   files touched by non-write tools) on the merged events, and on the hook
 *   traces as recorded, a hook-trace sweep marking every transcript session
 *   whose memory events overlap it in time. Time overlap is a coarse key: a
 *   session running alongside the sweep is marked too.
 *
 * Consumers: provenance reports the candidates that only write bursts support
 * apart from its headline (measured: precision 19.1% to 52.7%, F1 17.7% to 17.8%);
 * index promotion leaves out write bursts and read sweeps; the record carries
 * one deviations line. Re-stamp windows stay clock.ts's.
 *
 * Pure: no IO, no clock. Session ids are returned for the phases to use and
 * never rendered; bulkPassLine names passes by start time only.
 *
 * @module dream/sweeps
 */

import { SWEEP_MIN_SIZE, SWEEP_WINDOW_MS } from './clock.js';
import { DEFAULT_PROVENANCE_CONFIG, sweepSessions } from './provenance.js';
import type { TraceEvent } from './trace-events.js';

export interface SweepCensusInput {
  /** The merged events the phases read (memoryTouchEvents). */
  events: readonly TraceEvent[];
  /** Hook-trace events as recorded, not cut at the transcripts' start. */
  traceEvents?: readonly TraceEvent[];
  /** Transcript events (session id = transcript UUID). */
  transcriptEvents?: readonly TraceEvent[];
  /** Sessions never counted (the live session). */
  ignoreSessions?: ReadonlySet<string>;
  /** Only events at or before this time (epoch ms). */
  nowMs?: number;
  /** Memories a write burst counts (visible ids); every file but MEMORY.md when absent. */
  memoryIds?: Iterable<string>;
  /** Read-sweep limit; provenance's default (50) when absent. */
  readLimit?: number;
  minSize?: number;
  windowMs?: number;
}

export interface BulkPass {
  sessionId: string;
  /** First and last memory event of the session (epoch ms). */
  start: number;
  end: number;
  writeBurst: boolean;
  readSweep: boolean;
  /** Most distinct memories written within one window (write bursts). */
  written: number;
}

export interface SweepCensus {
  /** Sessions that wrote at least minSize distinct memories within windowMs. Sorted. */
  writeBursts: string[];
  /** Sessions over the read-sweep limit in the merged events. Sorted. */
  readSweeps: string[];
  /** Transcript sessions marked only by overlap with a hook-trace read sweep. Sorted. */
  mappedReadSweeps: string[];
  /** Hook-trace sessions over the read-sweep limit (before the transcripts' start or after). */
  hookTraceSweeps: number;
  /** Every flagged session, by start time. */
  passes: BulkPass[];
}

const isWrite = (e: TraceEvent) => e.tool === 'Write' || e.tool === 'Edit';

function spans(events: readonly TraceEvent[]): Map<string, [number, number]> {
  const m = new Map<string, [number, number]>();
  for (const e of events) {
    const r = m.get(e.sessionId);
    if (r) { r[0] = Math.min(r[0], e.t); r[1] = Math.max(r[1], e.t); } else m.set(e.sessionId, [e.t, e.t]);
  }
  return m;
}

/**
 * Sessions with at least `minSize` distinct memories written within
 * `windowMs`, with the largest such count. MEMORY.md never counts. Pure.
 */
export function writeBursts(events: readonly TraceEvent[], opts: { minSize?: number; windowMs?: number; memoryIds?: Iterable<string> } = {}): Map<string, number> {
  const minSize = opts.minSize ?? SWEEP_MIN_SIZE;
  const windowMs = opts.windowMs ?? SWEEP_WINDOW_MS;
  const ids = opts.memoryIds ? new Set(opts.memoryIds) : null;
  const bySession = new Map<string, TraceEvent[]>();
  for (const e of events) {
    if (!isWrite(e) || e.memoryFile === 'MEMORY.md' || (ids && !ids.has(e.memoryFile))) continue;
    const l = bySession.get(e.sessionId) ?? [];
    l.push(e);
    bySession.set(e.sessionId, l);
  }
  const out = new Map<string, number>();
  for (const [sid, l] of bySession) {
    l.sort((a, b) => a.t - b.t);
    let best = 0;
    for (let i = 0; i < l.length; i++) {
      const s = new Set<string>();
      for (let j = i; j < l.length && l[j]!.t - l[i]!.t <= windowMs; j++) s.add(l[j]!.memoryFile);
      best = Math.max(best, s.size);
    }
    if (best >= minSize) out.set(sid, best);
  }
  return out;
}

/** The census for one dream. Pure. */
export function sweepCensus(input: SweepCensusInput): SweepCensus {
  const readLimit = input.readLimit ?? DEFAULT_PROVENANCE_CONFIG.sweepReadLimit;
  const keep = (e: TraceEvent) => (input.nowMs === undefined || e.t <= input.nowMs) && !input.ignoreSessions?.has(e.sessionId);
  const events = input.events.filter(keep);
  const bursts = writeBursts(events, { minSize: input.minSize, windowMs: input.windowMs, memoryIds: input.memoryIds });
  const readSweeps = sweepSessions(events, readLimit);
  const trace = (input.traceEvents ?? []).filter(keep);
  const hook = sweepSessions(trace, readLimit);
  const hookSpans = spans(trace.filter((e) => hook.includes(e.sessionId)));
  const txSpans = spans((input.transcriptEvents ?? []).filter(keep));
  const merged = new Set(readSweeps);
  const mapped: string[] = [];
  for (const [sid, [a, b]] of txSpans) {
    if (merged.has(sid)) continue;
    for (const [c, d] of hookSpans.values()) if (a <= d && c <= b) { mapped.push(sid); break; }
  }
  mapped.sort();
  const all = spans(events);
  for (const [sid, r] of txSpans) if (!all.has(sid)) all.set(sid, r);
  const flagged = new Set([...bursts.keys(), ...readSweeps, ...mapped]);
  const passes: BulkPass[] = [...flagged].filter((s) => all.has(s)).map((s) => ({
    sessionId: s, start: all.get(s)![0], end: all.get(s)![1],
    writeBurst: bursts.has(s), readSweep: merged.has(s) || mapped.includes(s), written: bursts.get(s) ?? 0,
  })).sort((x, y) => x.start - y.start || (x.sessionId < y.sessionId ? -1 : 1));
  return { writeBursts: [...bursts.keys()].sort(), readSweeps, mappedReadSweeps: mapped, hookTraceSweeps: hook.length, passes };
}

const minute = (ms: number) => new Date(ms).toISOString().slice(0, 16) + 'Z';

/**
 * The record's deviations line for a census, naming passes by start time and
 * counts only; null when the census flagged nothing.
 */
export function bulkPassLine(c: SweepCensus, provenanceBulkCandidates?: number): string | null {
  const bursts = c.passes.filter((p) => p.writeBurst);
  const reads = c.passes.filter((p) => p.readSweep && !p.writeBurst);
  if (bursts.length === 0 && reads.length === 0) return null;
  const parts: string[] = [];
  if (bursts.length > 0) {
    parts.push(bursts.length + ' session' + (bursts.length === 1 ? '' : 's') + ' wrote at least ' + SWEEP_MIN_SIZE + ' memories within ' + SWEEP_WINDOW_MS / 60_000 + ' minutes (started ' + bursts.map((p) => minute(p.start)).join(', ') + ')' +
      (provenanceBulkCandidates !== undefined ? '; provenance reports the ' + provenanceBulkCandidates + ' candidate edge' + (provenanceBulkCandidates === 1 ? '' : 's') + ' only they support apart from its headline' : ''));
  }
  if (reads.length > 0) {
    const mapped = reads.filter((p) => c.mappedReadSweeps.includes(p.sessionId)).length;
    parts.push(reads.length + ' more read the store in bulk' + (mapped > 0 ? ' (' + mapped + ' seen only through an overlapping hook-trace read sweep, a coarse time key)' : ''));
  }
  return 'Bulk passes (sweep census, sweeps.ts): ' + parts.join('; ') + '. Index promotion leaves all of them out.';
}
