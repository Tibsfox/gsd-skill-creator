/**
 * Dream pass: an offline, deterministic consolidation pass over
 * outcome-annotated memory records.
 *
 * Runs between sessions and needs no LLM. Like the reflection pass it is
 * keyword/token based, reusing tokenize and keywordRelevance from the scorer.
 * An optional synchronous summarizer and an optional judge can be injected.
 *
 * Pipeline (see runDreamPass):
 *   1. Cadence gate: every S sessions (S = 10) plus a bounded failure-spike
 *      trigger (arXiv 2610.25561, 2605.20616).
 *   2. Region selection: entries written since the last pass union older
 *      entries retrieved since then, capped by a token budget (2605.20616).
 *   3. Prediction-error residue: predicted tokens are redundant; routine
 *      records are drop candidates, surprising ones are kept (2508.03341).
 *   4. Failure distillation: greedy Jaccard clusters of failures collapse into
 *      one rule each, store size n - |cluster| + 1, with stepwise decaying
 *      strength and instance/category/universal levels (2610.25561), and an
 *      instability gate on promotion (2609.33013 G1; our own signal).
 *   5. Cross-domain recombination proposals with multiplicative confidence;
 *      never converted into relations (2607.16256).
 *   6. Certified merges: judge fraction, unanimity, coverage and length gates
 *      (2611.07631) plus a local probe check (2603.18718) and a fact-presence
 *      check (fact-tokens.ts): every member's numbers, versions, dates, paths,
 *      shas, identifiers, negations and store-unique tokens must still be in
 *      the candidate. A rule takes its oldest member's timestamp, so probe
 *      ranking does not depend on when the pass ran.
 *   7. Commit gate: every probe answerable before stays answerable after,
 *      otherwise nothing is committed (2603.18718, 2611.07631).
 *   8. Outputs: new bank, derives-from provenance, a ledger record per change
 *      and an exact undo record (2605.20616, 2609.33013 G2/G3).
 *
 * Pure and deterministic: no IO, no clock reads, no randomness. The pass
 * time and pass id are parameters. Inputs are never mutated.
 *
 * @module memory/dream-pass
 * @see arXiv 2610.25561, 2605.20616, 2508.03341, 2611.07631, 2603.18718,
 *      2607.16256, 2609.33013
 */

import type { MemoryEntry } from '../types/memory.js';
import type { MemoryRelation } from './types.js';
import { tokenize, keywordRelevance, importanceScore } from './scorer.js';
import { checkFactPresence, factTail, isFactFragment } from './fact-tokens.js';

// ─── Types ───────────────────────────────────────────────────────────────────

/** Outcome annotation of a memory record. */
export type DreamOutcome = 'success' | 'failure' | 'neutral';

/** A MemoryEntry wrapped with its outcome and optional labels. */
export interface DreamRecord {
  entry: MemoryEntry;
  outcome: DreamOutcome;
  domain?: string;
  context?: string;
  /** Caller-supplied expectation text for prediction-error residue. */
  expected?: string;
  /** Confidence in [0,1]; absent means 1. */
  confidence?: number;
  kind?: 'raw' | 'rule';
  sourceIds?: string[];
}

/** A caller-supplied probe question used to guard answerability. */
export interface DreamProbe {
  id: string;
  question: string;
  answer: string;
  /** Unanswerable probes are a NOOP (2603.18718). */
  unanswerable?: boolean;
}

/** Rule abstraction level (2610.25561). */
export type RuleLevel = 'instance' | 'category' | 'universal';

/** A distilled rule's metadata. */
export interface DreamRule {
  id: string;
  text: string;
  sourceIds: string[];
  contexts: string[];
  level: RuleLevel;
  p0: number;
  t0: number;
  instability: number;
}

/** A cross-domain link proposal. Never a MemoryRelation (2607.16256). */
export interface DreamLinkProposal {
  kind: 'proposal';
  status: 'proposed';
  subjectId: string;
  objectId: string;
  domains: [string, string];
  sharedTokens: string[];
  domainDistance: number;
  confidence: number;
}

/** G3-style governance ledger record (2609.33013). */
export interface DreamLedgerRecord {
  entryId: string | null;
  sourceIds: string[];
  rationale: 'failure-cluster' | 'routine-drop';
  instabilityScore: number | null;
  reversible: true;
  rollbackStatus: 'active';
}

/** Everything needed to restore the pre-pass bank exactly. */
export interface DreamUndoRecord {
  passId: string;
  now: number;
  originalOrder: string[];
  removed: DreamRecord[];
  addedIds: string[];
  relationIds: string[];
}

/** One probe's answerability before and after. */
export interface ProbeResult {
  id: string;
  before: boolean;
  after: boolean;
  lost: boolean;
}

/** Probe report; distortion is the 2611.07631 epsilon-hat. */
export interface ProbeReport {
  results: ProbeResult[];
  lostIds: string[];
  distortion: number;
}

/** Reasons a merge can be refused. */
export type MergeRefusalReason =
  | 'judge'
  | 'unanimity'
  | 'coverage'
  | 'length'
  | 'probe-evidence'
  | 'fact-presence'
  | 'summarizer';

