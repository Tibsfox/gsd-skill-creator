/**
 * Memory lifecycle policy primitives — admission, novelty gating,
 * outcome-credited value, perishability, lifecycle state machine and
 * capacity eviction.
 *
 * Pure, LLM-free building blocks for deciding what enters agent memory,
 * how its value is tracked, how it decays, when it goes dormant or is
 * retired, and what is evicted under a capacity bound:
 *
 *   1. ADMISSION — A-MAC linear score S = w·[U,C,N,R,T], admit iff S ≥ θ
 *      (θ = 0.55), conflict rule cos > 0.85 with differing content, and an
 *      auditable decision record (arXiv 2603.04549).
 *   2. NOVELTY GATE — SAGE three-way router NOOP / MERGE / ADD with a
 *      density-adaptive EMA-smoothed threshold, plus the portable s_vMF
 *      NOOP/PASS pre-filter (τ_noop = 0.572) (arXiv 2605.30711).
 *   3. OUTCOME-CREDITED VALUE — Memory Worth two-counter estimator with an
 *      evidence-gated value class; deprecation is only ever a review
 *      recommendation (arXiv 2604.12007). AdMem gradient-form noisy-OR
 *      utility update and frequency-eviction eligibility (arXiv 2611.20605).
 *   4. PERISHABILITY — ScrubJay type-conditioned decay U = V·exp(−π·Δt/τ),
 *      keyword fallback classifier, bounded RCI revision, hub-preserving
 *      consolidation keep rule (arXiv 2608.04746). OBLIVION Ebbinghaus
 *      retention R = exp(−n/((U+F+ε)·T)) reinforced on use only
 *      (arXiv 2604.00131).
 *   5. STATE MACHINE — HRMC active/dormant/retired controller with EMA
 *      relevance, asymmetric thresholds, consecutive-count persistence,
 *      shadow-gain-gated reactivation and approval-gated retirement;
 *      RETIRED is absorbing (arXiv 2608.18177).
 *   6. EVICTION — TraceRetain linear feature score; over capacity K the
 *      lowest scorers are evicted, rule-typed (protected) memories never
 *      are (arXiv 2606.29178, arXiv 2604.00131).
 *
 * Every function is pure: no IO, no clock reads, no randomness. Time is
 * always a parameter — hours for A-MAC recency, seconds for ScrubJay,
 * turns for OBLIVION, milliseconds for lifecycle ages.
 *
 * Defaults marked CHOSEN are project choices where the source paper gives
 * no value; recalibrate locally.
 *
 * @module memory/lifecycle-policy
 * @see arXiv 2603.04549 (A-MAC), 2605.30711 (SAGE), 2604.12007 (Memory
 *      Worth), 2611.20605 (AdMem), 2608.04746 (ScrubJay), 2604.00131
 *      (OBLIVION), 2608.18177 (HRMC), 2606.29178 (TraceRetain)
 */

// ─── Shared helpers ──────────────────────────────────────────────────────────

function clip(x: number, lo: number, hi: number): number {
  return x < lo ? lo : x > hi ? hi : x;
}

function clip01(x: number): number {
  return clip(x, 0, 1);
}

// ─── 1. Admission (A-MAC, 2603.04549) ────────────────────────────────────────

/** The five A-MAC admission factors U, C, N, R, T, each in [0, 1]. */
export interface AdmissionFeatures {
  /** Utility U — caller-supplied (an LLM or heuristic signal in the paper). */
  utility: number;
  /** Confidence C. */
  confidence: number;
  /** Novelty N (see {@link admissionNovelty}). */
  novelty: number;
  /** Recency R (see {@link admissionRecency}). */
  recency: number;
  /** Type prior T — caller-supplied. */
  typePrior: number;
}

/** Non-negative weights over the five factors, summing to 1. */
export type AdmissionWeights = AdmissionFeatures;

const ADMISSION_KEYS = ['utility', 'confidence', 'novelty', 'recency', 'typePrior'] as const;

/** A-MAC learned optimum θ* = 0.55 (2603.04549). */
export const DEFAULT_ADMISSION_THRESHOLD = 0.55;

/**
 * Default weight vector (0.2 each). CHOSEN: 2603.04549 does not report its
 * learned weights; equal weights are only its "Equal Weights" baseline row.
 */
export const EQUAL_ADMISSION_WEIGHTS: Readonly<AdmissionWeights> = Object.freeze({
  utility: 0.2,
  confidence: 0.2,
  novelty: 0.2,
  recency: 0.2,
  typePrior: 0.2,
});

/**
 * Validate an admission weight vector lies on the simplex.
 * @throws RangeError if any weight is negative or non-finite, or |Σw − 1| > 1e-9.
 */
