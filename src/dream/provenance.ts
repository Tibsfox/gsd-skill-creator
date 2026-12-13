/**
 * Provenance recovery from tool traces (dream phase 'provenance').
 *
 * The derived-memory graph needs derives-from edges, and on this project no
 * caller records them (no relations sidecar exists). The session tool traces
 * do record what was read before a memory was written. This phase turns that
 * into candidate edges: a memory M written or edited in a session shortly
 * after memory P was read, written or edited in the same session is a
 * candidate "M derives from P" (write chains count: measured 2026-12-10, see
 * DEFAULT_PROVENANCE_CONFIG.premiseTools). The explicit [[links]] in the memory bodies (memoryEdges) serve as a
 * weak gold standard, scored by precision, recall and F1, so the decision in
 * the lucid-provenance note (wire trace-derived edges only if F1 is near
 * DUNE's 37.38% edge F1 with precision above 0.5) can be read off a run.
 *
 * Findings: the strongest candidates not yet written as links (suggestions),
 * and memories never read in any trace (a delivery gap).
 *
 * Advisory only: pure, no IO, no clock, no writes. Withheld memories are
 * dropped before any count, list or text is built.
 *
 * @module dream/provenance
 */

import { memoryEdges, type MemoryEdge } from './authority.js';
import { isWithheldName, type TraceEvent, type TraceTool } from './trace-events.js';
import type { DreamFinding, DreamPhase, MemoryDoc } from './types.js';

// ─── Edge recovery ───────────────────────────────────────────────────────────

export interface ProvenanceConfig {
  /** CHOSEN a priori: a read counts as a premise when it is at most this long before the write (30 min). */
  windowMs: number;
  /**
   * Tools whose events count as premise touches. MEASURED 2026-12-10
   * (.planning/dream-wiki/notes/dream-2026-12-10-prototype-ancestry-echo.md):
   * Read, Write and Edit. A memory written earlier in the same session is a
   * premise too (write chains, e.g. one release memory after its predecessor);
   * against [[links]] this raised precision from 20.1% to 28.2% and recall
   * from 7.1% to 12.4% over Read only, on that day's record. By 2026-12-13 two
   * bulk write passes had pulled precision over all sessions to 19.1%; the
   * headline now leaves them out (sweeps.ts). Bash stays out (commands in traces are cut).
   */
  premiseTools: TraceTool[];
  /** Candidates need at least this many supporting sessions. */
  minSessions: number;
  /**
   * CHOSEN: a session that reads more distinct memories than this is a bulk
   * sweep (an audit or a dream), not task use; it is left out of premises and
   * of the delivery-gap reads. Infinity keeps every session.
   */
  sweepReadLimit: number;
}

export const DEFAULT_PROVENANCE_CONFIG: ProvenanceConfig = Object.freeze({
  windowMs: 30 * 60_000,
  premiseTools: ['Read', 'Write', 'Edit'] as TraceTool[],
  minSessions: 1,
  sweepReadLimit: 50,
}) as ProvenanceConfig;

/** Sessions whose distinct memory reads (any non-write tool) exceed `limit`. Sorted. Pure. */
export function sweepSessions(events: readonly TraceEvent[], limit: number): string[] {
  const reads = new Map<string, Set<string>>();
  for (const e of events) {
    if (e.tool === 'Write' || e.tool === 'Edit') continue;
    const s = reads.get(e.sessionId) ?? new Set<string>();
    s.add(e.memoryFile);
    reads.set(e.sessionId, s);
  }
  return [...reads].filter(([, s]) => s.size > limit).map(([id]) => id).sort();
}

/** A candidate derives-from edge: `from` was written after `to` was read. */
export interface ProvenanceCandidate {
  from: string;
  to: string;
  kind: 'derives-from';
  /** Distinct sessions with at least one supporting write. */
  sessions: number;
  /** Supporting write events across all sessions. */
  writes: number;
  /**
   * Specificity-weighted support: per supporting session, the best 1/k over
   * its supporting writes, where k is the number of premises that write had;
   * summed over sessions. One read then one write scores 1 per session.
   */
  score: number;
  /** Supporting session ids, sorted. */
  sessionIds: string[];
}

const WRITE_TOOLS: ReadonlySet<TraceTool> = new Set<TraceTool>(['Write', 'Edit']);

function cmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/**
 * Candidate derives-from edges. For each Write or Edit of memory M, every
 * other memory P with a premise-tool event strictly earlier in the same
 * session (by time, then trace order) and at most `windowMs` before the write
 * is a premise. Only ids in `memoryIds` take part; MEMORY.md never does.
 * Sessions over `sweepReadLimit` distinct memory reads are skipped.
 * Sorted by score, sessions, writes (descending), then from, to. Pure.
 */
export function recoverEdgesFromTraces(
  events: readonly TraceEvent[],
  memoryIds: Iterable<string>,
  config: Partial<ProvenanceConfig> = {},
): ProvenanceCandidate[] {
  const cfg = { ...DEFAULT_PROVENANCE_CONFIG, ...config };
  const ids = new Set(memoryIds);
  ids.delete('MEMORY.md');
  const premiseTools = new Set(cfg.premiseTools);
  const sweeps = new Set(sweepSessions(events.filter((e) => ids.has(e.memoryFile)), cfg.sweepReadLimit));
  const bySession = new Map<string, { e: TraceEvent; i: number }[]>();
  events.forEach((e, i) => {
    if (!ids.has(e.memoryFile) || sweeps.has(e.sessionId)) return;
    const list = bySession.get(e.sessionId) ?? [];
    list.push({ e, i });
    bySession.set(e.sessionId, list);
  });
  type Acc = { sessions: Map<string, number>; writes: number };
  const acc = new Map<string, Acc>();
  for (const [sessionId, list] of bySession) {
    list.sort((a, b) => a.e.t - b.e.t || a.i - b.i);
    for (let w = 0; w < list.length; w++) {
      const we = list[w].e;
      if (!WRITE_TOOLS.has(we.tool)) continue;
      const premises = new Set<string>();
      for (let r = 0; r < w; r++) {
        const re = list[r].e;
        if (!premiseTools.has(re.tool) || re.memoryFile === we.memoryFile) continue;
        if (we.t - re.t > cfg.windowMs) continue;
        premises.add(re.memoryFile);
      }
      if (premises.size === 0) continue;
      const weight = 1 / premises.size;
      for (const p of premises) {
        const key = we.memoryFile + '\u0000' + p;
        const a = acc.get(key) ?? { sessions: new Map<string, number>(), writes: 0 };
        a.writes++;
        a.sessions.set(sessionId, Math.max(a.sessions.get(sessionId) ?? 0, weight));
        acc.set(key, a);
      }
    }
  }
  const out: ProvenanceCandidate[] = [];
  for (const [key, a] of acc) {
    if (a.sessions.size < cfg.minSessions) continue;
    const [from, to] = key.split('\u0000');
    let score = 0;
    for (const v of a.sessions.values()) score += v;
    out.push({ from, to, kind: 'derives-from', sessions: a.sessions.size, writes: a.writes, score: Math.round(score * 1000) / 1000, sessionIds: [...a.sessions.keys()].sort() });
  }
  return out.sort((x, y) => y.score - x.score || y.sessions - x.sessions || y.writes - x.writes || cmp(x.from, y.from) || cmp(x.to, y.to));
}

// ─── Scoring against explicit links ──────────────────────────────────────────

export interface EdgeScore {
  /** Distinct predicted pairs after filtering. */
  predicted: number;
  /** Distinct gold pairs after filtering. */
  gold: number;
  tp: number;
  fp: number;
  fn: number;
  /** 0 when nothing was predicted. */
  precision: number;
  /** 0 when the gold set is empty. */
  recall: number;
  /** Harmonic mean; 0 when precision + recall is 0. */
  f1: number;
}

export interface ScoreOptions {
  /** Compare ordered pairs (from, to). Default false: a pair matches in either direction, since "superseded by" edges are stored reversed. */
  directed?: boolean;
  /** Keep only pairs whose both ends are in this set (e.g. visible memory ids); unresolved slugs drop out. */
  memoryIds?: Iterable<string>;
  /** Keep only pairs with an endpoint in this set (directed: the `from` end), e.g. memories with a traced write. */
  restrictTo?: Iterable<string>;
}

function pairKey(from: string, to: string, directed: boolean): string {
  return directed || from <= to ? from + '\u0000' + to : to + '\u0000' + from;
}

/**
 * Precision, recall and F1 of candidate edges against gold edges (all kinds
 * of memoryEdges count as gold). Self-pairs and MEMORY.md are ignored. Pure.
 */