/**
 * What the fact-presence check did in one pass. Counts only: no token or
 * surface form is reported, so the report is safe to store beside ids.
 */
export interface FactGateReport {
  /** Merges whose candidate was checked. */
  checked: number;
  /** Merges refused because a member fact was absent from the candidate, or the candidate states a value no member holds. */
  refused: number;
  /** Missing facts by kind ('unique' = store-unique tokens, 'unsupported' = values no member holds), over refused merges. */
  missingByKind: Record<string, number>;
  /** Routine-drop candidates kept because a fact of theirs is not in their neighbours. */
  routineKept: number;
}

/** Result of runDreamPass. */
export interface DreamPassResult {
  fired: boolean;
  committed: boolean;
  bank: DreamRecord[];
  regionIds: string[];
  deferredIds: string[];
  mergedIds: string[];
  droppedRoutineIds: string[];
  keptIds: string[];
  replacements: DreamRecord[];
  rules: DreamRule[];
  relations: MemoryRelation[];
  proposals: DreamLinkProposal[];
  refusedMerges: { sourceIds: string[]; reasons: string[] }[];
  probeReport: ProbeReport;
  /** Fact-presence check counts (all zero when factCheck is off). */
  factReport: FactGateReport;
  ledger: DreamLedgerRecord[];
  undo: DreamUndoRecord | null;
}

/** Configuration for the dream pass. Every field is optional per call. */
export interface DreamConfig {
  cadenceSessions: number;
  failureSpikeRate: number;
  spikeWindow: number;
  minSessionsForSpike: number;
  maxRegionTokens: number;
  decayDelta: number;
  decayWindowMs: number;
  retireThreshold: number;
  initialStrength: number;
  promoteCategoryContexts: number;
  promoteUniversalContexts: number;
  maxInstability: number;
  clusterThreshold: number;
  minClusterSize: number;
  evokeTau: number;
  evokeK: number;
  minResidue: number;
  tauC: number;
  tauR: number;
  eta: number;
  highCreditImportance: number;
  coverageMode: 'multiset' | 'distinct';
  probeTopK: number;
  minDomainDistance: number;
  maxProposals: number;
  /**
   * Refuse a merge whose candidate lacks a member fact, and keep a routine
   * record whose facts its neighbours do not hold. Default true.
   */
  factCheck: boolean;
  /**
   * Timestamp of a rule entry. 'oldest-member' (default) keeps the rule where
   * its sources ranked, so a lossless plan loses no probe whatever the pass
   * time (measured 2026-12-10: 0 lost probes at both clocks, against 2 and 0
   * with 'now'). 'now' is the earlier behaviour.
   */
  ruleTimestamp: 'oldest-member' | 'now';
  /** Synchronous summarizer; an async caller pre-computes the text. */
  summarize?: (members: MemoryEntry[]) => string;
  /** Judge returning one raw verdict text per framing. */
  judge?: (sources: MemoryEntry[], candidate: string) => string[];
}

/**
 * Defaults. Paper-sourced: cadenceSessions (2610.25561 S=10), category and
 * universal context counts 3/5 (2610.25561), tauC 0.6, tauR 0.45, eta 0.9,
 * highCreditImportance 0.3 (2611.07631), probeTopK 30 (2603.18718),
 * evokeTau 0.70 / evokeK 10 (2508.03341, adapted from cosine to Jaccard).
 * Everything else is a chosen value.
 */
export const DEFAULT_DREAM_CONFIG: Readonly<Required<Omit<DreamConfig, 'summarize' | 'judge'>>> =
  Object.freeze({
    cadenceSessions: 10,
    failureSpikeRate: 0.5,
    spikeWindow: 10,
    minSessionsForSpike: 3,
    maxRegionTokens: 4000,
    decayDelta: 0.5,
    decayWindowMs: 604_800_000,
    retireThreshold: 0.1,
    initialStrength: 1,
    promoteCategoryContexts: 3,
    promoteUniversalContexts: 5,
    maxInstability: 0.5,
    clusterThreshold: 0.1,
    minClusterSize: 2,
    evokeTau: 0.7,
    evokeK: 10,
    minResidue: 0.5,
    tauC: 0.6,
    tauR: 0.45,
    eta: 0.9,
    highCreditImportance: 0.3,
    coverageMode: 'distinct' as const,
    probeTopK: 30,
    minDomainDistance: 0.5,
    maxProposals: 10,
    factCheck: true,
    ruleTimestamp: 'oldest-member' as const,
  });

type ResolvedConfig = Required<Omit<DreamConfig, 'summarize' | 'judge'>> &
  Pick<DreamConfig, 'summarize' | 'judge'>;

function resolve(config?: Partial<DreamConfig>): ResolvedConfig {
  const out: Record<string, unknown> = { ...DEFAULT_DREAM_CONFIG };
  if (config) {
    for (const [k, v] of Object.entries(config)) {
      if (v !== undefined) out[k] = v;
    }
  }
  return out as ResolvedConfig;
}

// ─── Token helpers ───────────────────────────────────────────────────────────

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
  'of', 'is', 'it', 'this', 'that', 'with', 'as', 'by', 'from', 'are',
  'was', 'be', 'has', 'had', 'have', 'not', 'no', 'do', 'does', 'did',
]);

