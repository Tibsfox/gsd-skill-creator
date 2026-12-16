/**
 * Acceptance gate: a paired, per-item decision on whether a change replaces
 * its incumbent, cheapest check first.
 *
 * New module. Nothing in the repository decides acceptance of a
 * self-modification from item-level pairs: src/ab-harness/stats.ts runs a
 * two-sided sign test with a mean-delta noise floor (ties as half-wins), and
 * src/ab-harness/anytime-valid-bridge.ts feeds clamped score deltas into the
 * shared e-process. This module sits above them in the self-improvement layer
 * and takes ItemScore pairs (built from ab-harness ABOutcome records by
 * toItemScores) to a GateDecision from src/self-improvement/types.ts.
 *
 * Rules and their sources:
 * - failToPass: PhysHow's physical fail-to-pass criterion (arXiv 2612.17324).
 *   Every probe must fail without the change (the zero-action check,
 *   J(s0, 0) = 0) and pass with it (J(s0, sigma) = 1), on at least five
 *   probes; one failing probe rejects (4 of 5 does not count).
 * - sageGate: SAGE (arXiv 2609.36043). Binary per item, wins w, regressions l,
 *   n_S items the incumbent solves, delta_lambda = w - lambda*l,
 *   rho = l/n_S (0 when n_S = 0), q_lambda = lambda/(1+lambda),
 *   p_lambda = Pr[Bin(m, q_lambda) >= w] with m = w + l and p_lambda = 1 when
 *   m = 0; commit iff delta_lambda > 0, p_lambda < alpha and rho <= tau, else
 *   abstain. At (lambda, alpha, tau) = (1, 1, 1) this is SkillOpt's g0
 *   ("commit iff w > l"); with lambda >= 1 every accepted edit is also
 *   accepted by g0. The paper requires lambda >= 1 and gives no defaults
 *   (lambda, alpha and tau are hand-tuned on held-out data); the defaults here
 *   are lambda = 1 (the paper's symmetric case), alpha = 0.05 (the value its
 *   worked example uses) and tau = 0.05 (chosen here, not from the paper).
 * - sageGate's rhoBase option (chosen here, not from the paper): 'solved'
 *   (the default) is the paper's rho = l/n_S. 'all' divides l by every
 *   paired item, rho = l/n. In SAGE, n_S counts the items the incumbent
 *   solves, which does not depend on the candidate. A caller with
 *   open-range scores that codes each pair by the sign of its difference
 *   (B above A a win, B below A a regression, equal a tie) has no such
 *   count: "solved by the incumbent" becomes "A >= B", so n_S = l + ties and
 *   rho = 1 whenever there is a regression and no tie, and the tau check
 *   turns into "zero regressions". The number of paired items is the only
 *   count left that the candidate does not move, so 'all' reads tau as the
 *   largest fraction of paired items the candidate may do worse on. Since
 *   n >= n_S, 'all' never abstains where 'solved' commits.
 * - paceTest: PACE (arXiv 2606.08106). Paired items, ties (equal scores)
 *   skipped, each discordant item updates wealth E <- E * (1 + bet*(2w - 1))
 *   from E0 = 1, commit at the first time E >= 1/alpha. bet must lie in
 *   [0, 1). Defaults bet = 0.5 and alpha = 0.05 are the paper's settings.
 *   Budget exhaustion is the caller's call: the test returns 'continue'.
 * - winnersCurse: the Gaussian selection model of arXiv 2610.09239.
 *   e^2 = v/n, e_eta^2 = vcc/n, sigma_w^2 = s^2 + e_eta^2,
 *   h2_w = s^2/sigma_w^2, expected overstatement (1 - h2_w)*sigma_w*kappa_K,
 *   and the winner's advantage over the generation mean shrunk by h2_w.
 * - Item validation (sageGate, paceTest, decideAcceptance): an item id listed
 *   more than once is not independent evidence, and a non-finite score was
 *   read one way by SAGE (NaN >= 1 is false: unsolved) and the other by PACE
 *   (1 > NaN is false: a loss). Every row of a repeated id and every row with
 *   a non-finite before or after is dropped rather than guessed, and the
 *   number of dropped item ids is reported in invalid, as toItemScores does
 *   for sessions. decideAcceptance drops an id that is bad in either items or
 *   sageItems from both, so SAGE and PACE read the same items.
 * - decideAcceptance: failToPass first, then SAGE and PACE together; a gate
 *   that cannot settle the question holds. arXiv 2610.21646 proves that no
 *   total computable gate is both sound and complete, so 'hold' is a normal
 *   outcome, not an error.
 * - decideAcceptance's candidates option divides both alphas by the number of
 *   candidates (Bonferroni). This correction is chosen here, not taken from a
 *   paper: arXiv 2610.09239 shows that nominal error rates of McNemar or PACE
 *   do not hold after best-of-K selection but prescribes no correction, and a
 *   union bound over K candidates does not repair reuse of the same items
 *   across generations.
 *
 * Reuse: the binomial tail uses binomialPmf, the means use mean and the
 * normal CDF uses standardNormalCdf from src/ab-harness/stats.ts. No pure
 * population-variance helper exists in src/, so popVariance is local. The shared e-process
 * (src/anytime-valid/e-process.ts, and the ab-harness bridge on top of it) is
 * not reused for PACE: its increment is exp(lambda*x - lambda^2/2) on bounded
 * observations (a Hoeffding martingale), not PACE's E*(1 + lambda*(2w - 1)) on
 * discordant pairs; it requires lambda > 0 where PACE allows lambda in [0, 1);
 * and the bridge does not skip ties. Eight straight wins at lambda = 0.5 give
 * exp(3) = 20.09 there and 1.5^8 = 25.63 under PACE, so it would not
 * reproduce the paper's wealth sequence. No betting-form e-process exists
 * elsewhere in src/, so the PACE update is written here.
 *
 * Pure: no IO, no clock, no randomness.
 *
 * @module self-improvement/acceptance-gate
 */

