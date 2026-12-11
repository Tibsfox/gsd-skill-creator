/**
 * The four-column ledger: per session stream, what memory was STORED
 * (memory files written), what was DELIVERED (memory files read), how much
 * WORK the session did and what OUTCOME it recorded, reported
 * together as arXiv 2608.31057 asks (docs/research/memory-systems-2025-2026,
 * 02-working-memory.md, "Measurement"; also a local dream-wiki note, which is
 * not in the repository).
 *
 * The paper measured working memory inside one coding trajectory. The frame
 * is borrowed here for memory files across sessions; none of its numbers
 * transfer. Two of its levels need care on this data:
 *   - management work is the extra work of managing memory, so the ledger
 *     counts memory-file tool calls (`management`) apart from the session's
 *     task work (`work.toolCalls`);
 *   - delivered context has to be measured where it is rendered. A Read call
 *     is one channel of four: the harness injects the MEMORY.md index into
 *     every session, the cue hook injects registry facts, and a shell
 *     command can read a file the trace does not name. The phase reports
 *     each channel and says "unobserved" where nothing logs it.
 *
 * The legacy `sessionOutcome` in memory-docs.ts counts every win, and most
 * wins in the real streams are automatic "parallel tool burst" labels, so it
 * reports success for sessions that recorded no outcome at all. `outcomeOf`
 * here is stricter: it ignores the automatic labels listed in
 * AUTOMATIC_LABELS and counts only hand-recorded wins and ships against
 * corrections and gaps.
 *
 * Inputs:
 *   - signals: labelled events from the session streams, with any `kind`
 *     string (the stream also records `ship`, which parseSessionStream drops;
 *     use parseLedgerSignals here to keep it). Unwindowed: the ledger covers
 *     every stream, not only those since the last dream.
 *   - trace events {sessionId, t, tool, memoryFile}: one per tool call, from
 *     .planning/sessions/*.tool-trace.jsonl, `memoryFile` set (base name)
 *     only when the call touched a file in the project memory directory.
 *
 * Pure and advisory: no IO, no clock (`now` is passed in), nothing written.
 * Memory files and session ids matching WITHHELD_PATTERN (or listed in
 * `withheldIds`) are counted but never named; signal labels are never
 * rendered; rendered text passes through scrubHomePaths.
 *
 * @module dream/ledger
 */

import { sessionOutcome, isWithheldText } from './memory-docs.js';
import { dedupeTraceLines, traceLineKey } from './trace-events.js';
import { scrubHomePaths } from './session.js';
import type { DreamFinding, DreamPhase, SessionSignal } from './types.js';

// ─── Inputs ──────────────────────────────────────────────────────────────────

/** A labelled stream event; compatible with SessionSignal, but any kind. */
export interface LedgerSignal {
  sessionId: string;
  /** Epoch ms. */
  t: number;
  kind: string;
  label: string;
}

/**
 * One tool call from a session's tool trace. Local mirror of the shape built
 * by src/dream/trace-events.ts (the type is not imported; only the
 * repeat filter is shared, so both count tool calls the same way). `sessionId` is the stream stem (a `.tool-trace` suffix is
 * stripped here), `t` is epoch ms, `memoryFile` is the base name of the
 * memory file the call touched, absent or null otherwise.
 */
export interface LedgerTraceEvent {
  sessionId: string;
  t: number;
  tool: string;
  memoryFile?: string | null;
}

export type LedgerOutcome = 'success' | 'failure' | 'neutral';

// ─── Automatic labels ────────────────────────────────────────────────────────

/**
 * Labels the observation hooks emit mechanically, found by frequency in the
 * 352 real streams under .planning/sessions (2026-12-09 count):
 *
 *   friction "Write without prior Read"                 12809
 *   friction "Read→Edit cascade ×N on same file"          1918 (all N)
 *   friction "Edit without prior Read"                    1415
 *   win      "N parallel tool burst(s) detected"          200 of 368 wins
 *
 * They describe tool-call shape, not whether the session achieved anything,
 * so outcomeOf ignores them. Anchored so a hand-written label that merely
 * mentions a burst still counts.
 */
export const AUTOMATIC_LABELS: ReadonlyArray<{ kind: string; pattern: RegExp }> = Object.freeze([
  { kind: 'friction', pattern: /^Write without prior Read$/ },
  { kind: 'friction', pattern: /^Edit without prior Read$/ },
  { kind: 'friction', pattern: /^Read→Edit cascade ×\d+ on same file$/ },
  { kind: 'win', pattern: /^\d+ parallel tool bursts? detected$/ },
]);