/**
 * Tokenize like scorer.tokenize but keep duplicates and order.
 * new Set(tokenList(t)) equals tokenize(t) for every t.
 */
export function tokenList(text: string): string[] {
  const words = text.toLowerCase().replace(/[^\w\s-]/g, ' ').split(/\s+/);
  const out: string[] = [];
  for (const w of words) {
    if (w.length > 1 && !STOP_WORDS.has(w)) out.push(w);
  }
  return out;
}

/** Jaccard similarity of two token sets (copied from reflection.ts). */
function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 && b.size === 0) return 1;
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

/** Whitespace word count, the token-cost unit used for budgets and lengths. */
function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter((w) => w.length > 0).length;
}

function byTsThenId(a: MemoryEntry, b: MemoryEntry): number {
  if (a.ts !== b.ts) return a.ts - b.ts;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

function cmpStr(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

// ─── Cadence gate ────────────────────────────────────────────────────────────

/**
 * Decide whether a dream pass should fire: every cadenceSessions sessions
 * (2610.25561 S=10, 2605.20616 every k sessions), or on a failure spike over
 * the last spikeWindow outcomes guarded by minSessionsForSpike.
 */
export function shouldDream(
  state: { sessionsSinceLast: number; recentOutcomes: readonly DreamOutcome[] },
  config?: Partial<DreamConfig>,
): { fire: boolean; reason: 'cadence' | 'failure-spike' | 'none' } {
  const cfg = resolve(config);
  if (state.sessionsSinceLast >= cfg.cadenceSessions) {
    return { fire: true, reason: 'cadence' };
  }
  const outcomes = state.recentOutcomes;
  if (
    state.sessionsSinceLast >= cfg.minSessionsForSpike &&
    outcomes.length >= cfg.minSessionsForSpike
  ) {
    const considered = outcomes.slice(Math.max(0, outcomes.length - cfg.spikeWindow));
    if (considered.length > 0) {
      const failures = considered.filter((o) => o === 'failure').length;
      if (failures / considered.length >= cfg.failureSpikeRate) {
        return { fire: true, reason: 'failure-spike' };
      }
    }
  }
  return { fire: false, reason: 'none' };
}

// ─── Region selection ────────────────────────────────────────────────────────

/**
 * Working region R = new writes (ts > lastPassTs) union retrieved older
 * entries (2605.20616), sorted by ts then id, cut to the longest prefix whose
 * whitespace-word cost fits maxRegionTokens. The rest are deferred.
 */
export function selectRegion(
  bank: readonly DreamRecord[],
  opts: { lastPassTs: number; retrievedIds?: readonly string[]; maxRegionTokens?: number },
): { region: DreamRecord[]; deferredIds: string[] } {
  const retrieved = new Set(opts.retrievedIds ?? []);
  const cap = opts.maxRegionTokens ?? DEFAULT_DREAM_CONFIG.maxRegionTokens;
  const seen = new Set<string>();
  const candidates: DreamRecord[] = [];
  for (const r of bank) {
    if (seen.has(r.entry.id)) continue;
    if (r.entry.ts > opts.lastPassTs || retrieved.has(r.entry.id)) {
      seen.add(r.entry.id);
      candidates.push(r);
    }
  }
  candidates.sort((a, b) => byTsThenId(a.entry, b.entry));
  const region: DreamRecord[] = [];
  const deferredIds: string[] = [];
  let used = 0;
  let open = true;
  for (const r of candidates) {
    const cost = wordCount(r.entry.content);
    if (open && used + cost <= cap) {
      used += cost;
      region.push(r);
    } else {
      open = false;
      deferredIds.push(r.entry.id);
    }
  }
  return { region, deferredIds };
}

// ─── Prediction residue ──────────────────────────────────────────────────────

/**
 * Prediction-error residue (2508.03341: what is predictable is redundant).
 * novelTokens are content tokens, in first-appearance order, absent from the
 * expectation; residue = |novel| / |tokens(content)|, 0 for empty content.
 */
export function predictionResidue(
  content: string,
  expected: string,
): { residue: number; novelTokens: string[] } {
  const contentSet = tokenize(content);
  if (contentSet.size === 0) return { residue: 0, novelTokens: [] };
  const exp = tokenize(expected);
  const novel: string[] = [];
  const seen = new Set<string>();
  for (const t of tokenList(content)) {
    if (seen.has(t)) continue;
    seen.add(t);
    if (!exp.has(t)) novel.push(t);
  }
  return { residue: novel.length / contentSet.size, novelTokens: novel };
}

// ─── Rule strength, level, reinforcement ─────────────────────────────────────

/**
 * Stepwise decay P0 * delta^floor((t - t0) / W); retired below the threshold
 * (2610.25561).
 */
export function ruleStrength(
  rule: Pick<DreamRule, 'p0' | 't0'>,
  now: number,
  opts?: { delta?: number; windowMs?: number; retireThreshold?: number },
): { strength: number; retired: boolean } {
  const delta = opts?.delta ?? DEFAULT_DREAM_CONFIG.decayDelta;
  const windowMs = opts?.windowMs ?? DEFAULT_DREAM_CONFIG.decayWindowMs;
  const threshold = opts?.retireThreshold ?? DEFAULT_DREAM_CONFIG.retireThreshold;
  const steps = Math.floor(Math.max(0, now - rule.t0) / windowMs);
  const strength = rule.p0 * delta ** steps;
  return { strength, retired: strength < threshold };
}

/**
 * Level from distinct contexts: universal at 5, category at 3, else instance
 * (2610.25561). Promotion is refused when instability exceeds maxInstability
 * (2609.33013 G1).
 */
export function ruleLevel(
  distinctContexts: number,
  instability?: number,
  opts?: { maxInstability?: number; promoteCategoryContexts?: number; promoteUniversalContexts?: number },
): RuleLevel {
  const maxInst = opts?.maxInstability ?? DEFAULT_DREAM_CONFIG.maxInstability;
  const cat = opts?.promoteCategoryContexts ?? DEFAULT_DREAM_CONFIG.promoteCategoryContexts;
  const uni = opts?.promoteUniversalContexts ?? DEFAULT_DREAM_CONFIG.promoteUniversalContexts;
  if (instability !== undefined && instability > maxInst) return 'instance';
  if (distinctContexts >= uni) return 'universal';
  if (distinctContexts >= cat) return 'category';
  return 'instance';
}

/**
 * Reinforce a rule in a context: returns a new rule with the context added,
 * t0 = now and p0 reset to initialStrength (2610.25561 renew; reset chosen).
 */
export function reinforceRule(
  rule: DreamRule,
  context: string,
  now: number,
  config?: Partial<DreamConfig>,
): DreamRule {
  const cfg = resolve(config);
  const contexts = [...rule.contexts];
  if (!contexts.includes(context)) contexts.push(context);
  return {
    ...rule,
    sourceIds: [...rule.sourceIds],
    contexts,
    t0: now,
    p0: cfg.initialStrength,
    level: ruleLevel(contexts.length, rule.instability, cfg),
  };
}

// ─── Confidence and coverage ─────────────────────────────────────────────────

/**
 * Multiplicative confidence (2607.16256: 0.9 x 0.8 = 0.72). Inputs clamped
 * to [0,1], NaN as 0; empty input gives 1.
 */
export function propagateConfidence(confidences: readonly number[]): number {
  let p = 1;
  for (const c of confidences) {
    const v = Number.isNaN(c) ? 0 : Math.max(0, Math.min(1, c));
    p *= v;
  }
  return p;
}

/**
 * Merge coverage. 'multiset' is the 2611.07631 kappa
 * sum_x min(f_C(x), f_z(x)) / sum_x f_C(x); 'distinct' is
 * |tokens(C) n tokens(z)| / |tokens(C)| (our deviation). 1 when sources are
 * token-free.
 */
export function mergeCoverage(
  sources: readonly string[],
  candidate: string,
  mode: 'multiset' | 'distinct' = 'multiset',
): number {
  if (mode === 'distinct') {
    const src = new Set<string>();
    for (const s of sources) for (const t of tokenize(s)) src.add(t);
    if (src.size === 0) return 1;
    const cand = tokenize(candidate);
    let hit = 0;
    for (const t of src) if (cand.has(t)) hit++;
    return hit / src.size;
  }
  const fC = new Map<string, number>();
  for (const s of sources) for (const t of tokenList(s)) fC.set(t, (fC.get(t) ?? 0) + 1);
  let total = 0;
  for (const v of fC.values()) total += v;
  if (total === 0) return 1;
  const fz = new Map<string, number>();
  for (const t of tokenList(candidate)) fz.set(t, (fz.get(t) ?? 0) + 1);
  let num = 0;
  for (const [t, v] of fC) num += Math.min(v, fz.get(t) ?? 0);
  return num / total;
}

/**
 * Certified-merge decision (2611.07631): judge c >= tauC, unanimity when a
 * source is high-credit, coverage kappa >= tauR, length <= eta * sum source
 * lengths. Without c the judge gates are skipped.
 */
export function certificateDecision(
  input: {
    c?: number;
    kappa: number;
    candidateLength: number;
    sourceLengths: readonly number[];
    maxSourceImportance: number;
  },
  config?: Partial<DreamConfig>,
): { apply: boolean; reasons: Array<'judge' | 'unanimity' | 'coverage' | 'length'> } {
  const cfg = resolve(config);
  const reasons: Array<'judge' | 'unanimity' | 'coverage' | 'length'> = [];
  if (input.c !== undefined) {
    if (!(input.c >= cfg.tauC)) reasons.push('judge');
    if (input.maxSourceImportance >= cfg.highCreditImportance && input.c !== 1) {
      reasons.push('unanimity');
    }
  }
  if (!(input.kappa >= cfg.tauR)) reasons.push('coverage');
  const total = input.sourceLengths.reduce((s, n) => s + n, 0);
  if (!(input.candidateLength <= cfg.eta * total)) reasons.push('length');
  return { apply: reasons.length === 0, reasons };
}

/**
 * Fail-closed judge verdict parser (2611.07631): true only when the first
 * alphabetic token of the first non-empty line equals positive.
 */
export function parseJudgeVerdict(raw: unknown, positive = 'LOSSLESS'): boolean {
  if (typeof raw !== 'string') return false;
  const line = raw.split(/\r?\n/).find((l) => l.trim().length > 0);
  if (line === undefined) return false;
  const m = /[A-Za-z]+/.exec(line);
  if (!m) return false;
  return m[0].toUpperCase() === positive.toUpperCase();
}

// ─── Recombination proposals ─────────────────────────────────────────────────

/**
 * Cross-domain recombination proposals (2607.16256). Same-domain pairs are
 * never proposed; confidence is the product of source confidences. Proposals
 * are never MemoryRelation facts.
 */
export function proposeRecombinations(
  records: readonly DreamRecord[],
  opts?: { minDomainDistance?: number; maxProposals?: number },
): DreamLinkProposal[] {
  const minDist = opts?.minDomainDistance ?? DEFAULT_DREAM_CONFIG.minDomainDistance;
  const maxP = opts?.maxProposals ?? DEFAULT_DREAM_CONFIG.maxProposals;
  const items = records
    .filter((r) => typeof r.domain === 'string')
    .map((r) => ({ r, tokens: tokenize(r.entry.content) }));
  const centroids = new Map<string, Set<string>>();
  for (const { r, tokens } of items) {
    const d = r.domain as string;
    let c = centroids.get(d);
    if (!c) { c = new Set(); centroids.set(d, c); }
    for (const t of tokens) c.add(t);
  }
  const distCache = new Map<string, number>();
  const distance = (a: string, b: string): number => {
    const key = a < b ? a + '\u0000' + b : b + '\u0000' + a;
    let v = distCache.get(key);
    if (v === undefined) {
      v = 1 - jaccard(centroids.get(a) as Set<string>, centroids.get(b) as Set<string>);
      distCache.set(key, v);
    }
    return v;
  };
  const out: DreamLinkProposal[] = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const x = items[i];
      const y = items[j];
      const dx = x.r.domain as string;
      const dy = y.r.domain as string;
      if (dx === dy) continue;
      const shared = [...x.tokens].filter((t) => y.tokens.has(t)).sort(cmpStr);
      if (shared.length === 0) continue;
      const dist = distance(dx, dy);
      if (!(dist >= minDist)) continue;
      const [s, o] = cmpStr(x.r.entry.id, y.r.entry.id) <= 0 ? [x, y] : [y, x];
      out.push({
        kind: 'proposal',
        status: 'proposed',
        subjectId: s.r.entry.id,
        objectId: o.r.entry.id,
        domains: [s.r.domain as string, o.r.domain as string],
        sharedTokens: shared,
        domainDistance: dist,
        confidence: propagateConfidence([x.r.confidence ?? 1, y.r.confidence ?? 1]),
      });
    }
  }
  out.sort(
    (a, b) =>
      b.domainDistance - a.domainDistance ||
      b.sharedTokens.length - a.sharedTokens.length ||
      b.confidence - a.confidence ||
      cmpStr(a.subjectId, b.subjectId) ||
      cmpStr(a.objectId, b.objectId),
  );
  return out.slice(0, Math.max(0, maxP));
}