import { binomialPmf, mean, standardNormalCdf } from '../ab-harness/stats.js';
import type { GateDecision, ItemScore } from './types.js';

// ─── Pairing ─────────────────────────────────────────────────────────────────

/** One per-session score, the shape of ab-harness ABOutcome. */
export interface SessionOutcome {
  session: string;
  variant: 'A' | 'B';
  score: number;
}

/**
 * Item scores paired by session, with counts of what was left out.
 * It is an ItemScore[] and can be passed to the gate as is.
 */
export type PairedItemScores = ItemScore[] & {
  /** Sessions with only one side (A or B), dropped. */
  dropped: number;
  /** The dropped one-sided session ids, in first-appearance order. */
  droppedSessions: string[];
  /** Sessions with a repeated side or a non-finite score, dropped rather than guessed. */
  invalid: number;
};

/**
 * Pair A (before) and B (after) by session. Sessions keep the order in which
 * they first appear (PACE is sequential, so order is part of the input).
 * A session with only one side is dropped and counted in dropped; a session
 * with two scores for one side or a non-finite score is dropped and counted
 * in invalid.
 */
export function toItemScores(outcomes: readonly SessionOutcome[]): PairedItemScores {
  const bySession = new Map<string, { A: number[]; B: number[] }>();
  for (const o of outcomes) {
    let entry = bySession.get(o.session);
    if (!entry) {
      entry = { A: [], B: [] };
      bySession.set(o.session, entry);
    }
    entry[o.variant].push(o.score);
  }
  const items: ItemScore[] = [];
  const droppedSessions: string[] = [];
  let invalid = 0;
  for (const [session, { A, B }] of bySession) {
    if (A.length === 0 || B.length === 0) {
      droppedSessions.push(session);
      continue;
    }
    if (A.length > 1 || B.length > 1 || !Number.isFinite(A[0]!) || !Number.isFinite(B[0]!)) {
      invalid += 1;
      continue;
    }
    items.push({ itemId: session, before: A[0]!, after: B[0]! });
  }
  return Object.assign(items, { dropped: droppedSessions.length, droppedSessions, invalid });
}

