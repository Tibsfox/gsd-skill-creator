/**
 * Threshold sensitivity of the echo scan and the failure clustering (dream
 * phase 'thresholds').
 *
 * `echoThreshold` and `clusterThreshold` in DEFAULT_SESSION_CONFIG are
 * CHOSEN values. The threshold-sweep experiment (dream-wiki note
 * experiment-threshold-sweep, 2026-12-09) found no plateau around either:
 * echo pairs roughly halve with every 0.025 step, and one 0.01 step above the
 * cluster default drops about a third of the rule candidates. So the record
 * should carry the local curve, not a single number. This module re-runs only
 * the counting parts at three points per threshold (echo at t-0.05, t, t+0.05;
 * clustering at c-0.01, c, c+0.01) and reports the counts, with a review
 * finding when a one-step move changes a count by more than 30%.
 *
 * The counting uses the engine's own pieces: `tokenize` (memory/scorer) for
 * the echo Jaccard, and `runDreamPass` (memory/dream-pass) with the replay
 * phase's failure labelling, description probes and probe-gate hold-back for
 * the rule candidates. The glue that session.ts keeps private (doc text,
 * Jaccard, failure vocabulary, probe building, hold-back loop) is mirrored
 * here in small exported functions; a parity test against runDreamSession
 * guards it against drift.
 *
 * Advisory only: no writes, no IO, no clock. Withheld memories are skipped
 * before any computation and are counted, never named. Findings carry no
 * memory ids.
 *
 * @module dream/threshold-sensitivity
 */

import type { MemoryEntry } from '../types/memory.js';
import { runDreamPass, selectRegion, type DreamOutcome, type DreamProbe, type DreamRecord } from '../memory/dream-pass.js';
import { tokenize } from '../memory/scorer.js';
import type { DreamFinding, MemoryDoc } from './types.js';

// ─── Mirrored glue (keep in step with session.ts) ───────────────────────────

/** Same as session.ts FAILURE_VOCAB: the outcome heuristic on feedback memories. */
export const FAILURE_VOCAB = /\b(gotcha|footgun|flake|flaky|fail(?:s|ed|ure)?|broke|broken|bug|trip(?:s|ped)?|clobber\w*|regress\w*)\b/i;

/** Same as session.ts docText. */
export function docText(d: MemoryDoc): string {
  return d.name + '\n' + d.description + '\n' + d.body;
}

/** Same as session.ts jaccard. */
export function jaccard(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  if (a.size === 0 && b.size === 0) return 1;
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  return inter / (a.size + b.size - inter);
}

function cmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Same as session.ts buildProbes: one probe per described memory, answer = its rarest name terms. */
export function buildProbes(docs: readonly MemoryDoc[]): DreamProbe[] {
  const df = new Map<string, number>();
  const sets = docs.map((d) => tokenize(docText(d)));
  for (const s of sets) for (const t of s) df.set(t, (df.get(t) ?? 0) + 1);
  const probes: DreamProbe[] = [];
  docs.forEach((d, i) => {
    if (d.description.trim().length === 0) return;
    const own = sets[i];
    const cands = [...tokenize(d.name)].filter((t) => t.length >= 4 && own.has(t) && !/^\d+$/.test(t));
    cands.sort((a, b) => (df.get(a) ?? 0) - (df.get(b) ?? 0) || cmp(a, b));
    const answer = cands.slice(0, 2);
    if (answer.length === 0) return;
    probes.push({ id: 'probe:' + d.id, question: d.description, answer: answer.join(' ') });
  });
  return probes;
}

// ─── Counting ────────────────────────────────────────────────────────────────

/** Round to 3 decimals so 0.35 + 0.05 prints and compares as 0.4. */
export function round3(x: number): number {
  return Math.round(x * 1000) / 1000;
}

/** Echo counts at one threshold. */
export interface EchoPoint { threshold: number; pairs: number; families: number; members: number; largest: number }

/**
 * Echo pair and family counts at each threshold, as phaseEcho counts them:
 * a pair is two memories with Jaccard >= threshold over tokenize(docText);
 * families are the connected components (size > 1) of those pairs. The
 * all-pairs similarities are computed once. `docs` must already be filtered.
 */