/** Kinds that count as a positive outcome when hand-recorded. */
export const GOOD_KINDS: ReadonlySet<string> = new Set(['win', 'ship']);
/** Kinds that count as a negative outcome. */
export const BAD_KINDS: ReadonlySet<string> = new Set(['correction', 'gap']);
/** Tools whose touch of a memory file stores rather than delivers it. */
export const WRITE_TOOLS: ReadonlySet<string> = new Set(['Write', 'Edit', 'MultiEdit', 'NotebookEdit']);
/** Tools whose touch of a memory file delivers it into context. */
export const READ_TOOLS: ReadonlySet<string> = new Set(['Read']);
/** The always-loaded index; reads of it are counted apart from deliveries. */
export const INDEX_FILE = 'MEMORY.md';

export function isAutomatic(s: Pick<LedgerSignal, 'kind' | 'label'>): boolean {
  const label = s.label.trim();
  return AUTOMATIC_LABELS.some((a) => a.kind === s.kind && a.pattern.test(label));
}

/** Good and bad hand-recorded outcome events, and how many automatic labels were skipped. */
export function outcomeCounts(signals: readonly Pick<LedgerSignal, 'kind' | 'label'>[]): { good: number; bad: number; automatic: number } {
  let good = 0, bad = 0, automatic = 0;
  for (const s of signals) {
    if (isAutomatic(s)) { automatic++; continue; }
    if (GOOD_KINDS.has(s.kind)) good++;
    else if (BAD_KINDS.has(s.kind)) bad++;
  }
  return { good, bad, automatic };
}

/**
 * Strict session outcome: failure when corrections plus gaps outnumber
 * hand-recorded wins and ships, success when such wins or ships exist and
 * are not outnumbered, else neutral. Automatic labels count for nothing.
 */
export function outcomeOf(signals: readonly Pick<LedgerSignal, 'kind' | 'label'>[]): LedgerOutcome {
  const { good, bad } = outcomeCounts(signals);
  if (bad > good) return 'failure';
  if (good > 0) return 'success';
  return 'neutral';
}

/**
 * Parse one session stream (JSONL) into ledger signals. Unlike
 * parseSessionStream it keeps every kind with a label (ship included).
 * Malformed lines, missing labels and unparseable times are skipped.
 */
export function parseLedgerSignals(sessionId: string, raw: string): LedgerSignal[] {
  const out: LedgerSignal[] = [];
  for (const line of raw.split(/\r?\n/)) {
    if (line.trim().length === 0) continue;
    let ev: unknown;
    try { ev = JSON.parse(line); } catch { continue; }
    if (typeof ev !== 'object' || ev === null) continue;
    const e = ev as Record<string, unknown>;
    if (typeof e.kind !== 'string' || e.kind.length === 0) continue;
    const label = typeof e.label === 'string' ? e.label : '';
    const t = typeof e.t === 'string' ? Date.parse(e.t) : typeof e.t === 'number' ? e.t : NaN;
    if (!Number.isFinite(t) || label.length === 0) continue;
    out.push({ sessionId, t, kind: e.kind, label: label.slice(0, 400) });
  }
  return out;
}

// ─── Ledger ──────────────────────────────────────────────────────────────────

export interface LedgerRow {
  sessionId: string;
  /** Earliest event time seen for the session, epoch ms (Infinity when only a tool-call count is known). */
  start: number;
  hasStream: boolean;
  hasTrace: boolean;
  stored: { files: string[]; writes: number };
  /**
   * delivered.files: distinct memory files Read that the session did not
   * itself store (MEMORY.md excluded). rawFiles: every memory file Read,
   * own writes included. null columns when there is no trace.
   */
  delivered: { files: string[]; rawFiles: string[]; reads: number; indexReads: number; otherTouches: number; shellFiles: string[] } | null;
  /**
   * Management work: tool calls that touched a memory file (reads, index
   * reads, writes, shell commands naming one). A shell command that names
   * three files is one call. null when there is no trace.
   */
  management: { memoryCalls: number } | null;
  /**
   * Task work: every tool call. wrapperCalls are the lines of a script tool
   * (WRAPPER_TOOLS), whose inner calls are traced as lines of their own;
   * cutCommands are shell commands that reached the trace hook's length cut.
   */
  work: { toolCalls: number; wrapperCalls: number; cutCommands: number } | null;
  /** strict: the recorded outcome when there is one (recorded true), else outcomeOf. */
  outcome: { strict: LedgerOutcome; recorded: boolean; legacy: LedgerOutcome; good: number; bad: number; automatic: number; decisions: number; ships: number };
}