// ─── Fail-to-pass (arXiv 2612.17324) ─────────────────────────────────────────

export interface FailToPassProbe {
  itemId: string;
  scoreWithout: number;
  scoreWith: number;
}

export interface FailToPassOptions {
  /** A pass is score >= passThreshold. Default 1 (binary scores). */
  passThreshold?: number;
  /** Minimum number of distinct probes. Default 5 (PhysHow checks five scenes). */
  minCases?: number;
}

export interface FailToPassResult {
  ok: boolean;
  reasons: string[];
  /** Distinct probe ids seen. */
  cases: number;
}

export const FAIL_TO_PASS_DEFAULTS = Object.freeze({ passThreshold: 1, minCases: 5 });

/**
 * PhysHow's fail-to-pass check (arXiv 2612.17324): every probe must fail
 * without the change (scoreWithout < passThreshold, the zero-action check)
 * and pass with it (scoreWith >= passThreshold), on at least minCases
 * distinct probes. A single failing probe rejects.
 */
export function failToPass(
  probes: readonly FailToPassProbe[],
  opts: FailToPassOptions = {},
): FailToPassResult {
  const passThreshold = opts.passThreshold ?? FAIL_TO_PASS_DEFAULTS.passThreshold;
  const minCases = opts.minCases ?? FAIL_TO_PASS_DEFAULTS.minCases;
  if (!Number.isFinite(passThreshold)) {
    throw new RangeError('failToPass: passThreshold must be finite, got ' + passThreshold);
  }
  if (!Number.isInteger(minCases) || minCases < 1) {
    throw new RangeError('failToPass: minCases must be an integer >= 1, got ' + minCases);
  }
  const reasons: string[] = [];
  const passive: string[] = [];
  const unsolved: string[] = [];
  const ids = new Set<string>();
  for (const p of probes) {
    ids.add(p.itemId);
    // A NaN score fails both comparisons: it is neither a clean fail nor a pass.
    if (!(p.scoreWithout < passThreshold)) passive.push(p.itemId);
    if (!(p.scoreWith >= passThreshold)) unsolved.push(p.itemId);
  }
  const cases = ids.size;
  if (cases < minCases) {
    reasons.push('Only ' + cases + ' distinct probes were given; at least ' + minCases + ' are required.');
  }
  if (passive.length > 0) {
    reasons.push(
      passive.length + ' probes already pass without the change (score >= ' + passThreshold +
        '), so they cannot show the change works: ' + passive.join(', ') + '.',
    );
  }
  if (unsolved.length > 0) {
    reasons.push(
      unsolved.length + ' probes still fail with the change (score < ' + passThreshold + '): ' +
        unsolved.join(', ') + '.',
    );
  }
  const ok = reasons.length === 0;
  if (ok) {
    reasons.push(
      'All ' + cases + ' probes fail without the change and pass with it (threshold ' + passThreshold +
        ', minimum ' + minCases + ').',
    );
  }
  return { ok, reasons, cases };
}

// ─── SAGE (arXiv 2609.36043) ─────────────────────────────────────────────────

export interface SageOptions {
  /** Regression penalty, >= 1. Default 1 (symmetric). */
  lambda?: number;
  /** Significance level in (0, 1]. Default 0.05. */
  alpha?: number;
  /** Cap on the regression fraction rho, in [0, 1]. Default 0.05. */
  tau?: number;
  /** An item is solved when score >= passThreshold. Default 1 (binary scores). */
  passThreshold?: number;
  /**
   * Denominator of rho. 'solved' (default): n_S, the items the incumbent
   * solves (arXiv 2609.36043). 'all': every paired item, for callers whose
   * "solved by the incumbent" depends on the candidate (open-range scores
   * coded by the sign of the paired difference; see the module header).
   */
  rhoBase?: 'solved' | 'all';
}