export function scoreAgainstLinks(
  candidates: ReadonlyArray<{ from: string; to: string }>,
  gold: ReadonlyArray<Pick<MemoryEdge, 'from' | 'to'>>,
  opts: ScoreOptions = {},
): EdgeScore {
  const directed = opts.directed === true;
  const ids = opts.memoryIds ? new Set(opts.memoryIds) : null;
  const restrict = opts.restrictTo ? new Set(opts.restrictTo) : null;
  const keep = (e: { from: string; to: string }) => {
    if (e.from === e.to || e.from === 'MEMORY.md' || e.to === 'MEMORY.md') return false;
    if (ids && (!ids.has(e.from) || !ids.has(e.to))) return false;
    if (restrict && !(restrict.has(e.from) || (!directed && restrict.has(e.to)))) return false;
    return true;
  };
  const pred = new Set(candidates.filter(keep).map((e) => pairKey(e.from, e.to, directed)));
  const truth = new Set(gold.filter(keep).map((e) => pairKey(e.from, e.to, directed)));
  let tp = 0;
  for (const k of pred) if (truth.has(k)) tp++;
  const fp = pred.size - tp;
  const fn = truth.size - tp;
  const precision = pred.size > 0 ? tp / pred.size : 0;
  const recall = truth.size > 0 ? tp / truth.size : 0;
  const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
  return { predicted: pred.size, gold: truth.size, tp, fp, fn, precision, recall, f1 };
}

// ─── Phase ───────────────────────────────────────────────────────────────────

/** CHOSEN: suggestion findings listed one by one. */
const MAX_SUGGESTIONS = 10;
/** CHOSEN: session ids shown as evidence per suggestion. */
const MAX_EVIDENCE = 5;
/** Decision band from the lucid-provenance note: DUNE edge F1 (arXiv 2612.03740) and a precision floor. */
const DUNE_EDGE_F1 = 0.3738;
const PRECISION_FLOOR = 0.5;

export interface ProvenancePhaseInput {
  docs: readonly MemoryDoc[];
  withheldIds?: ReadonlySet<string>;
  events: readonly TraceEvent[];
  /** Gold edges; computed with memoryEdges(docs, withheldIds) when absent. */
  gold?: readonly MemoryEdge[];
  config?: Partial<ProvenanceConfig>;
  /**
   * Bulk write passes (sweeps.ts writeBursts). The headline candidates and
   * scores leave these sessions out; the candidates only they support are
   * reported apart, not dropped (a consolidation pass that writes a rule
   * beside its sources is a real derives-from edge).
   */
  bulkSessions?: ReadonlySet<string>;
}

function pct(x: number): string {
  return (x * 100).toFixed(1) + '%';
}

/** Everything the phase computes, for reports and the integrator. */
export interface ProvenanceAnalysis {
  visibleIds: string[];
  /** Headline candidates: every session but the bulk passes. */
  candidates: ProvenanceCandidate[];
  /** Candidates (from, to) that only bulk passes support, with their all-session support. */
  bulkOnly: ProvenanceCandidate[];
  /** Bulk-pass sessions that have events here. Sorted. */
  bulkSessions: string[];
  /** Against gold pairs with an endpoint written in some trace (headline). */
  traced: EdgeScore;
  /** The same score with the bulk passes' candidates included (every session). */
  tracedAll: EdgeScore;
  /** Against every gold pair between visible memories. */
  all: EdgeScore;
  writtenInTraces: string[];
  neverRead: string[];
  /** Bulk-read sessions left out (see sweepReadLimit). */
  sweeps: string[];
  sessions: number;
  reads: number;
  writes: number;
}