export function validateAdmissionWeights(w: AdmissionWeights): void {
  let sum = 0;
  for (const k of ADMISSION_KEYS) {
    const v = w[k];
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) {
      throw new RangeError('admission weight "' + k + '" must be a finite non-negative number, got ' + String(v));
    }
    sum += v;
  }
  if (Math.abs(sum - 1) > 1e-9) {
    throw new RangeError('admission weights must sum to 1, got ' + sum);
  }
}

function validateAdmissionFeatures(f: AdmissionFeatures): void {
  for (const k of ADMISSION_KEYS) {
    const v = f[k];
    if (typeof v !== 'number' || Number.isNaN(v) || v < 0 || v > 1) {
      throw new RangeError('admission feature "' + k + '" must lie in [0, 1], got ' + String(v));
    }
  }
}

function admissionContributions(f: AdmissionFeatures, w: AdmissionWeights): { contributions: AdmissionFeatures; score: number } {
  const contributions: AdmissionFeatures = {
    utility: w.utility * f.utility,
    confidence: w.confidence * f.confidence,
    novelty: w.novelty * f.novelty,
    recency: w.recency * f.recency,
    typePrior: w.typePrior * f.typePrior,
  };
  let score = 0;
  for (const k of ADMISSION_KEYS) score += contributions[k];
  return { contributions, score };
}

/**
 * A-MAC linear admission score S = Σ_k w_k·f_k.
 * @throws RangeError on invalid weights or a feature outside [0, 1] / NaN.
 */
export function admissionScore(f: AdmissionFeatures, w: AdmissionWeights = EQUAL_ADMISSION_WEIGHTS): number {
  validateAdmissionWeights(w);
  validateAdmissionFeatures(f);
  return admissionContributions(f, w).score;
}

/**
 * A-MAC recency R = exp(−λ·τ), τ in hours (negative τ treated as 0).
 * λ = 0.01/h gives a half-life of ≈ 69 h (2603.04549).
 */
export function admissionRecency(hoursSinceMention: number, lambdaPerHour = 0.01): number {
  const tau = Math.max(0, hoursSinceMention);
  return Math.exp(-lambdaPerHour * tau);
}

/**
 * A-MAC novelty N = 1 − max cos, clamped to [0, 1]. An empty store returns 1
 * (CHOSEN: N is undefined for an empty store in 2603.04549).
 */
export function admissionNovelty(cosineToStored: readonly number[]): number {
  if (cosineToStored.length === 0) return 1;
  let max = -Infinity;
  for (const c of cosineToStored) if (c > max) max = c;
  return clip01(1 - max);
}

/** A-MAC conflict similarity threshold (2603.04549). */
export const CONFLICT_SIMILARITY_THRESHOLD = 0.85;

/** A conflict is similarity strictly above the threshold with differing content. */
export function isConflict(similarity: number, contentDiffers: boolean, threshold = CONFLICT_SIMILARITY_THRESHOLD): boolean {
  return similarity > threshold && contentDiffers;
}

/** Auditable A-MAC admission decision record. */
export interface AdmissionDecision {
  action: 'reject' | 'add' | 'merge';
  admitted: boolean;
  score: number;
  threshold: number;
  features: AdmissionFeatures;
  weights: AdmissionWeights;
  /** Per-factor contributions w_k·f_k; their sum equals score. */
  contributions: AdmissionFeatures;
}

/**
 * A-MAC Algorithm 1. Below threshold → 'reject'. Otherwise, if a conflicting
 * memory's score is given and S_new > S_old strictly → 'merge' (caller merges
 * or replaces); else → 'add' (the old memory is kept, the candidate added).
 */
export function admit(
  f: AdmissionFeatures,
  opts: { weights?: AdmissionWeights; threshold?: number; conflictScore?: number | null } = {},
): AdmissionDecision {
  const weights = opts.weights ?? EQUAL_ADMISSION_WEIGHTS;
  const threshold = opts.threshold ?? DEFAULT_ADMISSION_THRESHOLD;
  validateAdmissionWeights(weights);
  validateAdmissionFeatures(f);
  const { contributions, score } = admissionContributions(f, weights);
  const admitted = score >= threshold;
  let action: AdmissionDecision['action'];
  if (!admitted) action = 'reject';
  else if (typeof opts.conflictScore === 'number' && score > opts.conflictScore) action = 'merge';
  else action = 'add';
  return { action, admitted, score, threshold, features: { ...f }, weights: { ...weights }, contributions };
}

// ─── 2. Novelty gate (SAGE, 2605.30711) ──────────────────────────────────────

/**
 * SAGE grid-searched defaults (2605.30711). pcaDims is documentation only:
 * the caller supplies already-projected coordinates.
 */
export const SAGE_DEFAULTS = { tau0: 0.25, tauMin: 0.025, lambda: 2.0, alpha: 0.9, delta: 0.025, pcaDims: 16 } as const;