// ─── Probe checks ────────────────────────────────────────────────────────────

/** Per-pass cache of tokenize(content). Cached sets are read-only. */
export type TokenCache = Map<string, Set<string>>;

function cachedTokens(cache: TokenCache | undefined, text: string): Set<string> {
  if (!cache) return tokenize(text);
  let t = cache.get(text);
  if (t === undefined) { t = tokenize(text); cache.set(text, t); }
  return t;
}

function answerable(probe: DreamProbe, entries: readonly MemoryEntry[], topK: number, cache?: TokenCache): boolean {
  const ans = tokenize(probe.answer);
  if (ans.size === 0) return false;
  const q = tokenize(probe.question);
  const scored: { e: MemoryEntry; rel: number; tokens: Set<string> }[] = [];
  for (const e of entries) {
    const tokens = cachedTokens(cache, e.content);
    const rel = keywordRelevance(q, tokens);
    if (rel > 0) scored.push({ e, rel, tokens });
  }
  scored.sort((a, b) => b.rel - a.rel || byTsThenId(a.e, b.e));
  for (const s of scored.slice(0, Math.max(0, topK))) {
    let all = true;
    for (const t of ans) if (!s.tokens.has(t)) { all = false; break; }
    if (all) return true;
  }
  return false;
}

/**
 * Probe answerability before and after (2603.18718 top-30 verification,
 * unanswerable probes NOOP). distortion is the 2611.07631 epsilon-hat:
 * lost / answerable-class probes.
 */