export interface LedgerOptions {
  /** Pass time; events after it are ignored. */
  now: number;
  /** Only events at or after this time (default: all). */
  sinceMs?: number;
  /**
   * Session stems to leave out. The integrator should pass `current`: the
   * live session's trace (current.tool-trace.jsonl) has no stream, and a dream
   * running in it reads every memory file, which swamps the delivery column.
   */
  excludeSessionIds?: ReadonlySet<string>;
  /**
   * Total tool calls per session stem (lines of its tool trace; see
   * countTraceCalls). Needed when the trace events hold only memory-file
   * touches, as trace-events.ts emits them: every session in this map counts
   * as traced and its work column comes from here. Without it, every trace
   * event is taken as one tool call and only sessions with an event are traced.
   */
  toolCalls?: ReadonlyMap<string, number>;
  /**
   * Outcomes recorded by `observe.mjs end <outcome>` (the stream's
   * .meta.json), by session stem. A recorded outcome wins over the strict
   * heuristic (outcomeOf) for that session, as gatherSessions does.
   */
  recordedOutcomes?: ReadonlyMap<string, LedgerOutcome>;
  /** Per session stem: lines of a script tool (countWrapperCalls). */
  wrapperCalls?: ReadonlyMap<string, number>;
  /** Per session stem: shell commands that reached the trace hook's length cut (countCutCommands). */
  cutCommands?: ReadonlyMap<string, number>;
}

/**
 * Tools that run a script which makes tool calls of its own. The trace holds
 * one line for the script and one line for each read, write and shell command
 * inside it (checked with a probe file on 2026-12-11), so a wrapper line
 * names no path and adds one to the session's tool-call count.
 */
export const WRAPPER_TOOLS: ReadonlySet<string> = new Set(['REPL']);

/** The trace hook (observe-tool-trace.cjs) keeps this many characters of a shell command. */
export const TRACE_CMD_CUT = 200;

/** Lines of a WRAPPER_TOOLS tool in one trace file, exact repeats dropped. Pure. */
export function countWrapperCalls(raw: string): number {
  let n = 0;
  for (const line of dedupeTraceLines(raw).lines) {
    const k = traceLineKey(line);
    if (k !== null && WRAPPER_TOOLS.has(k.tool)) n++;
  }
  return n;
}

/**
 * Shell commands in one trace file whose recorded text reached TRACE_CMD_CUT,
 * exact repeats dropped. A memory file named after the cut is not in the
 * trace, so these commands bound what the shell channel can miss. Pure.
 */
export function countCutCommands(raw: string): number {
  let n = 0;
  for (const line of dedupeTraceLines(raw).lines) {
    const k = traceLineKey(line);
    if (k !== null && k.tool === 'Bash' && k.cmd !== undefined && k.cmd.length >= TRACE_CMD_CUT) n++;
  }
  return n;
}

/** One line of the cue hook's injection log, reduced to counts (record ids are not kept). */
export interface CueInjection {
  /** Epoch ms. */
  t: number;
  /** The harness session id the hook saw (not a stream stem). */
  session: string;
  /** Registry records delivered by this injection. */
  records: number;
  /** Characters of injected text. */
  chars: number;
}

/**
 * Parse the cue hook's injection log (JSONL written by
 * project-claude/hooks/cue-memory-inject.cjs: t, event, tool, session, ids,
 * chars). Malformed lines are skipped. Record ids are counted and dropped, so
 * nothing the operator wrote in the registry reaches a dream record. Pure.
 */
export function parseCueInjections(raw: string): CueInjection[] {
  const out: CueInjection[] = [];
  for (const line of raw.split(/\r?\n/)) {
    if (line.trim().length === 0) continue;
    let ev: unknown;
    try { ev = JSON.parse(line); } catch { continue; }
    if (typeof ev !== 'object' || ev === null) continue;
    const e = ev as Record<string, unknown>;
    const t = typeof e.t === 'string' ? Date.parse(e.t) : typeof e.t === 'number' ? e.t : NaN;
    if (!Number.isFinite(t) || !Array.isArray(e.ids) || e.ids.length === 0) continue;
    const chars = typeof e.chars === 'number' && Number.isFinite(e.chars) && e.chars >= 0 ? Math.floor(e.chars) : 0;
    out.push({ t, session: typeof e.session === 'string' ? e.session : '', records: e.ids.length, chars });
  }
  return out.sort((a, b) => a.t - b.t);
}

/**
 * Tool calls in one trace file: lines that parse as JSON objects with a tool,
 * less exact repeats (same tool, file and cmd as the line before, within
 * 200 ms: the trace hook ran twice from Nov 2026; trace-events.ts
 * isTraceRepeat). Pure.
 */
export function countTraceCalls(raw: string): number {
  return dedupeTraceLines(raw).lines.length;
}

function stem(id: string): string {
  return id.replace(/\.tool-trace(?:\.jsonl)?$/, '').replace(/\.jsonl$/, '');
}

function cmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function baseName(f: string): string {
  const p = f.replace(/\\/g, '/');
  return p.slice(p.lastIndexOf('/') + 1);
}