export interface SageResult {
  decision: 'commit' | 'abstain';
  /** Items the candidate solves and the incumbent does not. */
  w: number;
  /** Items the incumbent solves and the candidate does not. */
  l: number;
  /** Discordant items, w + l. */
  m: number;
  /** Items the incumbent solves (n_S). */
  nSolved: number;
  /** Items scored, after invalid ones were dropped. */
  n: number;
  deltaLambda: number;
  /** l / nSolved ('solved') or l / n ('all'); 0 when that denominator is 0. */
  rho: number;
  /** Which denominator rho used. */
  rhoBase: 'solved' | 'all';
  pLambda: number;
  qLambda: number;
  /** Item ids dropped before scoring: listed more than once, or with a non-finite score. */
  invalid: number;
}

export const SAGE_DEFAULTS = Object.freeze({
  lambda: 1,
  alpha: 0.05,
  tau: 0.05,
  passThreshold: 1,
  rhoBase: 'solved' as 'solved' | 'all',
});

function resolveSage(opts: SageOptions = {}): Required<SageOptions> {
  const lambda = opts.lambda ?? SAGE_DEFAULTS.lambda;
  const alpha = opts.alpha ?? SAGE_DEFAULTS.alpha;
  const tau = opts.tau ?? SAGE_DEFAULTS.tau;
  const passThreshold = opts.passThreshold ?? SAGE_DEFAULTS.passThreshold;
  const rhoBase = opts.rhoBase ?? SAGE_DEFAULTS.rhoBase;
  if (!Number.isFinite(lambda) || lambda < 1) {
    throw new RangeError('sageGate: lambda must be finite and >= 1 (arXiv 2609.36043), got ' + lambda);
  }
  if (!(alpha > 0 && alpha <= 1)) {
    throw new RangeError('sageGate: alpha must be in (0, 1], got ' + alpha);
  }
  if (!(tau >= 0 && tau <= 1)) {
    throw new RangeError('sageGate: tau must be in [0, 1], got ' + tau);
  }
  if (!Number.isFinite(passThreshold)) {
    throw new RangeError('sageGate: passThreshold must be finite, got ' + passThreshold);
  }
  if (rhoBase !== 'solved' && rhoBase !== 'all') {
    throw new RangeError("sageGate: rhoBase must be 'solved' or 'all', got " + String(rhoBase));
  }
  return { lambda, alpha, tau, passThreshold, rhoBase };
}

// ─── Item validation ─────────────────────────────────────────────────────────

/** Ids listed more than once or with a non-finite before or after. */
function badItemIds(items: readonly ItemScore[]): Set<string> {
  const seen = new Set<string>();
  const bad = new Set<string>();
  for (const it of items) {
    if (seen.has(it.itemId)) bad.add(it.itemId);
    else seen.add(it.itemId);
    if (!Number.isFinite(it.before) || !Number.isFinite(it.after)) bad.add(it.itemId);
  }
  return bad;
}

/** The items whose id is not in bad, in their order. */
function withoutIds(items: readonly ItemScore[], bad: ReadonlySet<string>): ItemScore[] {
  return bad.size === 0 ? [...items] : items.filter((it) => !bad.has(it.itemId));
}

/** Upper binomial tail Pr[Bin(m, q) >= w], summed term by term so small tails keep their precision. */
function binomialUpperTail(w: number, m: number, q: number): number {
  if (w <= 0) return 1;
  if (w > m) return 0;
  let sum = 0;
  for (let i = w; i <= m; i++) sum += binomialPmf(i, m, q);
  return Math.min(1, Math.max(0, sum));
}

/**
 * SAGE's statistical acceptance gate (arXiv 2609.36043), binary per item.
 * Commit iff delta_lambda > 0, p_lambda < alpha and rho <= tau; else abstain.
 * Rows of a repeated item id and rows with a non-finite score are dropped
 * first and their ids counted in invalid.
 */