export function checkProbes(
  probes: readonly DreamProbe[],
  before: readonly MemoryEntry[],
  after: readonly MemoryEntry[],
  topK: number = DEFAULT_DREAM_CONFIG.probeTopK,
  cache: TokenCache = new Map(),
): ProbeReport {
  const results: ProbeResult[] = [];
  for (const p of probes) {
    if (p.unanswerable) continue;
    const b = answerable(p, before, topK, cache);
    const a = answerable(p, after, topK, cache);
    results.push({ id: p.id, before: b, after: a, lost: b && !a });
  }
  const lostIds = results.filter((r) => r.lost).map((r) => r.id);
  return {
    results,
    lostIds,
    distortion: results.length === 0 ? 0 : lostIds.length / results.length,
  };
}

// ─── Clustering ──────────────────────────────────────────────────────────────

/** Greedy centroid clustering, copied from reflection.ts. */
function clusterRecords(records: readonly DreamRecord[], threshold: number): DreamRecord[][] {
  const centroids: Set<string>[] = [];
  const clusters: DreamRecord[][] = [];
  for (const r of records) {
    const tokens = tokenize(r.entry.content);
    let bestIdx = -1;
    let bestSim = -1;
    for (let i = 0; i < centroids.length; i++) {
      const sim = jaccard(tokens, centroids[i]);
      if (sim > bestSim) { bestSim = sim; bestIdx = i; }
    }
    if (bestIdx >= 0 && bestSim >= threshold) {
      clusters[bestIdx].push(r);
      for (const t of tokens) centroids[bestIdx].add(t);
    } else {
      centroids.push(new Set(tokens));
      clusters.push([r]);
    }
  }
  return clusters;
}