/** One row per session id seen in either input, sorted by start then id. */
export function buildLedger(
  signals: readonly LedgerSignal[],
  trace: readonly LedgerTraceEvent[],
  opts: LedgerOptions,
): LedgerRow[] {
  const since = opts.sinceMs ?? -Infinity;
  const skip = opts.excludeSessionIds ?? new Set<string>();
  const inWindow = (t: number) => Number.isFinite(t) && t >= since && t <= opts.now;
  const sig = new Map<string, LedgerSignal[]>();
  const tr = new Map<string, LedgerTraceEvent[]>();
  const start = new Map<string, number>();
  const seen = (id: string, t: number) => start.set(id, Math.min(start.get(id) ?? Infinity, t));
  for (const s of signals) {
    const id = stem(s.sessionId);
    if (!inWindow(s.t) || skip.has(id)) continue;
    (sig.get(id) ?? sig.set(id, []).get(id)!).push(s);
    seen(id, s.t);
  }
  for (const e of trace) {
    const id = stem(e.sessionId);
    if (!inWindow(e.t) || skip.has(id)) continue;
    (tr.get(id) ?? tr.set(id, []).get(id)!).push(e);
    seen(id, e.t);
  }
  const calls = new Map<string, number>();
  for (const [k, n] of opts.toolCalls ?? []) {
    const id = stem(k);
    if (skip.has(id)) continue;
    calls.set(id, n);
  }
  const callsKnown = opts.toolCalls !== undefined;
  const wrapper = new Map<string, number>();
  for (const [k, n] of opts.wrapperCalls ?? []) wrapper.set(stem(k), n);
  const cut = new Map<string, number>();
  for (const [k, n] of opts.cutCommands ?? []) cut.set(stem(k), n);
  const recordedOf = new Map<string, LedgerOutcome>();
  for (const [k, o] of opts.recordedOutcomes ?? []) recordedOf.set(stem(k), o);
  const rows: LedgerRow[] = [];
  // A session whose only evidence is a tool-call count has no event time.
  for (const id of calls.keys()) if (!start.has(id)) start.set(id, Infinity);
  for (const [id, t0] of start) {
    const ss = sig.get(id) ?? [];
    const te = (tr.get(id) ?? []).slice().sort((a, b) => a.t - b.t);
    const traced = callsKnown ? calls.has(id) || te.length > 0 : te.length > 0;
    const toolCalls = callsKnown ? Math.max(calls.get(id) ?? 0, te.length) : te.length;
    const stored = new Set<string>();
    let writes = 0;
    const raw = new Set<string>();
    const shell = new Set<string>();
    // One call per (time, tool) for a shell command: one naming three files is three events and one call.
    // A file tool's key carries the file, so two parallel reads stamped in the same millisecond stay two calls.
    const memoryCalls = new Set<string>();
    let reads = 0, indexReads = 0, other = 0;
    for (const e of te) {
      if (!e.memoryFile) continue;
      const f = baseName(e.memoryFile);
      memoryCalls.add(e.t + '|' + e.tool + (READ_TOOLS.has(e.tool) || WRITE_TOOLS.has(e.tool) ? '|' + f : ''));
      if (WRITE_TOOLS.has(e.tool)) { stored.add(f); writes++; }
      else if (READ_TOOLS.has(e.tool)) {
        if (f === INDEX_FILE) indexReads++;
        else { raw.add(f); reads++; }
      } else { other++; shell.add(f); }
    }
    const sorted = (s: Iterable<string>) => [...s].sort(cmp);
    const counts = outcomeCounts(ss);
    const recorded = recordedOf.get(id);
    rows.push({
      sessionId: id,
      start: t0,
      hasStream: ss.length > 0,
      hasTrace: traced,
      stored: { files: sorted(stored), writes },
      delivered: traced
        ? { files: sorted([...raw].filter((f) => !stored.has(f))), rawFiles: sorted(raw), reads, indexReads, otherTouches: other, shellFiles: sorted(shell) }
        : null,
      management: traced ? { memoryCalls: memoryCalls.size } : null,
      work: traced ? { toolCalls, wrapperCalls: Math.min(wrapper.get(id) ?? 0, toolCalls), cutCommands: Math.min(cut.get(id) ?? 0, toolCalls) } : null,
      outcome: {
        strict: recorded ?? outcomeOf(ss),
        recorded: recorded !== undefined,
        legacy: sessionOutcome(ss.filter((s) => ['friction', 'correction', 'gap', 'decision', 'win'].includes(s.kind)) as SessionSignal[]),
        ...counts,
        decisions: ss.filter((s) => s.kind === 'decision').length,
        ships: ss.filter((s) => s.kind === 'ship').length,
      },
    });
  }
  return rows.sort((a, b) => (a.start === b.start ? 0 : a.start < b.start ? -1 : 1) || cmp(a.sessionId, b.sessionId));
}