/** The computation behind phaseProvenance, without findings. Pure. */
export function analyzeProvenance(input: ProvenancePhaseInput): ProvenanceAnalysis {
  const withheldIds = input.withheldIds ?? new Set<string>();
  const visible = input.docs.filter((d) => d.id !== 'MEMORY.md' && !d.withheld && !withheldIds.has(d.id) && !isWithheldName(d.id) && !isWithheldName(d.name));
  const visibleIds = visible.map((d) => d.id).sort(cmp);
  const ids = new Set(visibleIds);
  const events = input.events.filter((e) => ids.has(e.memoryFile));
  const present = new Set(events.map((e) => e.sessionId));
  const bulk = new Set([...(input.bulkSessions ?? [])].filter((s) => present.has(s)));
  const everySession = recoverEdgesFromTraces(events, ids, input.config);
  // Sessions are independent in recoverEdgesFromTraces, so the headline is a subset of everySession.
  const candidates = bulk.size > 0 ? recoverEdgesFromTraces(events.filter((e) => !bulk.has(e.sessionId)), ids, input.config) : everySession;
  const headline = new Set(candidates.map((c) => c.from + '\u0000' + c.to));
  const bulkOnly = bulk.size > 0 ? everySession.filter((c) => !headline.has(c.from + '\u0000' + c.to)) : [];
  const gold = input.gold ?? memoryEdges(input.docs, withheldIds);
  const written = new Set(events.filter((e) => WRITE_TOOLS.has(e.tool)).map((e) => e.memoryFile));
  const cfg = { ...DEFAULT_PROVENANCE_CONFIG, ...(input.config ?? {}) };
  const sweeps = sweepSessions(events, cfg.sweepReadLimit);
  const sweepSet = new Set(sweeps);
  const read = new Set(events.filter((e) => !WRITE_TOOLS.has(e.tool) && !sweepSet.has(e.sessionId)).map((e) => e.memoryFile));
  return {
    visibleIds,
    candidates,
    bulkOnly,
    bulkSessions: [...bulk].sort(cmp),
    traced: scoreAgainstLinks(candidates, gold, { memoryIds: ids, restrictTo: written }),
    tracedAll: bulk.size > 0 ? scoreAgainstLinks(everySession, gold, { memoryIds: ids, restrictTo: written }) : scoreAgainstLinks(candidates, gold, { memoryIds: ids, restrictTo: written }),
    all: scoreAgainstLinks(candidates, gold, { memoryIds: ids }),
    writtenInTraces: [...written].sort(cmp),
    neverRead: visibleIds.filter((id) => !read.has(id)),
    sweeps,
    sessions: new Set(events.map((e) => e.sessionId)).size,
    reads: events.filter((e) => !WRITE_TOOLS.has(e.tool)).length,
    writes: events.filter((e) => WRITE_TOOLS.has(e.tool)).length,
  };
}

/**
 * The provenance phase. Findings: up to ten strongest candidate edges with no
 * explicit link between the pair (review), the rest summarised, and one
 * delivery-gap finding listing visible memories never read (Read or Bash) in
 * any trace (info). Nothing is written. Pure.
 */