export function echoCounts(docs: readonly MemoryDoc[], thresholds: readonly number[]): EchoPoint[] {
  const sets = docs.map((d) => tokenize(docText(d)));
  const floor = Math.min(...thresholds);
  const hits: Array<[number, number, number]> = [];
  for (let i = 0; i < docs.length; i++) {
    for (let j = i + 1; j < docs.length; j++) {
      const s = jaccard(sets[i], sets[j]);
      if (s >= floor) hits.push([i, j, s]);
    }
  }
  return thresholds.map((t) => {
    const parent = docs.map((_, i) => i);
    const find = (i: number): number => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; };
    let pairs = 0;
    for (const [i, j, s] of hits) {
      if (s < t) continue;
      pairs++;
      const a = find(i), b = find(j);
      if (a !== b) parent[Math.max(a, b)] = Math.min(a, b);
    }
    const size = new Map<number, number>();
    for (let i = 0; i < docs.length; i++) { const r = find(i); size.set(r, (size.get(r) ?? 0) + 1); }
    const fams = [...size.values()].filter((n) => n > 1);
    return {
      threshold: t, pairs, families: fams.length,
      members: fams.reduce((a, n) => a + n, 0), largest: fams.length ? Math.max(...fams) : 0,
    };
  });
}

/** What runDreamPass needs from the session input. */
export interface ReplayContext {
  dreamId: string;
  now: number;
  lastDreamTs: number;
  full?: boolean;
  sessionsSinceLast: number;
  recentOutcomes: ReadonlyArray<DreamOutcome>;
  /** session config maxRegionTokens (default 250000, as DEFAULT_SESSION_CONFIG). */
  maxRegionTokens?: number;
  /** Older memories read since the last dream; they join the region as in phaseReplay (ignored on a full run). */
  retrievedIds?: readonly string[];
}

/**
 * Where the rule candidates were counted: the replay region (as the replay
 * phase counts them), or every visible memory when the region holds no
 * failure memory or only one (an incremental run with nothing to cluster), so the
 * curve still describes the threshold instead of reporting zeros.
 */
export type ClusterScope = 'replay region' | 'whole store';

/** Rule-candidate counts at one cluster threshold. */
export interface ClusterPoint { threshold: number; ruleCandidates: number; members: number; failures: number; heldBack: number; committed: boolean; scope: ClusterScope }

/**
 * Rule-candidate counts at each cluster threshold, as phaseReplay counts
 * them: feedback memories whose text matches FAILURE_VOCAB are failures; the
 * pass runs forced with description probes; when the probe gate refuses the
 * plan, the failures whose probes were lost are held back and the pass
 * re-runs, at most three times. `docs` must already be filtered.
 *
 * Cheap path: rules come only from failure records inside the replay region,
 * so the region is chosen once with the engine's selectRegion over every
 * record, and runDreamPass then runs on the failure records of that region
 * alone (the full store pass costs about 0.8 s per call). Rule clustering,
 * the merge certificate and its probe-evidence check see exactly what the
 * engine's pass sees; the whole-plan probe gate (and so the hold-back) is
 * judged against that failure sub-bank, not the whole store, which is the
 * one approximation here.
 *
 * When the region holds fewer than two failure memories (an incremental run
 * with little new), every count would be 0 whatever the threshold, so the counts are taken
 * over the region a full run would choose (lastPassTs 0) and marked
 * scope 'whole store'.
 */
/** dream-pass DEFAULT_DREAM_CONFIG.minClusterSize: the fewest failure memories that can form a rule. */
const MIN_CLUSTER = 2;

export function clusterCounts(docs: readonly MemoryDoc[], thresholds: readonly number[], ctx: ReplayContext): ClusterPoint[] {
  const probes = buildProbes(docs);
  const tokenCache = new Map<string, Set<string>>();
  const lastPassTs = ctx.full ? 0 : ctx.lastDreamTs;
  const records: DreamRecord[] = docs.map((d) => {
    const entry: MemoryEntry = {
      id: d.id, content: docText(d), ts: d.modifiedMs,
      alpha: 1, beta: 1, gamma: d.type === 'feedback' ? 0.5 : 0.25, score: 0.5,
    };
    const failure = d.type === 'feedback' && FAILURE_VOCAB.test(d.description + ' ' + d.body);
    return { entry, outcome: failure ? 'failure' : 'neutral', domain: d.type, context: d.type };
  });
  const maxRegionTokens = ctx.maxRegionTokens ?? 250_000;
  const retrievedIds = ctx.full ? [] : (ctx.retrievedIds ?? []);
  const failuresOf = (pass: number) => selectRegion(records, { lastPassTs: pass, maxRegionTokens, retrievedIds }).region.filter((r) => r.outcome === 'failure');
  let regionFailures = failuresOf(lastPassTs);
  let scope: ClusterScope = 'replay region';
  // A rule needs two failure memories (dream-pass minClusterSize 2): with fewer, every count is 0 whatever the threshold.
  if (regionFailures.length < MIN_CLUSTER && lastPassTs !== 0) {
    regionFailures = failuresOf(0);
    scope = 'whole store';
  } else if (lastPassTs === 0) {
    scope = 'whole store';
  }
  return thresholds.map((t) => {
    const bank: DreamRecord[] = regionFailures.map((r) => ({ ...r, entry: { ...r.entry } }));
    const pass = () => runDreamPass(bank, {
      passId: ctx.dreamId, now: ctx.now, lastPassTs: Number.NEGATIVE_INFINITY,
      sessionsSinceLast: ctx.sessionsSinceLast, recentOutcomes: ctx.recentOutcomes,
      probes, force: true, tokenCache,
    }, { maxRegionTokens: Number.MAX_SAFE_INTEGER, clusterThreshold: t });
    let res = pass();
    let heldBack = 0;
    for (let attempt = 0; attempt < 3 && res.fired && !res.committed; attempt++) {
      const lost = new Set(res.probeReport.lostIds.map((p) => p.replace(/^probe:/, '')));
      let changed = false;
      for (const r of bank) {
        if (r.outcome === 'failure' && lost.has(r.entry.id)) { r.outcome = 'neutral'; heldBack++; changed = true; }
      }
      if (!changed) break;
      res = pass();
    }
    return {
      threshold: t,
      ruleCandidates: res.rules.length,
      members: res.rules.reduce((a, r) => a + r.sourceIds.length, 0),
      failures: bank.filter((r) => r.outcome === 'failure').length,
      heldBack,
      committed: res.committed,
      scope,
    };
  });
}