function copyRecord(r: DreamRecord): DreamRecord {
  return structuredClone(r) as DreamRecord;
}

// ─── The pass ────────────────────────────────────────────────────────────────

/**
 * Run one dream pass. Returns B* = (B \ R) union S (2605.20616), with
 * failure clusters collapsed into rules (2610.25561), each merge certified
 * (2611.07631) and the whole write gated on probe answerability
 * (2603.18718). On a refused commit the input bank is returned unchanged and
 * the merged/dropped/replacement/rule/relation/ledger fields are empty.
 */
export function runDreamPass(
  bank: readonly DreamRecord[],
  input: {
    passId: string;
    now: number;
    lastPassTs: number;
    retrievedIds?: readonly string[];
    sessionsSinceLast: number;
    recentOutcomes: readonly DreamOutcome[];
    probes?: readonly DreamProbe[];
    force?: boolean;
    /** Optional tokenize cache shared across passes over the same bodies. */
    tokenCache?: Map<string, Set<string>>;
  },
  config?: Partial<DreamConfig>,
): DreamPassResult {
  const cfg = resolve(config);
  const probes = (input.probes ?? []).filter((p) => !p.unanswerable);
  const emptyReport: ProbeReport = { results: [], lostIds: [], distortion: 0 };

  const base = (): DreamPassResult => ({
    fired: false,
    committed: false,
    bank: [...bank],
    regionIds: [],
    deferredIds: [],
    mergedIds: [],
    droppedRoutineIds: [],
    keptIds: [],
    replacements: [],
    rules: [],
    relations: [],
    proposals: [],
    refusedMerges: [],
    probeReport: emptyReport,
    factReport: { checked: 0, refused: 0, missingByKind: {}, routineKept: 0 },
    ledger: [],
    undo: null,
  });

  if (!input.force && !shouldDream(input, cfg).fire) return base();

  const { region, deferredIds } = selectRegion(bank, {
    lastPassTs: input.lastPassTs,
    retrievedIds: input.retrievedIds,
    maxRegionTokens: cfg.maxRegionTokens,
  });
  const regionIdSet = new Set(region.map((r) => r.entry.id));
  const outside = bank.filter((r) => !regionIdSet.has(r.entry.id));
  const outsideEntries = outside.map((r) => r.entry);
  const tokenCache: TokenCache = input.tokenCache ?? new Map();
  const answerableFrom = (entries: readonly MemoryEntry[]): Set<string> => {
    const s = new Set<string>();
    for (const p of probes) if (answerable(p, entries, cfg.probeTopK, tokenCache)) s.add(p.id);
    return s;
  };

  // ── Failure distillation ──
  const failures = region.filter((r) => r.outcome === 'failure');
  const successes = region.filter((r) => r.outcome === 'success');
  const clusters = clusterRecords(failures, cfg.clusterThreshold);
  const removedIds = new Set<string>();
  const mergedIds: string[] = [];
  const replacements: DreamRecord[] = [];
  const rules: DreamRule[] = [];
  const relations: MemoryRelation[] = [];
  const ledger: DreamLedgerRecord[] = [];
  const refusedMerges: { sourceIds: string[]; reasons: string[] }[] = [];
  const factReport: FactGateReport = { checked: 0, refused: 0, missingByKind: {}, routineKept: 0 };
  // Store-unique tokens (document frequency 1 over the bank), built on first use.
  let bankDf: Map<string, number> | null = null;
  const uniqueTokensOf = (content: string): string[] => {
    if (bankDf === null) {
      bankDf = new Map();
      for (const r of bank) for (const t of cachedTokens(tokenCache, r.entry.content)) bankDf.set(t, (bankDf.get(t) ?? 0) + 1);
    }
    const out: string[] = [];
    for (const t of cachedTokens(tokenCache, content)) if (bankDf.get(t) === 1) out.push(t);
    return out;
  };
  let relN = 0;

  for (const cluster of clusters) {
    if (cluster.length < cfg.minClusterSize) continue;
    const members = cluster.map((r) => r.entry);
    const sourceIds = members.map((e) => e.id);
    const ruleId = input.passId + ':rule:' + rules.length;

    let candidate: string | null = null;
    if (cfg.summarize) {
      try {
        const s: unknown = cfg.summarize(members.map((e) => ({ ...e })));
        if (typeof s === 'string' && s.trim().length > 0) candidate = s;
      } catch {
        candidate = null;
      }
      if (candidate === null) {
        refusedMerges.push({ sourceIds, reasons: ['summarizer'] });
        continue;
      }
    } else {
      const seen = new Set<string>();
      const words: string[] = [];
      // The tokenizer splits "37.38%" into fragments, drops one-character
      // tokens and drops "not". With the fact check on, the union carries the
      // plain words only, and the member facts follow in their written form,
      // so the default candidate is fact-preserving by construction.
      for (const e of members) {
        for (const t of tokenList(e.content)) {
          if (cfg.factCheck && isFactFragment(t)) continue;
          if (!seen.has(t)) { seen.add(t); words.push(t); }
        }
      }
      candidate = words.join(' ');
      if (cfg.factCheck) {
        const tail = factTail(members.map((e) => e.content), candidate);
        if (tail.length > 0) candidate = candidate.length > 0 ? candidate + ' ; ' + tail : tail;
      }
    }

    const reasons: string[] = [];
    let c: number | undefined;
    let judgeFailed = false;
    if (cfg.judge) {
      try {
        const verdicts: unknown = cfg.judge(members.map((e) => ({ ...e })), candidate);
        if (!Array.isArray(verdicts) || verdicts.length === 0) {
          judgeFailed = true;
        } else {
          c = verdicts.filter((v) => parseJudgeVerdict(v)).length / verdicts.length;
        }
      } catch {
        judgeFailed = true;
      }
    }
    if (judgeFailed) reasons.push('judge');
    const decision = certificateDecision(
      {
        c,
        kappa: mergeCoverage(members.map((e) => e.content), candidate, cfg.coverageMode),
        candidateLength: wordCount(candidate),
        sourceLengths: members.map((e) => wordCount(e.content)),
        maxSourceImportance: Math.max(...members.map((e) => importanceScore(e))),
      },
      cfg,
    );
    for (const r of decision.reasons) if (!reasons.includes(r)) reasons.push(r);

    if (cfg.factCheck) {
      factReport.checked++;
      let missing = 0;
      const kinds: Record<string, number> = {};
      try {
        const fc = checkFactPresence(members.map((e) => e.content), candidate);
        missing = fc.missing + fc.unsupported;
        for (const [k, n] of Object.entries(fc.missingByKind)) kinds[k] = (kinds[k] ?? 0) + (n ?? 0);
        if (fc.unsupported > 0) kinds.unsupported = fc.unsupported;
        const candTokens = tokenize(candidate);
        for (const e of members) {
          for (const t of uniqueTokensOf(e.content)) {
            if (!candTokens.has(t)) { missing++; kinds.unique = (kinds.unique ?? 0) + 1; }
          }
        }
      } catch {
        // Fail closed: a merge whose facts cannot be checked is refused.
        missing = 1;
        kinds.error = 1;
      }
      if (missing > 0) {
        reasons.push('fact-presence');
        factReport.refused++;
        for (const [k, n] of Object.entries(kinds)) factReport.missingByKind[k] = (factReport.missingByKind[k] ?? 0) + n;
      }
    }

    const ruleEntry: MemoryEntry = {
      id: ruleId,
      content: candidate,
      ts: cfg.ruleTimestamp === 'now' ? input.now : Math.min(...members.map((e) => e.ts)),
      alpha: members[0].alpha,
      beta: members[0].beta,
      gamma: Math.max(...members.map((e) => e.gamma)),
      score: Math.max(...members.map((e) => e.score)),
    };
    const fromMembers = answerableFrom(members);
    const fromCandidate = answerableFrom([ruleEntry]);
    for (const id of fromMembers) {
      if (!fromCandidate.has(id)) { reasons.push('probe-evidence'); break; }
    }

    if (reasons.length > 0) {
      refusedMerges.push({ sourceIds, reasons });
      continue;
    }

    const contexts: string[] = [];
    for (const r of cluster) {
      if (r.context !== undefined && !contexts.includes(r.context)) contexts.push(r.context);
    }
    const ruleTokens = tokenize(candidate);
    const s = successes.filter(
      (r) => jaccard(tokenize(r.entry.content), ruleTokens) >= cfg.clusterThreshold,
    ).length;
    const instability = s / (s + cluster.length);
    const rule: DreamRule = {
      id: ruleId,
      text: candidate,
      sourceIds: [...sourceIds],
      contexts,
      level: ruleLevel(contexts.length, instability, cfg),
      p0: cfg.initialStrength,
      t0: input.now,
      instability,
    };
    const rec: DreamRecord = {
      entry: ruleEntry,
      outcome: 'failure',
      kind: 'rule',
      sourceIds: [...sourceIds],
    };
    if (cluster[0].domain !== undefined) rec.domain = cluster[0].domain;
    rules.push(rule);
    replacements.push(rec);
    for (const id of sourceIds) {
      removedIds.add(id);
      mergedIds.push(id);
      relations.push({
        id: input.passId + ':rel:' + relN++,
        subjectId: ruleId,
        predicate: 'derives-from',
        objectId: id,
        validFrom: new Date(input.now),
        validTo: null,
        confidence: 1,
        createdAt: new Date(input.now),
      });
    }
    ledger.push({
      entryId: ruleId,
      sourceIds: [...sourceIds],
      rationale: 'failure-cluster',
      instabilityScore: instability,
      reversible: true,
      rollbackStatus: 'active',
    });
  }

  // ── Routine drops by prediction residue ──
  const outsideTokens = outside.map((r) => ({ e: r.entry, t: tokenize(r.entry.content) }));
  const answerableOutside = answerableFrom(outsideEntries);
  const droppedRoutineIds: string[] = [];
  for (const r of region) {
    if (r.outcome === 'failure') continue;
    let expected: string;
    if (r.expected !== undefined) {
      expected = r.expected;
    } else {
      const own = tokenize(r.entry.content);
      expected = outsideTokens
        .map((o) => ({ e: o.e, sim: jaccard(own, o.t) }))
        .filter((o) => o.sim >= cfg.evokeTau)
        .sort((a, b) => b.sim - a.sim || cmpStr(a.e.id, b.e.id))
        .slice(0, Math.max(0, cfg.evokeK))
        .map((o) => o.e.content)
        .join(' ');
    }
    if (!(predictionResidue(r.entry.content, expected).residue < cfg.minResidue)) continue;
    const fromRecord = answerableFrom([r.entry]);
    let safe = true;
    for (const id of fromRecord) if (!answerableOutside.has(id)) { safe = false; break; }
    if (!safe) continue;
    // A record is redundant only if what predicts it also holds its facts.
    if (cfg.factCheck) {
      let factsHeld = false;
      // One direction only: the neighbours may say more than the record does.
      try { factsHeld = checkFactPresence([r.entry.content], expected).missing === 0; } catch { factsHeld = false; }
      if (!factsHeld) { factReport.routineKept++; continue; }
    }
    removedIds.add(r.entry.id);
    droppedRoutineIds.push(r.entry.id);
    ledger.push({
      entryId: r.entry.id,
      sourceIds: [r.entry.id],
      rationale: 'routine-drop',
      instabilityScore: null,
      reversible: true,
      rollbackStatus: 'active',
    });
  }

  const surviving = bank.filter((r) => !removedIds.has(r.entry.id));
  const bankStar = [...surviving, ...replacements];
  const probeReport = checkProbes(
    input.probes ?? [],
    bank.map((r) => r.entry),
    bankStar.map((r) => r.entry),
    cfg.probeTopK,
    tokenCache,
  );
  const regionIds = region.map((r) => r.entry.id);

  if (probeReport.distortion > 0) {
    return {
      ...base(),
      fired: true,
      regionIds,
      deferredIds,
      keptIds: [...regionIds],
      refusedMerges,
      probeReport,
      factReport,
    };
  }

  const keptIds = regionIds.filter((id) => !removedIds.has(id));
  return {
    fired: true,
    committed: true,
    bank: bankStar,
    regionIds,
    deferredIds,
    mergedIds,
    droppedRoutineIds,
    keptIds,
    replacements,
    rules,
    relations,
    proposals: proposeRecombinations([...region, ...outside], {
      minDomainDistance: cfg.minDomainDistance,
      maxProposals: cfg.maxProposals,
    }),
    refusedMerges,
    probeReport,
    factReport,
    ledger,
    undo: {
      passId: input.passId,
      now: input.now,
      originalOrder: bank.map((r) => r.entry.id),
      removed: bank.filter((r) => removedIds.has(r.entry.id)).map(copyRecord),
      addedIds: replacements.map((r) => r.entry.id),
      relationIds: relations.map((r) => r.id),
    },
  };
}

// ─── Undo ────────────────────────────────────────────────────────────────────

/**
 * Exact rollback (2609.33013): drop added records, restore archived removed
 * records, order by originalOrder, then append later records in bankAfter
 * order. Archived copies win over reappearing ids. Callers must also
 * invalidate undo.relationIds.
 */
export function undoDreamPass(
  bankAfter: readonly DreamRecord[],
  undo: DreamUndoRecord,
): DreamRecord[] {
  const added = new Set(undo.addedIds);
  const original = new Set(undo.originalOrder);
  const byId = new Map<string, DreamRecord>();
  for (const r of bankAfter) {
    if (added.has(r.entry.id)) continue;
    if (!byId.has(r.entry.id)) byId.set(r.entry.id, r);
  }
  for (const r of undo.removed) byId.set(r.entry.id, copyRecord(r));
  const out: DreamRecord[] = [];
  const placed = new Set<string>();
  for (const id of undo.originalOrder) {
    const r = byId.get(id);
    if (r && !placed.has(id)) { out.push(r); placed.add(id); }
  }
  for (const r of bankAfter) {
    const id = r.entry.id;
    if (added.has(id) || original.has(id) || placed.has(id)) continue;
    out.push(r);
    placed.add(id);
  }
  return out;
}