/**
 * vMF kernel score s = (1/κ)·ln((1/N)·Σ exp(κ·cos_i)), computed stably.
 * The result lies in [min cos, max cos].
 * @throws RangeError if κ ≤ 0 or cosines is empty.
 */
export function vmfScore(cosines: readonly number[], kappa: number): number {
  if (!(kappa > 0) || !Number.isFinite(kappa)) throw new RangeError('kappa must be a finite number > 0');
  if (cosines.length === 0) throw new RangeError('cosines must be non-empty');
  let max = -Infinity;
  let min = Infinity;
  for (const c of cosines) {
    if (c > max) max = c;
    if (c < min) min = c;
  }
  let acc = 0;
  for (const c of cosines) acc += Math.exp(kappa * (c - max));
  const s = max + Math.log(acc / cosines.length) / kappa;
  return clip(s, min, max);
}

/**
 * SAGE density proxy ρ = N / V with V = exp(Σ_j ln(max_i u_ij − min_i u_ij)).
 * Input is the N × d' store already projected (PCA is the caller's job).
 * Returns Infinity when any range is 0, and 0 for an empty input.
 */
export function densityProxy(projected: readonly (readonly number[])[]): number {
  const n = projected.length;
  if (n === 0) return 0;
  const d = projected[0].length;
  let logV = 0;
  for (let j = 0; j < d; j++) {
    let lo = Infinity;
    let hi = -Infinity;
    for (const row of projected) {
      const v = row[j];
      if (v < lo) lo = v;
      if (v > hi) hi = v;
    }
    const range = hi - lo;
    if (!(range > 0)) return Infinity;
    logV += Math.log(range);
  }
  return n / Math.exp(logV);
}

/**
 * SAGE density-adaptive threshold τ* = τ_min + τ0·exp(−λ·ρ), EMA-smoothed:
 * τ_t = α·τ_{t−1} + (1−α)·τ*_t (τ_1 = τ*_1 when prevTau is null).
 * @throws RangeError unless 0 ≤ α < 1.
 */
export function adaptiveNoveltyThreshold(
  rho: number,
  prevTau: number | null,
  cfg: Partial<{ tau0: number; tauMin: number; lambda: number; alpha: number }> = {},
): number {
  const tau0 = cfg.tau0 ?? SAGE_DEFAULTS.tau0;
  const tauMin = cfg.tauMin ?? SAGE_DEFAULTS.tauMin;
  const lambda = cfg.lambda ?? SAGE_DEFAULTS.lambda;
  const alpha = cfg.alpha ?? SAGE_DEFAULTS.alpha;
  if (!(alpha >= 0 && alpha < 1)) throw new RangeError('alpha must lie in [0, 1), got ' + alpha);
  const tauStar = tauMin + tau0 * Math.exp(-lambda * rho);
  if (prevTau === null) return tauStar;
  return alpha * prevTau + (1 - alpha) * tauStar;
}

/** SAGE route. There is never a DELETE. */
export type NoveltyRoute = 'ADD' | 'MERGE' | 'NOOP';

/**
 * SAGE three-way router. Empty store → 'ADD'. Otherwise ν ≥ τ+δ → 'ADD',
 * τ ≤ ν < τ+δ → 'MERGE' (SAGE's UPDATE band), ν < τ → 'NOOP'. δ defaults
 * to 0.025.
 * @throws RangeError if the store is non-empty and novelty is null or NaN.
 */
export function routeNovelty(args: { storeSize: number; novelty: number | null; threshold: number; delta?: number }): NoveltyRoute {
  if (args.storeSize === 0) return 'ADD';
  const nu = args.novelty;
  if (nu === null || Number.isNaN(nu)) throw new RangeError('novelty is required for a non-empty store');
  const delta = args.delta ?? SAGE_DEFAULTS.delta;
  if (nu >= args.threshold + delta) return 'ADD';
  if (nu >= args.threshold) return 'MERGE';
  return 'NOOP';
}

/** SAGE NOOP pre-filter threshold on the s_vMF scale (2605.30711 calibration). */
export const DEFAULT_TAU_NOOP = 0.572;

/** Portable pre-filter: 'NOOP' iff s_vMF > τ_noop (strict), else 'PASS'. */
export function noopPrefilter(sVmf: number, tauNoop = DEFAULT_TAU_NOOP): 'NOOP' | 'PASS' {
  return sVmf > tauNoop ? 'NOOP' : 'PASS';
}

// ─── 3. Outcome-credited value (Memory Worth 2604.12007, AdMem 2611.20605) ───

/** Memory Worth weighted outcome counters. */
export interface WorthCounters {
  hitsPos: number;
  hitsNeg: number;
}

/** Memory Worth classification thresholds (2604.12007 Experiment 1). */
export const WORTH_DEFAULTS = { thetaHigh: 0.6, thetaLow: 0.4, vMin: 10 } as const;