export function sageGate(items: readonly ItemScore[], opts: SageOptions = {}): SageResult {
  const { lambda, alpha, tau, passThreshold, rhoBase } = resolveSage(opts);
  const bad = badItemIds(items);
  const valid = withoutIds(items, bad);
  let w = 0;
  let l = 0;
  let nSolved = 0;
  for (const it of valid) {
    const solvedBefore = it.before >= passThreshold;
    const solvedAfter = it.after >= passThreshold;
    if (solvedBefore) nSolved += 1;
    if (solvedAfter && !solvedBefore) w += 1;
    if (solvedBefore && !solvedAfter) l += 1;
  }
  const m = w + l;
  const n = valid.length;
  const deltaLambda = w - lambda * l;
  const rhoDen = rhoBase === 'all' ? n : nSolved;
  const rho = rhoDen > 0 ? l / rhoDen : 0;
  const qLambda = lambda / (1 + lambda);
  const pLambda = m === 0 ? 1 : binomialUpperTail(w, m, qLambda);
  const decision = deltaLambda > 0 && pLambda < alpha && rho <= tau ? 'commit' : 'abstain';
  return { decision, w, l, m, nSolved, n, deltaLambda, rho, rhoBase, pLambda, qLambda, invalid: bad.size };
}

// ─── PACE (arXiv 2606.08106) ─────────────────────────────────────────────────

export interface PaceOptions {
  /** Per-decision false-commit bound, in (0, 1). Default 0.05. */
  alpha?: number;
  /** Fraction of wealth bet on each discordant item, in [0, 1). Default 0.5. */
  bet?: number;
}

export interface PaceResult {
  decision: 'commit' | 'continue';
  /** Wealth at the stopping time: the first crossing, or the end of the items. */
  wealth: number;
  /** Discordant items consumed up to the stopping time. */
  discordant: number;
  /** 1/alpha. */
  threshold: number;
  /** Items consumed up to the stopping time, ties included (invalid items are not counted). */
  itemsUsed: number;
  /** Item ids dropped before betting: listed more than once, or with a non-finite score. */
  invalid: number;
}

export const PACE_DEFAULTS = Object.freeze({ alpha: 0.05, bet: 0.5 });

function resolvePace(opts: PaceOptions = {}): Required<PaceOptions> {
  const alpha = opts.alpha ?? PACE_DEFAULTS.alpha;
  const bet = opts.bet ?? PACE_DEFAULTS.bet;
  if (!(alpha > 0 && alpha < 1)) {
    throw new RangeError('paceTest: alpha must be in (0, 1), got ' + alpha);
  }
  if (!(bet >= 0 && bet < 1)) {
    throw new RangeError('paceTest: bet must be in [0, 1) (arXiv 2606.08106), got ' + bet);
  }
  return { alpha, bet };
}

/**
 * PACE's anytime-valid paired test (arXiv 2606.08106). Items are read in
 * order; an item with after === before is a tie and is skipped; otherwise
 * w = 1 when after > before and w = 0 when after < before (binary
 * correctness, or a pairwise preference for graded scores), and wealth
 * becomes E * (1 + bet*(2w - 1)). The test commits at the first item where
 * E >= 1/alpha and stops there (optional stopping keeps the alpha bound);
 * if the items run out first it returns 'continue'. Rows of a repeated item
 * id and rows with a non-finite score are dropped first (the rest keep their
 * order) and their ids counted in invalid.
 */
export function paceTest(items: readonly ItemScore[], opts: PaceOptions = {}): PaceResult {
  const { alpha, bet } = resolvePace(opts);
  const bad = badItemIds(items);
  const invalid = bad.size;
  const threshold = 1 / alpha;
  let wealth = 1;
  let discordant = 0;
  let itemsUsed = 0;
  for (const it of withoutIds(items, bad)) {
    itemsUsed += 1;
    if (it.after === it.before) continue;
    const win = it.after > it.before ? 1 : 0;
    wealth *= 1 + bet * (2 * win - 1);
    discordant += 1;
    if (wealth >= threshold) {
      return { decision: 'commit', wealth, discordant, threshold, itemsUsed, invalid };
    }
  }
  return { decision: 'continue', wealth, discordant, threshold, itemsUsed, invalid };
}

