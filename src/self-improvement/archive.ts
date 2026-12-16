/**
 * Archive parent selection: which archived variants of a target to extend
 * next. Pure weights over attempt-ledger records; the caller supplies the
 * uniform draw.
 *
 * New module beside attempt-ledger.ts: the ledger stores attempts, this
 * module ranks them as parents. Nothing in the repository selected parents
 * from an archive before. It reuses jaccard() from
 * src/dream/finding-identity.ts rather than defining it again. sigmoid() is
 * local: src/learnable-k_h is the parked control-theory island and must stay
 * unreachable from production (tests/integration/learning-substrate-parked).
 *
 * Rules and their sources:
 * - dgmParentWeights: Darwin Godel Machine parent selection
 *   (arXiv 2505.22954): s_i = 1/(1+exp(-lambda*(alpha_i - alpha_0))),
 *   h_i = 1/(1+n_i) with n_i the number of functioning children,
 *   w_i = s_i*h_i, p_i = w_i / sum_j w_j, lambda = 10, alpha_0 = 0.5. The
 *   eligible set is the agents with alpha_i < 1, so a perfect score is never
 *   drawn (excludePerfect, on by default), not even when every agent is
 *   perfect (then nothing is eligible); every eligible agent keeps p_i > 0.
 * - structuralNovelty / structuralNoveltyFacets: ASGM's structural novelty
 *   (arXiv 2612.12732, Eq. 5): a fingerprint of three sets (role set,
 *   role-tool grants, observed role transitions); distance is the mean
 *   Jaccard distance over the sets, and novelty is the distance to the
 *   nearest other node. With one flat set this is 1 - max Jaccard similarity.
 * - asgmAnchorWeights: ASGM anchor sampling (arXiv 2612.12732, Eq. 6):
 *   w_n = sigma(10*(a_n - 0.5))/(1 + c_n) * (1 + lambda*nu_n). The paper does
 *   not report lambda (only lambda = 0, in its no-novelty ablation); the
 *   default here, DEFAULT_NOVELTY_WEIGHT = 1, is CHOSEN, not from the paper.
 * - cladeMetaproductivity: the Huxley-Godel Machine estimate
 *   (arXiv 2510.21614): CMP_hat(a) = nC_success(a)/(nC_success(a) +
 *   nC_failure(a)), counts pooled over the clade C(a), which holds a and all
 *   its descendants; equivalently an evaluation-count-weighted mean of the
 *   node means. Nodes carry a score (a success rate) and an optional
 *   evaluation count; without counts every node weighs 1.
 * - Every validated child stays in the archive, scored below its parent or
 *   not (arXiv 2505.22954, 2612.12732, 2608.07545), so steppingStones ranks
 *   all scored, non-failed, non-rejected attempts of a target.
 *
 * Scores are success rates on a 0-1 scale; values outside [0, 1] are clamped.
 *
 * Pure: no file system, no network, no clock, no randomness.
 *
 * @module self-improvement/archive
 * @see arXiv 2505.22954, 2612.12732, 2510.21614, 2608.07545
 */

import { jaccard } from '../dream/finding-identity.js';
import { childrenCount, sameTarget } from './attempt-ledger.js';
import type { AttemptRecord, ImprovementTarget } from './types.js';

/**
 * Numerically stable logistic function: 1 / (1 + exp(-z)) for z >= 0 and
 * exp(z) / (1 + exp(z)) for z < 0. +Infinity gives 1, -Infinity 0, NaN 0.5.
 */