/** Memory Worth MW = hits+ / (hits+ + hits−); 0.5 (uninformative prior) when both are 0. */
export function memoryWorth(c: WorthCounters): number {
  const total = c.hitsPos + c.hitsNeg;
  if (total === 0) return 0.5;
  return c.hitsPos / total;
}

/** Beta-Bernoulli posterior mean (α + hits+) / (α + β + hits+ + hits−). */
export function worthPosteriorMean(c: WorthCounters, alpha = 1, beta = 1): number {
  return (alpha + c.hitsPos) / (alpha + beta + c.hitsPos + c.hitsNeg);
}

/** Uniform credit: each of the k retrieved ids gets weight 1/k. */
export function uniformCredit(ids: readonly string[]): { id: string; weight: number }[] {
  const k = ids.length;
  return ids.map((id) => ({ id, weight: 1 / k }));
}

/**
 * Credit one episode outcome to the retrieved memories. Returns a NEW map;
 * the input is not mutated. Success adds each weight to hitsPos, failure to
 * hitsNeg; a missing id starts at {0, 0}; non-credited ids are copied.
 * @throws RangeError if a weight is negative or a non-empty list does not sum to 1.
 */
export function creditEpisode(
  counters: ReadonlyMap<string, WorthCounters>,
  credits: readonly { id: string; weight: number }[],
  success: boolean,
): Map<string, WorthCounters> {
  let sum = 0;
  for (const c of credits) {
    if (!(c.weight >= 0) || !Number.isFinite(c.weight)) throw new RangeError('credit weight must be finite and >= 0');
    sum += c.weight;
  }
  if (credits.length > 0 && Math.abs(sum - 1) > 1e-9) throw new RangeError('credit weights must sum to 1, got ' + sum);
  const out = new Map<string, WorthCounters>();
  for (const [id, c] of counters) out.set(id, { hitsPos: c.hitsPos, hitsNeg: c.hitsNeg });
  for (const { id, weight } of credits) {
    const prev = out.get(id) ?? { hitsPos: 0, hitsNeg: 0 };
    out.set(id, success ? { hitsPos: prev.hitsPos + weight, hitsNeg: prev.hitsNeg } : { hitsPos: prev.hitsPos, hitsNeg: prev.hitsNeg + weight });
  }
  return out;
}

/** Memory Worth value class. */
export type WorthValueClass = 'uncertain' | 'high-value' | 'mixed' | 'low-value';

/**
 * Evidence-gated value class. V < vMin → 'uncertain'; else r > θH →
 * 'high-value', r < θL → 'low-value', otherwise 'mixed' (inclusive bounds).
 * reviewRequired is true for high- and low-value: actions are a review
 * recommendation, never an automatic delete.
 */
export function classifyWorth(
  c: WorthCounters,
  cfg: Partial<{ thetaHigh: number; thetaLow: number; vMin: number }> = {},
): { valueClass: WorthValueClass; worth: number; evidence: number; reviewRequired: boolean } {
  const thetaHigh = cfg.thetaHigh ?? WORTH_DEFAULTS.thetaHigh;
  const thetaLow = cfg.thetaLow ?? WORTH_DEFAULTS.thetaLow;
  const vMin = cfg.vMin ?? WORTH_DEFAULTS.vMin;
  const evidence = c.hitsPos + c.hitsNeg;
  const worth = memoryWorth(c);
  let valueClass: WorthValueClass;
  if (evidence < vMin) valueClass = 'uncertain';
  else if (worth > thetaHigh) valueClass = 'high-value';
  else if (worth < thetaLow) valueClass = 'low-value';
  else valueClass = 'mixed';
  return { valueClass, worth, evidence, reviewRequired: valueClass === 'high-value' || valueClass === 'low-value' };
}

/** AdMem implementation constants (2611.20605). */
export const NOISY_OR_DEFAULTS = { eta: 1e-3, qMin: 0.05, qMax: 0.95, initialUtility: 1, inclusionThreshold: 0.1, topN: 3 } as const;

/**
 * AdMem gradient-form noisy-OR utility update with p0 = 0. σ_i = clip01(sim),
 * q_i = clip(v_i·σ_i, qMin, qMax), P0 = Π(1 − q_j).
 *   r = 1: v' = clip01(v + η·σ·P0 / ((1 − q)(1 − P0)))
 *   r = 0: v' = clip01(v − η·σ / (1 − q))
 * Only retrieved entries are returned, in input order.
 */