// ─── Cliff rule ──────────────────────────────────────────────────────────────

/** CHOSEN (task rule): a one-step move that changes a count by more than 30% is a cliff. */
export const CLIFF_FRACTION_TENTHS = 3;

/**
 * True when moving from `base` to `other` changes the count by more than
 * 30% of `base`, in integers (|delta| * 10 > 3 * base) so 10 to 13 is not a
 * cliff and 10 to 14 is. From a base of 0, any non-zero count is a cliff.
 */
export function isCliff(base: number, other: number): boolean {
  const delta = Math.abs(other - base);
  if (base === 0) return delta > 0;
  return delta * 10 > CLIFF_FRACTION_TENTHS * base;
}

function pct(base: number, other: number): string {
  if (base === 0) return other === 0 ? '0%' : 'from 0';
  const p = Math.round(((other - base) / base) * 100);
  return (p > 0 ? '+' : '') + p + '%';
}

// ─── Phase ───────────────────────────────────────────────────────────────────

export interface ThresholdSensitivityInput {
  /** Full or pre-filtered memory docs; withheld ones and MEMORY.md are skipped here. */
  docs: readonly MemoryDoc[];
  /** The store's withheld set (withheldIdsOf). */
  withheldIds: ReadonlySet<string>;
  /** Session cfg.echoThreshold (default 0.35). */
  echoThreshold?: number;
  /** Session cfg.clusterThreshold (default 0.12). */
  clusterThreshold?: number;
  /** Step either side of the echo default (default 0.05). */
  echoStep?: number;
  /** Step either side of the cluster default (default 0.01). */
  clusterStep?: number;
  /** Replay context, as runDreamSession passes to phaseReplay. */
  replay: ReplayContext;
}

export interface ThresholdSensitivityResult {
  stats: Record<string, number | string>;
  findings: DreamFinding[];
  echo: EchoPoint[];
  cluster: ClusterPoint[];
}

interface Step { label: 'down' | 'up'; from: number; to: number; metric: string; base: number; other: number }

/**
 * How fragile the echo and cluster thresholds are on this store. Pure:
 * every input is an argument, nothing is read or written. Returns one info
 * finding per threshold with the counts at the three points, and one review
 * finding per threshold whose one-step move changes a count by more than 30%.
 */