export function phaseProvenance(input: ProvenancePhaseInput): DreamPhase {
  const a = analyzeProvenance(input);
  const withheldIds = input.withheldIds ?? new Set<string>();
  const ids = new Set(a.visibleIds);
  const gold = (input.gold ?? memoryEdges(input.docs, withheldIds)).filter((e) => ids.has(e.from) && ids.has(e.to));
  const linked = new Set(gold.map((e) => pairKey(e.from, e.to, false)));
  const findings: DreamFinding[] = [];
  const nextId = () => 'provenance-' + findings.length;

  const unlinked = a.candidates.filter((c) => !linked.has(pairKey(c.from, c.to, false)));
  for (const c of unlinked.slice(0, MAX_SUGGESTIONS)) {
    const ev = c.sessionIds.filter((s) => !isWithheldName(s)).slice(0, MAX_EVIDENCE);
    findings.push({
      id: nextId(), severity: 'review',
      title: c.from + ' may derive from ' + c.to,
      detail: c.to + ' was read or written before ' + c.from + ' was written in ' + c.sessions + ' session' + (c.sessions === 1 ? '' : 's') +
        ' (' + c.writes + ' write' + (c.writes === 1 ? '' : 's') + ', score ' + c.score + '); no [[link]] joins the pair. A read or a write shortly before another write is a weak signal of a premise, not proof.',
      memoryIds: [c.from, c.to],
      evidence: ev.map((s) => 'session ' + s),
      action: 'If ' + c.from + ' rests on ' + c.to + ', add "derived from [[' + c.to.replace(/\.md$/, '') + ']]" to its body; otherwise ignore. Nothing was written.',
    });
  }
  if (unlinked.length > MAX_SUGGESTIONS) {
    const rest = unlinked.slice(MAX_SUGGESTIONS);
    findings.push({
      id: nextId(), severity: 'info',
      title: rest.length + ' weaker candidate edges not listed',
      detail: 'Same read-before-write signal with lower support.',
      memoryIds: [...new Set(rest.flatMap((c) => [c.from, c.to]))].sort(cmp), evidence: [],
      action: 'Review when the listed suggestions are settled.',
    });
  }
  if (a.bulkOnly.length > 0) {
    findings.push({
      id: nextId(), severity: 'info',
      title: a.bulkOnly.length + ' candidate edge' + (a.bulkOnly.length === 1 ? '' : 's') + ' only bulk passes support',
      detail: a.bulkSessions.length + ' session' + (a.bulkSessions.length === 1 ? '' : 's') + ' wrote at least 10 memories within 5 minutes (a maintenance or consolidation pass; sweeps.ts). In such a pass every write has every earlier write as a premise, so these candidates are left out of the precision, recall and F1 above and reported here. Some may be real: a consolidation pass that writes a rule beside its sources is the plainest derives-from edge.',
      memoryIds: [...new Set(a.bulkOnly.flatMap((c) => [c.from, c.to]))].sort(cmp), evidence: [],
      action: 'Treat them as suggestions from a bulk pass; review them after the listed ones.',
    });
  }
  if (a.neverRead.length > 0 && input.events.length > 0) {
    findings.push({
      id: nextId(), severity: 'info',
      title: a.neverRead.length + ' memor' + (a.neverRead.length === 1 ? 'y was' : 'ies were') + ' never read in any tool trace',
      detail: 'No Read or shell command in the recorded traces opened these files' + (a.sweeps.length > 0 ? ' outside ' + a.sweeps.length + ' bulk-read session' + (a.sweeps.length === 1 ? '' : 's') + ' (audits or dreams, which read nearly everything)' : '') + '. A memory that is stored but never delivered cannot shape a session unless the always-loaded index carries it (index auto-load is not traced, and traces cover only the sessions recorded).',
      memoryIds: a.neverRead, evidence: [],
      action: 'For load-bearing ones, give the fact a cue in the index or an enforcing check (cue-anchored-memory); retire the rest when their reason has expired.',
    });
  }

  const band = a.traced.f1 >= DUNE_EDGE_F1 && a.traced.precision > PRECISION_FLOOR;
  return {
    id: 'provenance', title: 'Provenance from tool traces', stage: 'NREM',
    summary: 'Recovers candidate derives-from edges from the session tool traces (a memory written shortly after other memories were read in the same session) and scores them against the explicit [[links]]: precision ' + pct(a.traced.precision) +
      ', recall ' + pct(a.traced.recall) + ', F1 ' + pct(a.traced.f1) + ' over link pairs with a traced write' +
      (a.bulkSessions.length > 0 ? ', leaving out ' + a.bulkSessions.length + ' bulk write pass' + (a.bulkSessions.length === 1 ? '' : 'es') + ' (with them: precision ' + pct(a.tracedAll.precision) + ', F1 ' + pct(a.tracedAll.f1) + '; their ' + a.bulkOnly.length + ' own candidates are reported apart)' : '') + '. ' +
      (band ? 'That meets the band set in the provenance note (F1 at or above DUNE\'s 37.38% with precision above 0.5), so low-confidence trace edges are worth proposing.'
        : 'That is outside the band set in the provenance note (F1 at or above DUNE\'s 37.38% with precision above 0.5), so explicit recording stays the source of edges and the candidates are shown as suggestions only.') +
      ' Advisory: nothing is written to any store.',
    papers: [
      { arxiv: '2612.03740', use: "DUNE: derived memories need dependency edges. Its derived edges come from a 'therefore'-style connector rule or from proposition IDs recorded with each written-back answer (checked against the nodes visible to that answer; §4.1, App. E), a per-write read trace far narrower than this phase's 30-minute file window. Table 2's 37.38% ('All edges', mean of 31.51% and 43.24% on 50 instances, no per-type F1) is kept as the band for continuity; it does not measure trace inference, and the band cannot be met while precision is under 0.5." },
      { arxiv: '2611.02912', use: 'StateGraph: a dependent loses support only through its premise edges (that cascade lives in src/memory/derived-memory-graph.ts, not in this phase). Its 62.5% candidate recall comes from an LLM step on dialogue cases and is not comparable to the trace recall reported here.' },
    ],
    findings,
    stats: {
      'trace sessions': a.sessions,
      'memory reads': a.reads,
      'memory writes': a.writes,
      'written in traces': a.writtenInTraces.length,
      'candidate edges': a.candidates.length,
      'link pairs (traced)': a.traced.gold,
      precision: pct(a.traced.precision),
      'recall (traced)': pct(a.traced.recall),
      'F1 (traced)': pct(a.traced.f1),
      'recall (all links)': pct(a.all.recall),
      'never read': a.neverRead.length,
      'sweep sessions (skipped)': a.sweeps.length,
      'bulk-pass sessions': a.bulkSessions.length,
      'bulk-pass candidates': a.bulkOnly.length,
      'precision (all sessions)': pct(a.tracedAll.precision),
      'F1 (all sessions)': pct(a.tracedAll.f1),
    },
  };
}