export function noisyOrUpdate(
  retrieved: readonly { id: string; utility: number; similarity: number }[],
  reward: 0 | 1,
  opts: { eta?: number; qMin?: number; qMax?: number } = {},
): { id: string; utility: number }[] {
  if (retrieved.length === 0) return [];
  const eta = opts.eta ?? NOISY_OR_DEFAULTS.eta;
  const qMin = opts.qMin ?? NOISY_OR_DEFAULTS.qMin;
  const qMax = opts.qMax ?? NOISY_OR_DEFAULTS.qMax;
  const sig = retrieved.map((e) => clip01(e.similarity));
  const q = retrieved.map((e, i) => clip(e.utility * sig[i], qMin, qMax));
  let p0 = 1;
  for (const qi of q) p0 *= 1 - qi;
  return retrieved.map((e, i) => {
    const v = e.utility;
    const next = reward === 1
      ? v + (eta * sig[i] * p0) / ((1 - q[i]) * (1 - p0))
      : v - (eta * sig[i]) / (1 - q[i]);
    return { id: e.id, utility: clip01(next) };
  });
}

/**
 * AdMem frequency-eviction eligibility: false before minResidence (500)
 * rounds; otherwise retrievals / residenceRounds < ε (0.01).
 */
export function frequencyEvictionDue(
  residenceRounds: number,
  retrievals: number,
  opts: { epsilon?: number; minResidence?: number } = {},
): boolean {
  const epsilon = opts.epsilon ?? 0.01;
  const minResidence = opts.minResidence ?? 500;
  if (residenceRounds < minResidence || residenceRounds <= 0) return false;
  return retrievals / residenceRounds < epsilon;
}

// ─── 4. Perishability (ScrubJay 2608.04746, OBLIVION 2604.00131) ─────────────

/** ScrubJay perishability type. */
export type PerishabilityLabel = 'factual' | 'procedural' | 'task_specific' | 'ephemeral';

/** ScrubJay keyword-fallback table: 2 h, 10 d, 24 h, 45 d. */
export const PERISHABILITY_FALLBACK: Record<PerishabilityLabel, { pi: number; tauSec: number }> = {
  ephemeral: { pi: 0.9, tauSec: 7200 },
  procedural: { pi: 0.3, tauSec: 864000 },
  task_specific: { pi: 0.6, tauSec: 86400 },
  factual: { pi: 0.1, tauSec: 3888000 },
};

/** ScrubJay τ clip range [60 s, 90 days]. */
export const TAU_BOUNDS_SEC = { min: 60, max: 7776000 };

function keywordPattern(words: readonly string[]): RegExp {
  const alts = words.map((w) => w.split(' ').join('\\s+'));
  return new RegExp('\\b(?:' + alts.join('|') + ')\\b', 'i');
}

const PERISHABILITY_RULES: readonly [PerishabilityLabel, RegExp][] = [
  ['ephemeral', keywordPattern(['today', 'immediate', 'right now', 'session', 'temporary'])],
  ['procedural', keywordPattern(['how to', 'steps', 'process', 'procedure', 'workflow'])],
  ['task_specific', keywordPattern(['task', 'ticket', 'issue', 'meeting', 'project'])],
];

/**
 * Release-state claims: text that records where a moving pointer stands at
 * write time and is made wrong by the next release, not by a change in the
 * world. CHOSEN (not from 2608.04746): such claims are task_specific. The
 * upper-case tokens are matched case-sensitively so that prose such as "the
 * latest version" or "head of the list" does not trip them, and a bare version
 * number alone does not count (the scorer applies this classifier to runtime
 * content with a 24 h horizon).
 */
const RELEASE_STATE_PATTERNS: readonly RegExp[] = [
  /\bHEAD\b/,                                                   // "current HEAD", "LATEST HEAD"
  /\bLATEST\b/,
  /\b(?:SHIPPED|RELEASED|TAGGED)\s+(?:as\s+|in\s+)?v\d+(?:\.\d+)+/i,  // "SHIPPED v1.49.1137"
  /\bv\d+(?:\.\d+)+\s+(?:SHIPPED|RELEASED|TAGGED)\b/i,          // "v1.49.1137 SHIPPED"
  /\bnext\b[^.;\n=]{0,40}=\s*`?v?\d/i,                            // "next = v1.49.1138", "NEXT NASA = v…" (a number follows)
  /\b(?:dev|main)\s*=\s*(?:main\s*=\s*)?`?[0-9a-f]{7,40}\b/i,       // "dev = main = `64d76c5`"
];

/**
 * A progress count: "N of M" with 0 ≤ N ≤ M and M ≥ 2, or "N/M" when it is
 * written after a state word (COMPLETE 221/221, CLOSED 169/169). A bare N/M is
 * not counted, so dates (4/21) and fractions (1/2) do not match, nor do
 * zero-padded pairs such as 06/07.
 */
const COUNT_OF_PATTERN = /(?<![\d/.])(?!0\d)(\d+)\s*(\/|\bof\b)\s*(?!0\d)(\d+)(?![\d/.])/g;
const COUNT_STATE_WORD = /\b(?:complete[d]?|closed|done|passed|passing|published|shipped|refined|fixed|green|landed)\b[^.;\n]{0,24}$/i;