// ─── Winner's curse (arXiv 2610.09239) ───────────────────────────────────────

/**
 * kappa_K: expected maximum of K iid standard normals,
 * integral of x * K * phi(x) * Phi(x)^(K-1) dx, by Simpson's rule on [-12, 12].
 * kappa_1 = 0; arXiv 2610.09239 gives kappa_4 about 1.03 and kappa_16 about 1.77.
 */
export function expectedMaxStdNormal(k: number): number {
  if (!Number.isInteger(k) || k < 1) {
    throw new RangeError('expectedMaxStdNormal: K must be an integer >= 1, got ' + k);
  }
  if (k === 1) return 0;
  const lo = -12;
  const hi = 12;
  const steps = 4800; // even, h = 0.005
  const h = (hi - lo) / steps;
  const invSqrt2Pi = 1 / Math.sqrt(2 * Math.PI);
  const f = (x: number): number =>
    x * k * invSqrt2Pi * Math.exp(-0.5 * x * x) * Math.pow(standardNormalCdf(x), k - 1);
  let sum = f(lo) + f(hi);
  for (let i = 1; i < steps; i++) {
    sum += (i % 2 === 1 ? 4 : 2) * f(lo + i * h);
  }
  return (sum * h) / 3;
}

export interface WinnersCurseResult {
  /** Index of the best-measured candidate (lowest index on a tie). */
  best: number;
  /** The winner's measured mean gain against the incumbent. */
  measuredGain: number;
  /** generationMean + h2w * (measuredGain - generationMean). */
  shrunkGain: number;
  h2w: number;
  sigmaW: number;
  kappaK: number;
  /** Mean of the K measured gains (mbar). */
  generationMean: number;
  /** Total measurement error variance e^2 = v/n. */
  e2: number;
  /** Idiosyncratic error variance e_eta^2 = vcc/n. */
  eEta2: number;
  /** Variance of the true effects, s^2 (floored at 0). */
  s2: number;
  /** (1 - h2w) * sigmaW * kappaK: the expected overstatement on a fresh selection set. */
  expectedOverstatement: number;
}

function popVariance(xs: readonly number[]): number {
  const n = xs.length;
  let s = 0;
  let s2 = 0;
  for (const x of xs) {
    s += x;
    s2 += x * x;
  }
  const mu = s / n;
  return Math.max(0, s2 / n - mu * mu);
}

/**
 * Winner's curse of best-of-K selection (arXiv 2610.09239). Each row holds
 * one candidate's per-item deltas against the incumbent on the same n items.
 * v is the mean over candidates of the per-item variance q - Delta^2, vcc is
 * half the mean over candidate pairs of the per-item variance of their
 * difference, e^2 = v/n, e_eta^2 = vcc/n, s^2 = max(0, between-candidate
 * sample variance of the means - e_eta^2), sigma_w^2 = s^2 + e_eta^2,
 * h2_w = s^2/sigma_w^2. With K = 1 there is no selection: h2w = 1,
 * kappa_1 = 0 and the noise terms that need two candidates are 0.
 */