// ─── Summary ─────────────────────────────────────────────────────────────────

export interface LedgerSummary {
  sessions: number;
  streams: number;
  traced: number;
  /** Streams with a correction, gap or ship (outcomes beyond hand-written wins). */
  hardOutcome: number;
  /** Streams whose strict outcome is not neutral. */
  withOutcome: number;
  /** withOutcome / streams (0 when no streams). */
  outcomeShare: number;
  strict: Record<LedgerOutcome, number>;
  legacy: Record<LedgerOutcome, number>;
  /** Streams the legacy heuristic calls success but the strict one calls neutral. */
  inflated: number;
  /** Mean delivered files per traced session (own writes and MEMORY.md excluded). */
  deliveriesPerSession: number;
  /** Median delivered files per traced session (the mean is skewed by a few bulk readers). */
  medianDeliveries: number;
  /** Traced sessions with at least one delivery. */
  sessionsWithDelivery: number;
  /** Mean memory files Read per traced session, own writes included (MEMORY.md excluded). */
  rawDeliveriesPerSession: number;
  /** Traced sessions that stored memory and had no delivery. */
  storeWithoutRead: number;
  /** Same, with own-write reads counted as reads. */
  storeWithoutRawRead: number;
  storingSessions: number;
  /** Mean delivered files per traced stream, by strict outcome (null when none). */
  deliveryByOutcome: Record<LedgerOutcome, number | null>;
  meanToolCalls: number;
  /** Mean memory-file tool calls per traced session (management work). */
  memoryCallsPerSession: number;
  medianMemoryCalls: number;
  /** Memory-file tool calls over all tool calls of the traced sessions (0 when none). */
  memoryCallShare: number;
  /** Traced sessions with no memory-file tool call. */
  sessionsWithoutMemoryCall: number;
  /** Traced sessions where a shell command named a memory file. */
  sessionsWithShellTouch: number;
  /** Script-tool wrapper lines over all traced sessions, and the sessions that have any. */
  wrapperCalls: number;
  sessionsWithWrapper: number;
  /** Shell commands that reached the trace hook's length cut, and the sessions that have any. */
  cutCommands: number;
  sessionsWithCut: number;
}

function mean(xs: readonly number[]): number {
  return xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length;
}