function hasCountOf(text: string): boolean {
  COUNT_OF_PATTERN.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = COUNT_OF_PATTERN.exec(text)) !== null) {
    const n = Number(m[1]);
    const total = Number(m[3]);
    if (!(total >= 2 && n <= total)) continue;
    if (m[2] !== '/') return true;
    if (COUNT_STATE_WORD.test(text.slice(0, m.index))) return true;
  }
  return false;
}

/** True when the text states a release-state claim (HEAD, LATEST, "next =", "SHIPPED v…", a pointer, "N of M"). */
export function isReleaseStateClaim(text: string): boolean {
  return RELEASE_STATE_PATTERNS.some((re) => re.test(text)) || hasCountOf(text);
}

/**
 * Deterministic keyword fallback classifier (case-insensitive whole-word /
 * phrase match), checked ephemeral → release-state (task_specific) →
 * procedural → task_specific → factual. The paper's factual π perturbation
 * (≤ 0.05) is omitted for determinism.
 */
export function classifyPerishability(text: string): { label: PerishabilityLabel; pi: number; tauSec: number } {
  const [first, ...rest] = PERISHABILITY_RULES;
  if (first[1].test(text)) return { label: first[0], ...PERISHABILITY_FALLBACK[first[0]] };
  if (isReleaseStateClaim(text)) return { label: 'task_specific', ...PERISHABILITY_FALLBACK.task_specific };
  for (const [label, re] of rest) {
    if (re.test(text)) return { label, ...PERISHABILITY_FALLBACK[label] };
  }
  return { label: 'factual', ...PERISHABILITY_FALLBACK.factual };
}

/**
 * ScrubJay type-conditioned utility U = V·exp(−π·max(0, Δt)/τ), Δt in seconds.
 * @throws RangeError for V < 0, τ ≤ 0, or π outside [0, 1].
 */
export function perishableUtility(baseValue: number, pi: number, tauSec: number, elapsedSec: number): number {
  if (!(baseValue >= 0)) throw new RangeError('baseValue must be >= 0');
  if (!(tauSec > 0)) throw new RangeError('tauSec must be > 0');
  if (!(pi >= 0 && pi <= 1)) throw new RangeError('pi must lie in [0, 1]');
  return baseValue * Math.exp((-pi * Math.max(0, elapsedSec)) / tauSec);
}

/**
 * Bounded RCI revision of V, π, τ. Identity (as a copy) when affinity ≤ θ_RCI.
 * Otherwise a = (affinity − θ)/(1 − θ), V' = max(0, V + ηV·a·dV),
 * π' = clip(π + ηπ·a·dPi, 0, 1), τ' = clip(τ·max(0.1, 1 + ητ·a·dTau), 60, 7776000).
 */
export function revisePerishability(
  rec: { baseValue: number; pi: number; tauSec: number },
  affinity: number,
  deltas: { dV: number; dPi: number; dTau: number },
  cfg: Partial<{ etaV: number; etaPi: number; etaTau: number; thetaRci: number }> = {},
): { baseValue: number; pi: number; tauSec: number } {
  const etaV = cfg.etaV ?? 0.2;
  const etaPi = cfg.etaPi ?? 0.15;
  const etaTau = cfg.etaTau ?? 0.15;
  const thetaRci = cfg.thetaRci ?? 0.6;
  if (!(affinity > thetaRci)) return { baseValue: rec.baseValue, pi: rec.pi, tauSec: rec.tauSec };
  const a = (affinity - thetaRci) / (1 - thetaRci);
  return {
    baseValue: Math.max(0, rec.baseValue + etaV * a * deltas.dV),
    pi: clip(rec.pi + etaPi * a * deltas.dPi, 0, 1),
    tauSec: clip(rec.tauSec * Math.max(0.1, 1 + etaTau * a * deltas.dTau), TAU_BOUNDS_SEC.min, TAU_BOUNDS_SEC.max),
  };
}

/** Hub-preserving consolidation keep rule: U > ε or Φ > ε_G (strict). */
export function survivesConsolidation(utility: number, graphBonus: number, eps = 0.05, epsGraph = 0.05): boolean {
  return utility > eps || graphBonus > epsGraph;
}

/** OBLIVION retention state of one memory cluster. */
export interface RetentionState {
  /** n — turns since last access. */
  turnsSinceAccess: number;
  /** U — utility in [0.05, 0.95]. */
  utility: number;
  /** F — caller-maintained frequency term. */
  frequency: number;
}

/**
 * OBLIVION Ebbinghaus retention R = exp(−n / ((U + F + ε)·T)). Both T and ε
 * are required (the paper gives no ε, and T is task-dependent).
 * @throws RangeError if T ≤ 0 or ε ≤ 0.
 */
export function retentionScore(s: RetentionState, opts: { temperature: number; epsilon: number }): number {
  if (!(opts.temperature > 0)) throw new RangeError('temperature must be > 0');
  if (!(opts.epsilon > 0)) throw new RangeError('epsilon must be > 0');
  return Math.exp(-s.turnsSinceAccess / ((s.utility + s.frequency + opts.epsilon) * opts.temperature));
}