export function winnersCurse(candidateDeltas: readonly (readonly number[])[]): WinnersCurseResult {
  const k = candidateDeltas.length;
  if (k < 1) throw new RangeError('winnersCurse: need at least one candidate');
  const n = candidateDeltas[0]!.length;
  if (n < 1) throw new RangeError('winnersCurse: need at least one item per candidate');
  for (const row of candidateDeltas) {
    if (row.length !== n) {
      throw new RangeError('winnersCurse: every candidate must be measured on the same ' + n + ' items');
    }
    for (const d of row) {
      if (!Number.isFinite(d)) throw new RangeError('winnersCurse: per-item deltas must be finite');
    }
  }
  const means = candidateDeltas.map((row) => mean(row));
  let best = 0;
  for (let i = 1; i < k; i++) if (means[i]! > means[best]!) best = i;
  const measuredGain = means[best]!;
  const generationMean = mean(means);
  const v = candidateDeltas.reduce((acc, row) => acc + popVariance(row), 0) / k;
  const e2 = v / n;

  if (k === 1) {
    return {
      best, measuredGain, shrunkGain: measuredGain, h2w: 1, sigmaW: 0, kappaK: 0,
      generationMean, e2, eEta2: 0, s2: 0, expectedOverstatement: 0,
    };
  }

  let pairVar = 0;
  let pairs = 0;
  for (let i = 0; i < k; i++) {
    for (let j = i + 1; j < k; j++) {
      const a = candidateDeltas[i]!;
      const b = candidateDeltas[j]!;
      pairVar += popVariance(a.map((x, t) => x - b[t]!));
      pairs += 1;
    }
  }
  const vcc = 0.5 * (pairVar / pairs);
  const eEta2 = vcc / n;
  let ss = 0;
  for (const mu of means) ss += (mu - generationMean) ** 2;
  const betweenVar = ss / (k - 1);
  const s2 = Math.max(0, betweenVar - eEta2);
  const sigmaW2 = s2 + eEta2;
  // No spread and no idiosyncratic noise: measurement is exact, nothing to shrink.
  const h2w = sigmaW2 > 0 ? s2 / sigmaW2 : 1;
  const sigmaW = Math.sqrt(sigmaW2);
  const kappaK = expectedMaxStdNormal(k);
  const shrunkGain = generationMean + h2w * (measuredGain - generationMean);
  return {
    best, measuredGain, shrunkGain, h2w, sigmaW, kappaK, generationMean, e2, eEta2, s2,
    expectedOverstatement: (1 - h2w) * sigmaW * kappaK,
  };
}

// ─── The gate ────────────────────────────────────────────────────────────────

export interface AcceptanceOptions {
  /** Fail-to-pass probes; when given, a failed check rejects before anything else. */
  failToPass?: FailToPassOptions & { probes: readonly FailToPassProbe[] };
  sage?: SageOptions;
  pace?: PaceOptions;
  /**
   * How many candidates the change was picked from on the same items
   * (default 1). Both alphas are divided by it (Bonferroni). The correction
   * is chosen here, motivated by arXiv 2610.09239 (nominal error rates do not
   * hold after best-of-K selection); the paper does not prescribe it.
   */
  candidates?: number;
  /**
   * Items SAGE scores instead of items (PACE still reads items). For a caller
   * whose scores are open-range and that has already turned each pair into a
   * binary win, regression or tie (SAGE needs a binary verifier, 2609.36043).
   * Must hold the same item ids as items. Such a caller should also set
   * sage.rhoBase to 'all' (see the module header): under that coding the
   * incumbent "solves" exactly the items where the candidate does not win.
   */
  sageItems?: readonly ItemScore[];
}

export interface AcceptanceResult {
  decision: GateDecision;
  reasons: string[];
  sage: SageResult;
  pace: PaceResult;
  failToPass?: FailToPassResult;
  /** The alphas actually used, after the multiplicity correction. */
  alpha: { sage: number; pace: number };
  /**
   * Item ids dropped from both SAGE and PACE: listed more than once, or with
   * a non-finite score, in items or in sageItems. sage.invalid and
   * pace.invalid carry the same count.
   */
  invalid: number;
}

function fmt(x: number): string {
  if (!Number.isFinite(x)) return String(x);
  return String(Number(x.toPrecision(4)));
}

/**
 * Decide on one change from its paired item scores.
 * Order: a failed failToPass (when probes are given) rejects; SAGE commit and
 * PACE commit commit; SAGE abstain with l > lambda*w and rho > tau rejects;
 * anything else holds. First, an item id that is listed more than once or
 * has a non-finite score in items or in sageItems is dropped from both
 * lists (counted in invalid, with a reason line when there are any), so
 * that SAGE and PACE read the same items.
 */