export function thresholdSensitivity(input: ThresholdSensitivityInput): ThresholdSensitivityResult {
  const e = round3(input.echoThreshold ?? 0.35);
  const c = round3(input.clusterThreshold ?? 0.12);
  const es = input.echoStep ?? 0.05;
  const cs = input.clusterStep ?? 0.01;
  const echoTs = [round3(e - es), e, round3(e + es)];
  const clusterTs = [round3(c - cs), c, round3(c + cs)];

  // Withheld ids are compared by base name: an index line may say sub/x.md for the doc x.md.
  const base = (id: string) => id.split('/').pop() ?? id;
  const hidden = new Set([...input.withheldIds].map(base));
  const isHidden = (d: MemoryDoc) => d.withheld || hidden.has(base(d.id));
  const withheld = new Set<string>();
  for (const d of input.docs) if (isHidden(d) && d.id !== 'MEMORY.md') withheld.add(base(d.id));
  for (const id of hidden) if (id !== 'MEMORY.md') withheld.add(id);
  const docs = input.docs
    .filter((d) => d.id !== 'MEMORY.md' && !isHidden(d))
    .slice()
    .sort((a, b) => cmp(a.id, b.id));

  const echo = echoCounts(docs, echoTs);
  const cluster = clusterCounts(docs, clusterTs, input.replay);

  const findings: DreamFinding[] = [];
  const nextId = () => 'sensitivity-' + findings.length;
  const steps = <P extends { threshold: number }>(pts: P[], metrics: Array<[string, (p: P) => number]>): Step[] => {
    const out: Step[] = [];
    const [lo, mid, hi] = pts;
    for (const [metric, get] of metrics) {
      for (const [label, p] of [['down', lo], ['up', hi]] as const) {
        if (isCliff(get(mid), get(p))) out.push({ label, from: mid.threshold, to: p.threshold, metric, base: get(mid), other: get(p) });
      }
    }
    return out;
  };
  const curve = <P extends { threshold: number }>(pts: P[], fmt: (p: P) => string) =>
    pts.map((p) => p.threshold + ': ' + fmt(p)).join('; ');

  const echoFmt = (p: EchoPoint) => p.pairs + ' pairs, ' + p.families + ' families (' + p.members + ' memories, largest ' + p.largest + ')';
  const clusterFmt = (p: ClusterPoint) => p.ruleCandidates + ' rule candidates (' + p.members + ' members) from ' + p.failures + ' failure memories';

  const scope: ClusterScope = cluster[0]?.scope ?? 'whole store';
  const clusterWhere = scope === 'whole store'
    ? (input.replay.full || input.replay.lastDreamTs === 0
      ? ' Counted on every visible failure memory (a full run), with the probe gate judged on that failure sub-bank rather than the whole store, so the hold-back can differ slightly from the replay phase\'s.'
      : ' The replay region of this run holds fewer than two failure memories, so no rule can form there whatever the threshold; the counts are taken over every visible failure memory instead, as a full run would cluster them.')
    : ' Counted on the replay region\'s failure memories, with the probe gate judged on that failure sub-bank rather than the whole store, so the hold-back can differ slightly from the replay phase\'s.';
  const report = (
    name: 'echoThreshold' | 'clusterThreshold', def: number, step: number, text: string, cliffs: Step[], why: string,
  ) => {
    const where = name === 'clusterThreshold' && scope === 'replay region' ? ' on this run\'s replay region: ' : ' on this store: ';
    findings.push({
      id: nextId(), severity: 'info',
      title: name + ' ' + def + where + text.split('; ')[1].replace(/^[^:]+: /, ''),
      detail: 'Counts one step (' + step + ') either side of the default. ' + text + '.' + (name === 'clusterThreshold' ? clusterWhere : ''),
      memoryIds: [], evidence: [],
      action: 'Read with the threshold-sweep note: a CHOSEN default should sit on a plateau, not at an edge.',
    });
    if (cliffs.length > 0) {
      const named = cliffs.map((s) => s.metric + ' ' + s.base + ' -> ' + s.other + ' (' + pct(s.base, s.other) + ') moving ' + s.label + ' to ' + s.to);
      findings.push({
        id: nextId(), severity: 'review',
        title: name + ' default ' + def + ' sits on a cliff: ' + [...new Set(cliffs.map((s) => s.label + ' to ' + s.to))].join(', '),
        detail: 'A one-step move changes a count by more than 30%: ' + named.join('; ') + '. ' + why,
        memoryIds: [], evidence: [],
        action: 'Do not tune ' + name + ' on this alone: label the affected memories, then choose the cut by precision, or report counts at two thresholds and cite this curve in the deviation note.',
      });
    }
  };
  const echoCliffs = steps(echo, [['pairs', (p) => p.pairs], ['families', (p) => p.families]]);
  const clusterCliffs = steps(cluster, [['rule candidates', (p) => p.ruleCandidates]]);
  report('echoThreshold', e, es, curve(echo, echoFmt), echoCliffs,
    'Small drift in the tokenizer or the store moves the echo families the record reports.');
  report('clusterThreshold', c, cs, curve(cluster, clusterFmt), clusterCliffs,
    'Small drift in the tokenizer or the store silently changes how many pending rules the replay proposes.');

  const stats: Record<string, number | string> = {
    analysed: docs.length,
    'withheld (not analysed)': withheld.size,
  };
  for (const p of echo) { stats['echo pairs @' + p.threshold] = p.pairs; stats['echo families @' + p.threshold] = p.families; }
  for (const p of cluster) stats['rule candidates @' + p.threshold] = p.ruleCandidates;
  stats['cluster scope'] = scope;
  stats['echo cliffs'] = echoCliffs.length;
  stats['cluster cliffs'] = clusterCliffs.length;
  return { stats, findings, echo, cluster };
}