/** Clamp a utility to OBLIVION's [0.05, 0.95]; NaN maps to 0.05. */
export function clampRetentionUtility(u: number): number {
  if (Number.isNaN(u)) return 0.05;
  return clip(u, 0.05, 0.95);
}

/**
 * Advance one turn. Used: n = 0 and U = clamp(observedUtility ?? U).
 * Unused: n + 1 and U unchanged. frequency is copied. Nothing is deleted.
 */
export function advanceRetention(s: RetentionState, used: boolean, observedUtility?: number): RetentionState {
  if (used) {
    return { turnsSinceAccess: 0, utility: clampRetentionUtility(observedUtility ?? s.utility), frequency: s.frequency };
  }
  return { turnsSinceAccess: s.turnsSinceAccess + 1, utility: s.utility, frequency: s.frequency };
}

// ─── 5. Lifecycle state machine (HRMC, 2608.18177) ───────────────────────────

/** HRMC lifecycle status. RETIRED is absorbing. */
export type LifecycleStatus = 'active' | 'dormant' | 'retired';

/** HRMC controller configuration. */
export interface LifecycleConfig {
  /** EMA smoothing factor ρ in [0, 1). */
  rho: number;
  /** Dormancy threshold τ↓ (must be < tauUp). */
  tauDown: number;
  /** Reactivation threshold τ↑. */
  tauUp: number;
  /** Consecutive low steps L↓ required for dormancy. */
  lDown: number;
  /** Consecutive high steps L↑ required for reactivation. */
  lUp: number;
  /** Minimum shadow gain ε (strict) for reactivation. */
  epsilon: number;
  /** Minimum dormant age (ms, strict) before retirement can be approved. */
  tRetireMs: number;
}

/** Per-memory HRMC state. */
export interface LifecycleState {
  memoryId: string;
  status: LifecycleStatus;
  smoothed: number;
  lowCount: number;
  highCount: number;
  dormantSinceMs: number | null;
}

/** Ledger record for one HRMC transition. */
export interface LifecycleTransition {
  memoryId: string;
  from: LifecycleStatus;
  to: LifecycleStatus;
  reason: 'sustained-low' | 'policy-block' | 'reactivated' | 'retired';
  atMs: number;
  evidence: { smoothed: number; lowCount: number; highCount: number; shadowGain: number | null; policyBlock: boolean };
}

/**
 * Default HRMC configuration. CHOSEN: 2608.18177 gives no numeric values;
 * only τ↓ < τ↑ comes from the paper.
 */
export const DEFAULT_LIFECYCLE_CONFIG: LifecycleConfig = {
  rho: 0.8,
  tauDown: 0.3,
  tauUp: 0.6,
  lDown: 3,
  lUp: 3,
  epsilon: 0,
  tRetireMs: 30 * 86400000,
};

/**
 * @throws RangeError unless 0 ≤ ρ < 1, τ↓ < τ↑, L↓ and L↑ are integers ≥ 1
 * and tRetireMs ≥ 0.
 */
export function validateLifecycleConfig(cfg: LifecycleConfig): void {
  if (!(cfg.rho >= 0 && cfg.rho < 1)) throw new RangeError('rho must lie in [0, 1)');
  if (!(cfg.tauDown < cfg.tauUp)) throw new RangeError('tauDown must be < tauUp');
  if (!Number.isInteger(cfg.lDown) || cfg.lDown < 1) throw new RangeError('lDown must be an integer >= 1');
  if (!Number.isInteger(cfg.lUp) || cfg.lUp < 1) throw new RangeError('lUp must be an integer >= 1');
  if (!(cfg.tRetireMs >= 0)) throw new RangeError('tRetireMs must be >= 0');
}

/** A fresh ACTIVE state with smoothed = initialRelevance (CHOSEN default 1). */
export function initialLifecycleState(memoryId: string, initialRelevance = 1): LifecycleState {
  return { memoryId, status: 'active', smoothed: initialRelevance, lowCount: 0, highCount: 0, dormantSinceMs: null };
}

/**
 * One step of HRMC Algorithm 1 as a pure function. RETIRED returns an equal
 * state and no transition. Otherwise R̄' = ρ·R̄ + (1−ρ)·R, then:
 *  - ACTIVE → DORMANT after L↓ consecutive R̄' < τ↓, or on a policy block.
 *  - DORMANT → ACTIVE after L↑ consecutive R̄' > τ↑ AND shadowGain > ε.
 *  - DORMANT → RETIRED when dormant age > tRetireMs AND approveRetirement === true.
 * A missing shadowGain or approval never authorizes a transition. Counters
 * reset on every transition. Inputs are never mutated.
 */