function sigmoid(z: number): number {
  if (!Number.isFinite(z)) {
    if (z === Infinity) return 1;
    if (z === -Infinity) return 0;
    return 0.5;
  }
  if (z >= 0) return 1 / (1 + Math.exp(-z));
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

/** DGM sigmoid sharpness (arXiv 2505.22954). */
export const DGM_LAMBDA = 10;
/** DGM sigmoid midpoint accuracy (arXiv 2505.22954). */
export const DGM_ALPHA0 = 0.5;
/** CHOSEN: ASGM's novelty weight lambda is not reported in arXiv 2612.12732; 1 lets novelty at most double a weight. */
export const DEFAULT_NOVELTY_WEIGHT = 1;

function clamp01(x: number): number {
  if (!Number.isFinite(x)) return x === Infinity ? 1 : 0;
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

function nonNegative(x: number): number {
  return Number.isFinite(x) && x > 0 ? x : 0;
}

/** Normalise to sum 1; when every weight is zero, uniform. */
function normalise<T extends { id: string }>(nodes: readonly T[], raw: readonly number[]): { id: string; weight: number }[] {
  const total = raw.reduce((a, b) => a + b, 0);
  if (!(total > 0)) return nodes.map((n) => ({ id: n.id, weight: 1 / nodes.length }));
  return nodes.map((n, i) => ({ id: n.id, weight: raw[i]! / total }));
}

/**
 * DGM parent weights (arXiv 2505.22954), normalised to sum 1 over the
 * eligible nodes: w_i proportional to sigmoid(lambda*(score_i - alpha0)) /
 * (1 + children_i). Scores are clamped to [0, 1]; a negative or non-finite
 * child count is 0. With excludePerfect (default true) the eligible set is
 * DGM's alpha_i < 1: a node whose clamped score is 1 always gets weight 0,
 * and when every node is perfect the eligible set is empty and every weight
 * is 0 (no parent can be drawn). Without excludePerfect every node is
 * eligible. When every eligible raw weight is zero (an extreme lambda, say)
 * the eligible nodes share the weight uniformly; an ineligible node never
 * gets any.
 */
export function dgmParentWeights(
  nodes: readonly { id: string; score: number; children: number }[],
  opts: { lambda?: number; alpha0?: number; excludePerfect?: boolean } = {},
): { id: string; weight: number }[] {
  const lambda = opts.lambda ?? DGM_LAMBDA;
  const alpha0 = opts.alpha0 ?? DGM_ALPHA0;
  const excludePerfect = opts.excludePerfect ?? true;
  const eligible = nodes.map((n) => !(excludePerfect && clamp01(n.score) >= 1));
  const pool = nodes.filter((_, i) => eligible[i]);
  const weights = normalise(
    pool,
    pool.map((n) => sigmoid(lambda * (clamp01(n.score) - alpha0)) / (1 + nonNegative(n.children))),
  );
  let j = 0;
  return nodes.map((n, i) => (eligible[i] ? { id: n.id, weight: weights[j++]!.weight } : { id: n.id, weight: 0 }));
}

/** Jaccard similarity with two empty sets counted as identical (finding-identity's jaccard gives 0 there). */
function similarity(a: readonly string[], b: readonly string[]): number {
  if (a.length === 0 && b.length === 0) return 1;
  return jaccard(a, b);
}

/**
 * ASGM structural novelty for a one-set fingerprint (arXiv 2612.12732):
 * 1 - max Jaccard similarity to the others, in [0, 1]; 1 when there are no
 * others. The caller leaves the node itself out of `others`.
 */
export function structuralNovelty(fp: readonly string[], others: readonly (readonly string[])[]): number {
  if (others.length === 0) return 1;
  let best = 0;
  for (const o of others) best = Math.max(best, similarity(fp, o));
  return clamp01(1 - best);
}

/**
 * ASGM structural novelty over a multi-set fingerprint (arXiv 2612.12732,
 * Eq. 5), e.g. [roles, role-tool grants, role transitions]: the distance to
 * another node is the mean Jaccard distance over the facets, and novelty is
 * the distance to the nearest other node; 1 when there are no others. A
 * facet missing on one side counts as an empty set. The caller leaves the
 * node itself out of `others`.
 */
export function structuralNoveltyFacets(
  fp: readonly (readonly string[])[],
  others: readonly (readonly (readonly string[])[])[],
): number {
  if (others.length === 0) return 1;
  let nearest = 1;
  for (const o of others) {
    const facets = Math.max(fp.length, o.length);
    if (facets === 0) return 0;
    let sum = 0;
    for (let i = 0; i < facets; i++) sum += 1 - similarity(fp[i] ?? [], o[i] ?? []);
    nearest = Math.min(nearest, sum / facets);
  }
  return clamp01(nearest);
}

/**
 * ASGM anchor weights (arXiv 2612.12732, Eq. 6), normalised to sum 1:
 * w_n proportional to sigma(10*(a_n - 0.5)) / (1 + c_n) * (1 + lambda*nu_n).
 * Scores and novelty are clamped to [0, 1]; noveltyWeight (lambda) defaults
 * to DEFAULT_NOVELTY_WEIGHT (CHOSEN; the paper does not report it) and a
 * negative or non-finite value is read as 0. All-zero weights fall back to
 * uniform. With noveltyWeight 0 this equals dgmParentWeights with
 * excludePerfect off.
 */
export function asgmAnchorWeights(
  nodes: readonly { id: string; score: number; children: number; novelty: number }[],
  opts: { noveltyWeight?: number } = {},
): { id: string; weight: number }[] {
  const lam = nonNegative(opts.noveltyWeight ?? DEFAULT_NOVELTY_WEIGHT);
  const raw = nodes.map((n) => (sigmoid(10 * (clamp01(n.score) - 0.5)) / (1 + nonNegative(n.children))) * (1 + lam * clamp01(n.novelty)));
  return normalise(nodes, raw);
}

/**
 * HGM clade-metaproductivity estimate (arXiv 2510.21614): the pooled success
 * rate over the clade of `id` (the node and all its descendants),
 * sum(score_i * n_i) / sum(n_i) with n_i = evaluations_i (1 when absent).
 * When score_i = n_success_i / n_i this is nC_success / (nC_success +
 * nC_failure). A leaf's clade is the leaf alone, so its estimate is its own
 * score. NaN for an unknown id or a clade with no evaluations. Scores are
 * clamped to [0, 1]; a node with a non-finite score is left out. A parentId
 * cycle cannot loop (visited set).
 */
export function cladeMetaproductivity(
  nodes: readonly { id: string; parentId: string | null; score: number; evaluations?: number }[],
  id: string,
): number {
  const byId = new Map<string, (typeof nodes)[number]>();
  const kids = new Map<string, string[]>();
  for (const n of nodes) {
    if (byId.has(n.id)) continue;
    byId.set(n.id, n);
    if (n.parentId !== null) {
      const list = kids.get(n.parentId) ?? [];
      list.push(n.id);
      kids.set(n.parentId, list);
    }
  }
  if (!byId.has(id)) return NaN;
  let num = 0, den = 0;
  const visited = new Set<string>([id]);
  const queue = [id];
  while (queue.length > 0) {
    const cur = byId.get(queue.shift()!)!;
    if (Number.isFinite(cur.score)) {
      const w = cur.evaluations === undefined ? 1 : nonNegative(cur.evaluations);
      num += clamp01(cur.score) * w;
      den += w;
    }
    for (const k of kids.get(cur.id) ?? []) {
      if (visited.has(k)) continue;
      visited.add(k);
      queue.push(k);
    }
  }
  return den > 0 ? num / den : NaN;
}

/**
 * Draw one id by inverse CDF with u in [0, 1) supplied by the caller (pure).
 * Weights need not be normalised; negative or non-finite weights count as 0
 * and a zero-weight entry is never returned unless every weight is zero, in
 * which case the draw is uniform. u is clamped into [0, 1). Throws on an
 * empty list or a non-finite u.
 */
export function selectParent(weights: readonly { id: string; weight: number }[], u: number): string {
  if (weights.length === 0) throw new Error('selectParent: no candidates');
  if (!Number.isFinite(u)) throw new Error('selectParent: u must be a finite number in [0, 1)');
  const uu = u < 0 ? 0 : u >= 1 ? 1 - Number.EPSILON : u;
  const w = weights.map((x) => nonNegative(x.weight));
  const total = w.reduce((a, b) => a + b, 0);
  if (!(total > 0)) return weights[Math.min(weights.length - 1, Math.floor(uu * weights.length))]!.id;
  const t = uu * total;
  let acc = 0;
  let lastPositive = -1;
  for (let i = 0; i < w.length; i++) {
    if (w[i]! <= 0) continue;
    lastPositive = i;
    acc += w[i]!;
    if (t < acc) return weights[i]!.id;
  }
  return weights[lastPositive]!.id;
}

/** Outcomes whose attempts are not archived variants: the attempt broke or was refused. */
const NOT_ARCHIVED = new Set(['FAILED', 'REJECTED']);

/**
 * Stepping stones of a target: the archived variants to extend next. Nodes
 * are that target's attempts with a finite scoreAfter whose outcome is not
 * FAILED or REJECTED (first record per id); children counts only those
 * functioning children (not FAILED or REJECTED, scored or not), as DGM's
 * n_i counts children that kept working (arXiv 2505.22954). Weighted by
 * dgmParentWeights; returns the top k by weight (ties in file order),
 * leaving out zero-weight nodes, so with excludePerfect (default) a perfect
 * score never comes back and an archive of only perfect variants gives no
 * stones. score is the raw scoreAfter.
 */
export function steppingStones(
  records: readonly AttemptRecord[],
  target: Pick<ImprovementTarget, 'kind' | 'name'>,
  k: number,
  opts: { lambda?: number; alpha0?: number; excludePerfect?: boolean } = {},
): { id: string; weight: number; score: number; children: number }[] {
  const functioning = records.filter((r) => sameTarget(r.target, target) && !NOT_ARCHIVED.has(r.outcome));
  const kids = childrenCount(functioning);
  const seen = new Set<string>();
  const nodes: { id: string; score: number; children: number }[] = [];
  for (const r of functioning) {
    if (seen.has(r.id) || typeof r.scoreAfter !== 'number' || !Number.isFinite(r.scoreAfter)) continue;
    seen.add(r.id);
    nodes.push({ id: r.id, score: r.scoreAfter, children: kids.get(r.id) ?? 0 });
  }
  const weights = dgmParentWeights(nodes, opts);
  const ranked = nodes
    .map((n, i) => ({ id: n.id, weight: weights[i]!.weight, score: n.score, children: n.children, order: i }))
    .filter((x) => x.weight > 0)
    .sort((a, b) => b.weight - a.weight || a.order - b.order);
  const limit = Number.isFinite(k) && k > 0 ? Math.floor(k) : 0;
  return ranked.slice(0, limit).map(({ order: _o, ...rest }) => rest);
}