function median(xs: readonly number[]): number {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 === 1 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function summarizeLedger(rows: readonly LedgerRow[]): LedgerSummary {
  const streams = rows.filter((r) => r.hasStream);
  const traced = rows.filter((r) => r.hasTrace);
  const zero = (): Record<LedgerOutcome, number> => ({ success: 0, failure: 0, neutral: 0 });
  const strict = zero(), legacy = zero();
  for (const r of streams) { strict[r.outcome.strict]++; legacy[r.outcome.legacy]++; }
  const storing = traced.filter((r) => r.stored.files.length > 0);
  const both = rows.filter((r) => r.hasStream && r.hasTrace);
  const byOutcome = {} as Record<LedgerOutcome, number | null>;
  for (const o of ['success', 'failure', 'neutral'] as const) {
    const xs = both.filter((r) => r.outcome.strict === o).map((r) => r.delivered!.files.length);
    byOutcome[o] = xs.length === 0 ? null : mean(xs);
  }
  const withOutcome = strict.success + strict.failure;
  return {
    sessions: rows.length,
    streams: streams.length,
    traced: traced.length,
    withOutcome,
    hardOutcome: streams.filter((r) => r.outcome.bad > 0 || r.outcome.ships > 0).length,
    outcomeShare: streams.length === 0 ? 0 : withOutcome / streams.length,
    strict,
    legacy,
    inflated: streams.filter((r) => r.outcome.legacy === 'success' && r.outcome.strict === 'neutral').length,
    deliveriesPerSession: mean(traced.map((r) => r.delivered!.files.length)),
    medianDeliveries: median(traced.map((r) => r.delivered!.files.length)),
    sessionsWithDelivery: traced.filter((r) => r.delivered!.files.length > 0).length,
    rawDeliveriesPerSession: mean(traced.map((r) => r.delivered!.rawFiles.length)),
    storeWithoutRead: storing.filter((r) => r.delivered!.files.length === 0).length,
    storeWithoutRawRead: storing.filter((r) => r.delivered!.rawFiles.length === 0 && r.delivered!.indexReads === 0).length,
    storingSessions: storing.length,
    deliveryByOutcome: byOutcome,
    meanToolCalls: mean(traced.map((r) => r.work!.toolCalls)),
    memoryCallsPerSession: mean(traced.map((r) => r.management!.memoryCalls)),
    medianMemoryCalls: median(traced.map((r) => r.management!.memoryCalls)),
    memoryCallShare: (() => {
      const all = traced.reduce((n, r) => n + r.work!.toolCalls, 0);
      return all === 0 ? 0 : traced.reduce((n, r) => n + r.management!.memoryCalls, 0) / all;
    })(),
    sessionsWithoutMemoryCall: traced.filter((r) => r.management!.memoryCalls === 0).length,
    sessionsWithShellTouch: traced.filter((r) => r.delivered!.shellFiles.length > 0).length,
    wrapperCalls: traced.reduce((n, r) => n + r.work!.wrapperCalls, 0),
    sessionsWithWrapper: traced.filter((r) => r.work!.wrapperCalls > 0).length,
    cutCommands: traced.reduce((n, r) => n + r.work!.cutCommands, 0),
    sessionsWithCut: traced.filter((r) => r.work!.cutCommands > 0).length,
  };
}

// ─── Phase ───────────────────────────────────────────────────────────────────

export interface LedgerPhaseInput extends LedgerOptions {
  signals: readonly LedgerSignal[];
  trace: readonly LedgerTraceEvent[];
  /** Memory doc ids to withhold (in addition to WITHHELD_PATTERN). */
  withheldIds?: ReadonlySet<string>;
  /** Size of the always-loaded index today (the harness injects it into every session). */
  index?: { bytes: number; lines: number };
  /**
   * The cue hook's injection log, parsed (parseCueInjections). null or absent
   * means no log exists: the channel is unobserved, which is not zero.
   */
  cueInjections?: readonly CueInjection[] | null;
}

export interface LedgerPhaseConfig {
  /** From lucid-measurement §5: below this share, instrument outcomes first. */
  minOutcomeShare: number;
  /** CHOSEN: failures needed before delivery is compared across outcomes. */
  minFailures: number;
  maxListed: number;
}

export const DEFAULT_LEDGER_CONFIG: Readonly<LedgerPhaseConfig> = Object.freeze({ minOutcomeShare: 0.1, minFailures: 10, maxListed: 25 });

const pct = (x: number) => (x * 100).toFixed(1) + '%';
const fx = (x: number | null) => (x === null ? 'n/a' : x.toFixed(2));

export function phaseLedger(input: LedgerPhaseInput, config: Partial<LedgerPhaseConfig> = {}): DreamPhase {
  const cfg = { ...DEFAULT_LEDGER_CONFIG, ...config };
  const withheld = input.withheldIds ?? new Set<string>();
  const hidden = (f: string) => isWithheldText(f) || withheld.has(f);
  const showSession = (id: string) => !isWithheldText(id);
  const rows = buildLedger(input.signals, input.trace, input);
  const s = summarizeLedger(rows);
  const findings: DreamFinding[] = [];
  const push = (f: Omit<DreamFinding, 'id'>) => findings.push({
    ...f, id: 'ledger-' + findings.length,
    title: scrubHomePaths(f.title), detail: scrubHomePaths(f.detail),
    evidence: f.evidence.map(scrubHomePaths),
  });

  if (s.streams > 0) {
    const low = s.outcomeShare < cfg.minOutcomeShare;
    const hardShare = s.hardOutcome / s.streams;
    const thin = !low && (hardShare < cfg.minOutcomeShare || s.strict.failure < cfg.minFailures);
    push({
      severity: low ? 'attention' : thin ? 'review' : 'info',
      title: 'Outcome coverage: ' + s.withOutcome + ' of ' + s.streams + ' streams (' + pct(s.outcomeShare) + ') record a hand-made outcome',
      detail: 'Strict outcomes: ' + s.strict.success + ' success, ' + s.strict.failure + ' failure, ' + s.strict.neutral +
        ' neutral. Automatic hygiene labels and parallel-burst wins are ignored. ' + s.hardOutcome + ' streams (' + pct(hardShare) +
        ') carry a correction, gap or ship; the rest rest on hand-written wins alone.',
      memoryIds: [],
      evidence: rows.filter((r) => r.hasStream && r.outcome.strict !== 'neutral' && showSession(r.sessionId)).slice(-6).map((r) => r.sessionId),
      action: low
        ? 'Instrument outcomes (have observe.mjs log corrections, gaps and ships) before tuning any memory feature on this data.'
        : thin
          ? 'Too few failures or hard outcomes to compare delivery across outcomes; instrument corrections, gaps and ships before tuning on this data.'
          : 'Outcome data is dense enough to compare against delivery; check the delivery-by-outcome finding.',
    });
  }
  if (s.inflated > 0) {
    push({
      severity: 'review',
      title: 'Legacy outcome inflated: ' + s.inflated + ' streams count as success only through automatic wins',
      detail: 'sessionOutcome reports ' + s.legacy.success + ' success / ' + s.legacy.failure + ' failure / ' + s.legacy.neutral +
        ' neutral; the strict outcome reports ' + s.strict.success + ' / ' + s.strict.failure + ' / ' + s.strict.neutral + '.',
      memoryIds: [],
      evidence: rows.filter((r) => r.hasStream && r.outcome.legacy === 'success' && r.outcome.strict === 'neutral' && showSession(r.sessionId))
        .slice(-6).map((r) => r.sessionId),
      action: 'Do not feed sessionOutcome into the failure-spike trigger or any threshold until it ignores automatic labels.',
    });
  }
  if (s.traced > 0) {
    push({
      severity: 'info',
      title: 'Delivery: ' + fx(s.deliveriesPerSession) + ' memory files read per traced session',
      detail: s.traced + ' traced sessions; ' + s.sessionsWithDelivery + ' read at least one memory file (median ' + fx(s.medianDeliveries) + '). Counting reads of files the session itself wrote: ' + fx(s.rawDeliveriesPerSession) +
        ' per session. MEMORY.md reads are counted apart. Mean delivered files by strict outcome: success ' + fx(s.deliveryByOutcome.success) + ' (n=' + s.strict.success +
        '), failure ' + fx(s.deliveryByOutcome.failure) + ' (n=' + s.strict.failure + '), neutral ' + fx(s.deliveryByOutcome.neutral) +
        ' (n=' + s.strict.neutral + '); n counts streams, the means cover those that also have a trace. Mean tool calls per session: ' +
        fx(s.meanToolCalls) + '.',
      memoryIds: [],
      evidence: [],
      action: 'If delivery does not separate the outcomes, keep the memory flags off (lucid-measurement §5).',
    });
  }
  const writeOnly = rows.filter((r) => r.hasTrace && r.stored.files.length > 0 && r.delivered!.files.length === 0);
  if (writeOnly.length > 0) {
    const files = [...new Set(writeOnly.flatMap((r) => r.stored.files))].filter((f) => f !== INDEX_FILE && !hidden(f)).sort(cmp);
    push({
      severity: 'review',
      title: s.storeWithoutRead + ' of ' + s.storingSessions + ' storing sessions wrote memory without reading any other memory file',
      detail: 'A read of a file the session wrote itself, or of MEMORY.md, is not a delivery here. Counting those as reads leaves ' +
        s.storeWithoutRawRead + ' sessions.',
      memoryIds: files.slice(0, cfg.maxListed),
      evidence: writeOnly.filter((r) => showSession(r.sessionId)).slice(-6).map((r) => r.sessionId),
      action: 'Memory written blind may duplicate or contradict what is stored; check these against the echo phase.',
    });
  }
  // Stored at some point, never delivered to a later session.
  const lastRead = new Map<string, number>();
  for (const r of rows) for (const f of r.delivered?.files ?? []) lastRead.set(f, Math.max(lastRead.get(f) ?? 0, r.start));
  const neverRead = [...new Set(rows.flatMap((r) => r.stored.files))]
    .filter((f) => f !== INDEX_FILE && !lastRead.has(f) && !hidden(f)).sort(cmp);
  if (neverRead.length > 0) {
    push({
      severity: 'info',
      title: neverRead.length + ' stored memory files were never read by another traced session',
      detail: 'Stored, but no Read in any other session trace. They may still reach context through the MEMORY.md index line.',
      memoryIds: neverRead.slice(0, cfg.maxListed),
      evidence: [],
      action: 'Give each one a cue (cue-anchored-memory) or an index line, or let it age out.',
    });
  }

  if (s.traced > 0) {
    const cue = input.cueInjections ?? null;
    const cueIn = cue === null ? [] : cue.filter((c) => c.t <= input.now && c.t >= (input.sinceMs ?? -Infinity));
    const cueText = cue === null
      ? 'Cue hook: unobserved. No readable injection log was found (none, or one too large to read), so how many cue-fired facts reached a session is unknown, not zero.'
      : cueIn.length === 0
        ? 'Cue hook: the injection log exists and holds no injection in this window.'
        : 'Cue hook: ' + cueIn.length + ' injection' + (cueIn.length === 1 ? '' : 's') + ' delivering ' + cueIn.reduce((n, c) => n + c.records, 0) +
          ' registry facts (' + cueIn.reduce((n, c) => n + c.chars, 0) + ' characters) in ' + new Set(cueIn.map((c) => c.session)).size +
          ' harness sessions since ' + new Date(cueIn[0].t).toISOString().slice(0, 10) + '; earlier injections were not logged.';
    const indexText = input.index
      ? 'Always-loaded index: the harness puts MEMORY.md into every session without a tool call. Today it is ' + input.index.bytes + ' bytes in ' +
        input.index.lines + ' lines, about ' + Math.round(input.index.bytes / 4) + ' tokens at 4 bytes per token; its size in earlier sessions is not recorded.'
      : 'Always-loaded index: the harness puts MEMORY.md into every session without a tool call; its size was not supplied to this run.';
    push({
      severity: 'info',
      title: 'Delivery by channel: Read tool in ' + s.sessionsWithDelivery + ' of ' + s.traced + ' traced sessions, shell in ' + s.sessionsWithShellTouch +
        ', cue hook ' + (cue === null ? 'unobserved' : cueIn.length + ' logged'),
      detail: 'Read tool: ' + s.sessionsWithDelivery + ' of ' + s.traced + ' traced sessions read a memory file they did not write (mean ' + fx(s.deliveriesPerSession) +
        ' files). Shell: ' + s.sessionsWithShellTouch + ' sessions named a memory file in a shell command; the trace cannot tell a read from a rewrite there, so these stay out of the delivery count. ' +
        indexText + ' ' + cueText + ' Script tool: ' + s.wrapperCalls + ' script calls in ' + s.sessionsWithWrapper +
        ' sessions; the reads, writes and shell commands inside a script are traced as lines of their own, so they are in the counts above, and each script call adds one line to the tool-call count. ' +
        'Unobserved in the shell channel: a file opened by a program that a command starts and does not name, and whatever follows the first ' + TRACE_CMD_CUT +
        ' characters of a command, where the trace hook cuts it (' + s.cutCommands + ' commands in ' + s.sessionsWithCut + ' sessions reached the cut).',
      memoryIds: [],
      evidence: [],
      action: 'Read every per-session delivery figure of this phase as Read-tool delivery only, and keep the cue hook\'s injection log before delivery is compared with outcome. A longer command cut in the trace hook would shrink the unobserved part of the shell channel.',
    });
    push({
      severity: 'info',
      title: 'Management work: ' + fx(s.memoryCallsPerSession) + ' memory tool calls per traced session (' + pct(s.memoryCallShare) + ' of all tool calls)',
      detail: 'Reads, index reads, writes and shell touches of memory files: mean ' + fx(s.memoryCallsPerSession) + ', median ' + fx(s.medianMemoryCalls) +
        ' per traced session; ' + s.sessionsWithoutMemoryCall + ' of ' + s.traced + ' sessions made none. The ' + fx(s.meanToolCalls) +
        ' tool calls per session reported with delivery are the session\'s task work, which arXiv 2608.31057 does not count as management work. Not counted here: the dream run itself, text injected by hooks, and the tokens of the always-loaded index.',
      memoryIds: [],
      evidence: [],
      action: 'Treat this as a lower bound on what memory costs a session; add the injected index and the dream run before weighing cost against benefit.',
    });
  }

  const stats: Record<string, number | string> = {
    sessions: s.sessions,
    streams: s.streams,
    traced: s.traced,
    'outcome share': pct(s.outcomeShare),
    'strict success': s.strict.success,
    'strict failure': s.strict.failure,
    'legacy success': s.legacy.success,
    inflated: s.inflated,
    'deliveries/session': s.deliveriesPerSession.toFixed(2),
    'sessions with delivery': s.sessionsWithDelivery,
    'hard outcomes': s.hardOutcome,
    'store without any read': s.storeWithoutRawRead,
    'store without other-memory read': s.storeWithoutRead,
    'storing sessions': s.storingSessions,
    'tool calls/session': s.meanToolCalls.toFixed(1),
    'memory calls/session': s.memoryCallsPerSession.toFixed(2),
    'memory call share': pct(s.memoryCallShare),
    'sessions with shell touch': s.sessionsWithShellTouch,
    'script-tool calls': s.wrapperCalls,
    'shell commands cut': s.cutCommands,
    'index bytes': input.index ? input.index.bytes : 'not supplied',
    'cue injections': input.cueInjections == null ? 'unobserved' : input.cueInjections.filter((c) => c.t <= input.now && c.t >= (input.sinceMs ?? -Infinity)).length,
  };
  return {
    id: 'ledger',
    title: 'Four-column ledger',
    stage: 'REM',
    summary: 'Per session: memory stored (files written), delivered (memory files read, with the other delivery channels named), management work (memory tool calls), task work (all tool calls) and outcome, with automatic hygiene labels and parallel-burst wins excluded from the outcome.',
    papers: [{ arxiv: '2608.31057', use: 'Report stored state, delivered context, management work and outcome together. The paper measured working memory inside one coding trajectory; the frame is borrowed here for memory files across sessions, and none of its numbers transfer.' }],
    findings,
    stats,
  };
}