export function decideAcceptance(
  items: readonly ItemScore[],
  opts: AcceptanceOptions = {},
): AcceptanceResult {
  const candidates = opts.candidates ?? 1;
  if (!Number.isInteger(candidates) || candidates < 1) {
    throw new RangeError('decideAcceptance: candidates must be an integer >= 1, got ' + candidates);
  }
  const sageOpts = resolveSage(opts.sage);
  const paceOpts = resolvePace(opts.pace);
  const alpha = { sage: sageOpts.alpha / candidates, pace: paceOpts.alpha / candidates };
  const reasons: string[] = [];

  let ftp: FailToPassResult | undefined;
  if (opts.failToPass) {
    const { probes, ...ftpOpts } = opts.failToPass;
    ftp = failToPass(probes, ftpOpts);
  }

  const bad = badItemIds(items);
  if (opts.sageItems) for (const id of badItemIds(opts.sageItems)) bad.add(id);
  const invalid = bad.size;
  const paceItems = withoutIds(items, bad);
  const sageInput = opts.sageItems ? withoutIds(opts.sageItems, bad) : paceItems;
  const sage: SageResult = { ...sageGate(sageInput, { ...sageOpts, alpha: alpha.sage }), invalid };
  const pace: PaceResult = { ...paceTest(paceItems, { ...paceOpts, alpha: alpha.pace }), invalid };

  if (candidates > 1) {
    reasons.push(
      'The change was picked from ' + candidates + ' candidates, so both alphas are divided by ' +
        candidates + ' (SAGE ' + fmt(alpha.sage) + ', PACE ' + fmt(alpha.pace) + ').',
    );
  }
  if (invalid > 0) {
    reasons.push(
      (invalid === 1 ? '1 item was' : invalid + ' items were') + ' left out: an item id listed more than once ' +
        'or a non-finite score (in items or sageItems). A repeated item is not independent evidence.',
    );
  }
  if (ftp) {
    for (const r of ftp.reasons) reasons.push('Fail-to-pass: ' + r);
  }
  const rhoDen = sage.rhoBase === 'all' ? sage.n : sage.nSolved;
  reasons.push(
    'SAGE: ' + sage.w + ' wins and ' + sage.l + ' regressions over ' + sage.m + ' discordant items; ' +
      'delta_lambda = ' + sage.w + ' - ' + fmt(sageOpts.lambda) + '*' + sage.l + ' = ' + fmt(sage.deltaLambda) +
      '; p_lambda = ' + fmt(sage.pLambda) + ' against alpha ' + fmt(alpha.sage) +
      '; rho = ' + sage.l + '/' + rhoDen + ' = ' + fmt(sage.rho) +
      (sage.rhoBase === 'all' ? ' (regressions over all paired items)' : '') + ' against tau ' + fmt(sageOpts.tau) +
      '; SAGE says ' + sage.decision + '.',
  );
  reasons.push(
    'PACE: wealth ' + fmt(pace.wealth) + ' after ' + pace.discordant + ' discordant items against threshold ' +
      fmt(pace.threshold) + ' (bet ' + fmt(paceOpts.bet) + '); PACE says ' + pace.decision + '.',
  );

  let decision: GateDecision;
  if (ftp && !ftp.ok) {
    decision = 'reject';
    reasons.push('Rejected: the change does not pass the fail-to-pass check.');
  } else if (sage.decision === 'commit' && pace.decision === 'commit') {
    decision = 'commit';
    reasons.push('Committed: SAGE and PACE both accept the change.');
  } else if (
    sage.decision === 'abstain' &&
    sage.l > sageOpts.lambda * sage.w &&
    sage.rho > sageOpts.tau
  ) {
    decision = 'reject';
    reasons.push(
      'Rejected: ' + sage.l + ' regressions exceed ' + fmt(sageOpts.lambda) + ' times ' + sage.w +
        ' wins and the regression fraction ' + fmt(sage.rho) + ' exceeds tau ' + fmt(sageOpts.tau) + '.',
    );
  } else {
    decision = 'hold';
    reasons.push('Held: the evidence does not settle the change either way.');
  }

  const result: AcceptanceResult = { decision, reasons, sage, pace, alpha, invalid };
  if (ftp) result.failToPass = ftp;
  return result;
}