export function stepLifecycle(
  state: LifecycleState,
  input: { relevance: number; nowMs: number; policyBlock?: boolean; shadowGain?: number; approveRetirement?: boolean },
  cfg: LifecycleConfig = DEFAULT_LIFECYCLE_CONFIG,
): { state: LifecycleState; transition: LifecycleTransition | null } {
  validateLifecycleConfig(cfg);
  if (state.status === 'retired') return { state: { ...state }, transition: null };
  if (!Number.isFinite(input.relevance)) throw new RangeError('relevance must be finite');
  const smoothed = cfg.rho * state.smoothed + (1 - cfg.rho) * input.relevance;
  const policyBlock = input.policyBlock === true;
  const shadowGain = input.shadowGain ?? null;
  const evidence = (lowCount: number, highCount: number) => ({ smoothed, lowCount, highCount, shadowGain, policyBlock });
  const record = (from: LifecycleStatus, to: LifecycleStatus, reason: LifecycleTransition['reason'], lowCount: number, highCount: number): LifecycleTransition =>
    ({ memoryId: state.memoryId, from, to, reason, atMs: input.nowMs, evidence: evidence(lowCount, highCount) });

  if (state.status === 'active') {
    const lowCount = smoothed < cfg.tauDown ? state.lowCount + 1 : 0;
    if (policyBlock || lowCount >= cfg.lDown) {
      return {
        state: { memoryId: state.memoryId, status: 'dormant', smoothed, lowCount: 0, highCount: 0, dormantSinceMs: input.nowMs },
        transition: record('active', 'dormant', policyBlock ? 'policy-block' : 'sustained-low', lowCount, state.highCount),
      };
    }
    return { state: { ...state, smoothed, lowCount }, transition: null };
  }

  // dormant
  const highCount = smoothed > cfg.tauUp ? state.highCount + 1 : 0;
  if (highCount >= cfg.lUp && (shadowGain ?? -Infinity) > cfg.epsilon) {
    return {
      state: { memoryId: state.memoryId, status: 'active', smoothed, lowCount: 0, highCount: 0, dormantSinceMs: null },
      transition: record('dormant', 'active', 'reactivated', state.lowCount, highCount),
    };
  }
  if (
    state.dormantSinceMs !== null &&
    input.nowMs - state.dormantSinceMs > cfg.tRetireMs &&
    input.approveRetirement === true
  ) {
    return {
      state: { memoryId: state.memoryId, status: 'retired', smoothed, lowCount: 0, highCount: 0, dormantSinceMs: state.dormantSinceMs },
      transition: record('dormant', 'retired', 'retired', state.lowCount, highCount),
    };
  }
  return { state: { ...state, smoothed, highCount }, transition: null };
}

// ─── 6. Eviction (TraceRetain 2606.29178, OBLIVION 2604.00131) ───────────────

/** TraceRetain capacity K = 50 from the main experiments (2606.29178). */
export const DEFAULT_EVICTION_CAPACITY = 50;

/**
 * Default eviction weights. CHOSEN magnitudes (±1); only the signs follow
 * 2606.29178 (reward success/specificity/frequency, penalize age, gap,
 * redundancy).
 */
export const DEFAULT_EVICTION_WEIGHTS: Readonly<Record<string, number>> = Object.freeze({
  success: 1,
  specificity: 1,
  logAccessFrequency: 1,
  age: -1,
  lastAccessGap: -1,
  redundancy: -1,
});

/** Linear feature score s = Σ_k w_k·(features[k] ?? 0) over the weight keys. */
export function evictionScore(features: Readonly<Record<string, number>>, weights: Readonly<Record<string, number>>): number {
  let s = 0;
  for (const k of Object.keys(weights)) s += weights[k] * (features[k] ?? 0);
  return s;
}

/**
 * Select ids to evict so the bank fits capacity K. Returns [] at or under
 * capacity. Otherwise the unprotected items are sorted by score ascending
 * (ties: lower input index first) and the first (n − K) ids are returned,
 * or all unprotected ids if there are not enough. Protected (rule-typed)
 * items are never returned.
 * @throws RangeError if capacity is negative or not an integer.
 */
export function selectEvictions(
  items: readonly { id: string; features: Readonly<Record<string, number>>; protected?: boolean }[],
  capacity: number,
  weights: Readonly<Record<string, number>> = DEFAULT_EVICTION_WEIGHTS,
): string[] {
  if (!Number.isInteger(capacity) || capacity < 0) throw new RangeError('capacity must be a non-negative integer');
  if (items.length <= capacity) return [];
  const over = items.length - capacity;
  const candidates = items
    .map((it, index) => ({ id: it.id, index, score: evictionScore(it.features, weights), prot: it.protected === true }))
    .filter((c) => !c.prot);
  candidates.sort((a, b) => (a.score - b.score) || (a.index - b.index));
  return candidates.slice(0, over).map((c) => c.id);
}
