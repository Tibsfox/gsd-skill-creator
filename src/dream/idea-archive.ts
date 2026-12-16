/**
 * Idea archive: a read-only view over the dream's ideas (the IdeaEntry list
 * that runIdeation in ideation.ts produces for the lucid phase).
 *
 * New module. ideation.ts groups, ages and ranks seeds into ideas and
 * lineage.ts follows idea ids across dreams; neither treats the ideas as an
 * archive to search over. This module adds three archive views on top of
 * runIdeation's output without changing it (runIdeation's ranking and the
 * stored order are untouched; every function here only reads):
 *
 * - extendNextWeights: which idea to extend next. Parent selection after the
 *   Darwin Godel Machine (arXiv 2505.22954): weight = sigmoid(10 (a - 0.5)) /
 *   (1 + children), normalised so that the weights sum to 1 and every
 *   eligible idea keeps a weight above 0. ASGM (arXiv 2612.12732) multiplies
 *   that weight by (1 + lambda * novelty); here novelty is ideaNovelty.
 * - qdYield: how many good and mutually different ideas the dream holds.
 *   IDEAgent's Yield (arXiv 2607.22375) applies hard quality thresholds and
 *   then takes the maximum clique of pairwise-distinct ideas. This module
 *   uses a greedy approximation in descending score order. The result is a
 *   maximal set, so its size is a lower bound on the maximum-clique Yield.
 * - strategyClusters: idea families and their saturation. SeaEvo
 *   (arXiv 2604.24372) keeps strategy clusters over the archive and flags a
 *   family as saturated when it keeps members but makes no progress.
 *   Clusters here are single-link over token Jaccard instead of k-means
 *   over embeddings.
 *
 * Definitions (all CHOSEN unless a paper is named):
 * - Tokens (ideaTokens): the idea's title and seed texts. The note and the
 *   bridge text are left out, since the bridge is a paper's own text. Each
 *   text first loses the volatile count phrases that ideation already strips
 *   from ids (VOLATILE_ID_TEXT), so a count that moves does not move the
 *   tokens. It is then split with the tokenizer ideation uses (memory/scorer
 *   tokenize, which removes stop words). As in ideation's distinctive-term
 *   filter, tokens shorter than 4 characters and tokens made only of digits,
 *   dots and dashes are dropped. A short list of longer function words
 *   (EXTRA_STOP_WORDS) is dropped too. A text that matches the withheld
 *   pattern adds no tokens.
 * - Similarity: Jaccard over token sets (threshold-sensitivity jaccard,
 *   which session.ts already loads). An idea with no tokens has similarity 0
 *   to every idea, so two tokenless ideas are not counted as alike.
 *   Novelty = 1 - the largest similarity to any other idea in the list, all
 *   statuses included (1 for an idea alone). It is the smallest Jaccard
 *   distance, where ASGM uses the smallest mean distance over structural
 *   sets.
 * - Templated ideas: survey seeds (module-wiring, concept-gap) share a
 *   sentence template, so at the 0.5 default they chain into large single-link
 *   families and count as one idea in qdYield. This follows from the rule
 *   and is not corrected here; a caller that wants research and work ideas
 *   only can filter those kinds out before calling.
 * - Score a in [0,1] (ideaScores): rankScore(idea) from ideation.ts divided
 *   by the largest base score among the open or accepted ideas, capped at 1.
 *   The base score is rankScore with the idea read as open, so the accepted
 *   bonus is left out. rankScore is unbounded above (log2(1 + support), +1
 *   when accepted), so it has to be normalised. Dividing by the maximum
 *   keeps the order and the ratios of ideation's ranking. The accepted bonus
 *   is left out of the divisor because one acceptance would otherwise
 *   rescale every other idea. On the 2026-12-13 dream record (578 ideas),
 *   accepting the top idea took qdYield from 77 to 1 when the bonus was in
 *   the divisor. An accepted idea still reaches the cap of 1 whenever its
 *   bonus lifts it there. When the largest base score is 0, a is 1 for an
 *   idea whose own rankScore is above 0 and 0 otherwise. Only open and
 *   accepted ideas get a score.
 * - Eligibility: only open or accepted ideas are selected or counted. DGM
 *   leaves out agents with a perfect score (alpha = 1). Here a = 1 only means
 *   "best in this list", so the top idea is not left out; a done idea plays
 *   the role of a solved agent and is left out by its status.
 * - Children: IdeaEntry has no parent or follow-up field, so every idea has 0
 *   children unless the caller passes counts (extendNextWeights opts.children).
 *   The 1/(1 + children) term is then inert.
 * - Distinct (qdYield): Jaccard <= maxSimilarity (default 0.4). IDEAgent
 *   counts a pair as diverse when D >= tau_D = 60 on a 0-100 scale; with
 *   D = 100 (1 - similarity), that is similarity <= 0.4. The quality bar
 *   minScore (default 0.6) is IDEAgent's tau = 60 rescaled to [0,1], applied
 *   to the relative score a, so it means "at least 60% of the best score".
 * - Saturated (strategyClusters): size >= minSize (default 4), every member
 *   still open, and the family is not new: at least one member has been
 *   listed in minTimesSeen (default 2) or more dreams. A record has no status
 *   history, so "no member changed status or was accepted" can only be read
 *   as "every member is open". Clusters are formed over all statuses, so a
 *   decided member keeps its family from being flagged. Single ideas are not
 *   returned as clusters.
 *
 * Privacy: an idea whose title or id matches the withheld pattern is dropped
 * before anything is computed, as lineage.ts does. That pattern is the only
 * withheld check here: this module does not know the store's withheld
 * memories, so a caller that has them passes only the ideas the record's
 * scrub keeps (runDreamSession passes the ideas privacy.ts scrubDreamRecord
 * keeps under the session's withheld set, since stats are never scrubbed
 * later). Ideas are de-duplicated by id (the first entry wins). A finding
 * title that would spell a withheld phrase falls back to a count: the title
 * is checked as shown and with its top tokens joined by spaces in every
 * order, against the pattern and against the caller's hiddenText when given,
 * so a name matched only as a whole phrase cannot pass as comma-separated
 * tokens.
 *
 * Pure: no file system, network, clock or randomness. Inputs are not
 * mutated.
 *
 * @module dream/idea-archive
 */

import { rankScore, VOLATILE_ID_TEXT, type IdeaEntry } from './ideation.js';
import { jaccard } from './threshold-sensitivity.js';
import { isWithheldText } from './memory-docs.js';
import { tokenize } from '../memory/scorer.js';
import type { DreamFinding, PaperRef } from './types.js';

// ─── Defaults ────────────────────────────────────────────────────────────────

/** Defaults, with the source of each value. */
export const IDEA_ARCHIVE_DEFAULTS = Object.freeze({
  /** arXiv 2505.22954: sigmoid sharpness lambda = 10. */
  sigmoidSharpness: 10,
  /** arXiv 2505.22954: sigmoid midpoint alpha_0 = 0.5. */
  sigmoidMidpoint: 0.5,
  /** CHOSEN: ASGM's lambda (arXiv 2612.12732); the paper extract gives no value. */
  noveltyWeight: 1,
  /** arXiv 2607.22375: quality thresholds of 60 on 0-100, rescaled to [0,1]. */
  minScore: 0.6,
  /** arXiv 2607.22375: diverse when D >= 60, taking D = 100 (1 - Jaccard). */
  maxSimilarity: 0.4,
  /** CHOSEN (task default): single-link Jaccard at which two ideas share a family. */
  clusterSimilarity: 0.5,
  /** CHOSEN (task default): members a family needs before it can be saturated. */
  saturationMinSize: 4,
  /** CHOSEN: a family counts as stalled only once a member has been listed in this many dreams. */
  saturationMinTimesSeen: 2,
  /** CHOSEN: tokens kept per cluster. */
  clusterTokens: 5,
  /** CHOSEN: ids shown in the 'extend next' stat. */
  extendNextShown: 3,
});

/** CHOSEN: function words of 4 or more characters that memory/scorer's stop list does not cover. */
export const EXTRA_STOP_WORDS: ReadonlySet<string> = new Set([
  'about', 'also', 'been', 'being', 'both', 'could', 'each', 'from', 'have', 'here', 'into', 'just',
  'like', 'more', 'most', 'much', 'only', 'onto', 'other', 'over', 'same', 'should', 'some', 'such',
  'than', 'that', 'them', 'then', 'there', 'these', 'they', 'this', 'those', 'very', 'were', 'what',
  'when', 'where', 'which', 'while', 'will', 'with', 'would', 'your',
]);

/**
 * Papers whose rules this module implements, cited in this header and in the
 * session header. Not merged into the lucid phase's papers: the about page's
 * ABOUT_STAGES (wiki.ts) must list exactly the papers each emitted phase
 * cites (completeness.test.ts), and its lucid entry does not list these yet.
 * Merge them there and here together.
 */
export const IDEA_ARCHIVE_PAPERS: readonly PaperRef[] = Object.freeze([
  { arxiv: '2505.22954', use: 'DGM parent selection: sigmoid(10(a-0.5))/(1+children), normalised; every eligible idea keeps a weight above 0.' },
  { arxiv: '2612.12732', use: 'ASGM: the selection weight times (1 + lambda * novelty).' },
  { arxiv: '2607.22375', use: 'IDEAgent Yield: quality thresholds, then the largest set of pairwise-distinct ideas (greedy here, a lower bound).' },
  { arxiv: '2604.24372', use: 'SeaEvo: strategy clusters over the archive; a family with many members and no progress is saturated.' },
]);

const MIN_TOKEN_LENGTH = 4;
const NUMERIC = /^[\d.-]+$/;

// ─── Tokens and similarity ───────────────────────────────────────────────────

/**
 * Lower-case content words of an idea's title and seed texts, sorted and
 * de-duplicated. See the module header for the filters.
 */
export function ideaTokens(idea: Pick<IdeaEntry, 'title'> & { seeds?: readonly { text: string }[] }): string[] {
  const texts = [idea.title, ...(idea.seeds ?? []).map((s) => s.text)];
  const out = new Set<string>();
  for (const t of texts) {
    if (typeof t !== 'string' || t.length === 0 || isWithheldText(t)) continue;
    const stable = VOLATILE_ID_TEXT.reduce((s, re) => s.replace(re, ''), t);
    for (const w of tokenize(stable)) {
      if (w.length < MIN_TOKEN_LENGTH || NUMERIC.test(w) || EXTRA_STOP_WORDS.has(w)) continue;
      out.add(w);
    }
  }
  return [...out].sort();
}

const isEligible = (i: IdeaEntry): boolean => i.status === 'open' || i.status === 'accepted';
const cmp = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** Ideas after the privacy filter and id de-duplication, plus tokens and pairwise similarity, computed once. */
interface ArchiveView {
  ideas: IdeaEntry[];
  tokens: string[][];
  /** Symmetric n x n Jaccard matrix (diagonal 1). */
  sim: Float64Array;
}

function buildView(input: readonly IdeaEntry[]): ArchiveView {
  const seen = new Set<string>();
  const ideas: IdeaEntry[] = [];
  for (const i of input) {
    if (!i || typeof i.id !== 'string' || seen.has(i.id)) continue;
    if (isWithheldText(i.title) || isWithheldText(i.id)) continue;
    seen.add(i.id);
    ideas.push(i);
  }
  const tokens = ideas.map((i) => ideaTokens(i));
  const sets = tokens.map((t) => new Set(t));
  const n = ideas.length;
  const sim = new Float64Array(n * n);
  for (let x = 0; x < n; x++) {
    sim[x * n + x] = 1;
    for (let y = x + 1; y < n; y++) {
      const s = sets[x].size === 0 || sets[y].size === 0 ? 0 : jaccard(sets[x], sets[y]);
      sim[x * n + y] = s;
      sim[y * n + x] = s;
    }
  }
  return { ideas, tokens, sim };
}

function noveltyOf(v: ArchiveView): number[] {
  const n = v.ideas.length;
  const out: number[] = [];
  for (let x = 0; x < n; x++) {
    let max = 0;
    for (let y = 0; y < n; y++) if (y !== x && v.sim[x * n + y] > max) max = v.sim[x * n + y];
    out.push(1 - max);
  }
  return out;
}

/**
 * Novelty per idea id: 1 - the largest token Jaccard similarity to any other
 * idea in the list (all statuses); 1 for an idea with no other idea.
 */
export function ideaNovelty(ideas: readonly IdeaEntry[]): Map<string, number> {
  const v = buildView(ideas);
  const nov = noveltyOf(v);
  return new Map(v.ideas.map((i, k) => [i.id, nov[k]]));
}

// ─── Score ───────────────────────────────────────────────────────────────────

function scoresOf(v: ArchiveView): Map<string, number> {
  const eligible = v.ideas.filter(isEligible);
  const maxBase = eligible.reduce((m, i) => Math.max(m, rankScore({ ...i, status: 'open' })), 0);
  return new Map(eligible.map((i) => {
    const own = Math.max(0, rankScore(i));
    return [i.id, maxBase > 0 ? Math.min(1, own / maxBase) : own > 0 ? 1 : 0] as const;
  }));
}

/**
 * Score a in [0,1] per open or accepted idea: rankScore (ideation.ts) divided
 * by the largest rankScore among the open or accepted ideas with the accepted
 * bonus left out, capped at 1. When that largest score is 0, a is 1 for an
 * idea with a rankScore above 0 and 0 otherwise. Dismissed and done ideas get
 * no entry.
 */
export function ideaScores(ideas: readonly IdeaEntry[]): Map<string, number> {
  return scoresOf(buildView(ideas));
}

// ─── Extend next (DGM / ASGM selection) ──────────────────────────────────────

export interface ExtendNextOptions {
  /** ASGM's lambda; negative or non-finite values count as 0. Default IDEA_ARCHIVE_DEFAULTS.noveltyWeight. */
  noveltyWeight?: number;
  /** Children per idea id (ideas built on it). IdeaEntry has no such field, so the default is 0 for every idea. */
  children?: ReadonlyMap<string, number>;
}

function extendNextOf(v: ArchiveView, opts: ExtendNextOptions = {}): { id: string; weight: number }[] {
  const lambdaIn = opts.noveltyWeight ?? IDEA_ARCHIVE_DEFAULTS.noveltyWeight;
  const lambda = Number.isFinite(lambdaIn) && lambdaIn > 0 ? lambdaIn : 0;
  const { sigmoidSharpness: k, sigmoidMidpoint: a0 } = IDEA_ARCHIVE_DEFAULTS;
  const scores = scoresOf(v);
  const nov = noveltyOf(v);
  const raw: { id: string; w: number }[] = [];
  v.ideas.forEach((i, x) => {
    if (!isEligible(i)) return;
    const a = scores.get(i.id) ?? 0;
    const c = opts.children?.get(i.id) ?? 0;
    const children = Number.isFinite(c) && c > 0 ? c : 0;
    const s = 1 / (1 + Math.exp(-k * (a - a0)));
    const h = 1 / (1 + children);
    raw.push({ id: i.id, w: s * h * (1 + lambda * nov[x]) });
  });
  const total = raw.reduce((t, r) => t + r.w, 0);
  return raw
    .map((r) => ({ id: r.id, weight: total > 0 ? r.w / total : 1 / raw.length }))
    .sort((p, q) => q.weight - p.weight || cmp(p.id, q.id));
}

/**
 * Selection weights for the next idea to extend, over open and accepted ideas:
 * w = sigmoid(10 (a - 0.5)) / (1 + children) * (1 + noveltyWeight * novelty),
 * normalised to sum to 1 (arXiv 2505.22954, 2612.12732). Sorted by weight,
 * then id. Novelty is taken against every idea in the list, decided ones
 * included, so an idea close to a dismissed one counts as less novel.
 */
export function extendNextWeights(ideas: readonly IdeaEntry[], opts?: ExtendNextOptions): { id: string; weight: number }[] {
  return extendNextOf(buildView(ideas), opts);
}

// ─── Quality-diversity Yield (IDEAgent) ──────────────────────────────────────

export interface QdYieldOptions {
  /** Quality bar on the score a in [0,1]. Default IDEA_ARCHIVE_DEFAULTS.minScore. */
  minScore?: number;
  /** Two ideas are distinct when their token Jaccard is at most this. Default IDEA_ARCHIVE_DEFAULTS.maxSimilarity. */
  maxSimilarity?: number;
}

function qdYieldOf(v: ArchiveView, opts: QdYieldOptions = {}): { yield: number; members: string[] } {
  const minScore = opts.minScore ?? IDEA_ARCHIVE_DEFAULTS.minScore;
  const maxSim = opts.maxSimilarity ?? IDEA_ARCHIVE_DEFAULTS.maxSimilarity;
  const scores = scoresOf(v);
  const n = v.ideas.length;
  const cands = v.ideas
    .map((i, x) => ({ id: i.id, x, a: scores.get(i.id) }))
    .filter((c): c is { id: string; x: number; a: number } => c.a !== undefined && c.a >= minScore)
    .sort((p, q) => q.a - p.a || cmp(p.id, q.id));
  const chosen: { id: string; x: number }[] = [];
  for (const c of cands) {
    if (chosen.every((m) => v.sim[c.x * n + m.x] <= maxSim)) chosen.push(c);
  }
  return { yield: chosen.length, members: chosen.map((m) => m.id) };
}

/**
 * IDEAgent's Yield (arXiv 2607.22375): among open and accepted ideas whose
 * score a is at least minScore, a set of ideas that are pairwise distinct.
 * The paper takes the maximum clique; this is the greedy set built in
 * descending score order (ties by id), so yield is a lower bound on it.
 */
export function qdYield(ideas: readonly IdeaEntry[], opts?: QdYieldOptions): { yield: number; members: string[] } {
  return qdYieldOf(buildView(ideas), opts);
}

// ─── Strategy clusters (SeaEvo) ──────────────────────────────────────────────

export interface StrategyClusterOptions {
  /** Single-link threshold on token Jaccard. Default IDEA_ARCHIVE_DEFAULTS.clusterSimilarity. */
  similarity?: number;
  /** Members a saturated family needs at least. Default IDEA_ARCHIVE_DEFAULTS.saturationMinSize. */
  minSize?: number;
  /** A member must have been listed in at least this many dreams. Default IDEA_ARCHIVE_DEFAULTS.saturationMinTimesSeen. */
  minTimesSeen?: number;
}

export interface StrategyCluster {
  /** Member idea ids, in input order. */
  members: string[];
  saturated: boolean;
  /** Tokens most members share: by member count, then alphabetically; at most IDEA_ARCHIVE_DEFAULTS.clusterTokens. */
  tokens: string[];
}

function clustersOf(v: ArchiveView, opts: StrategyClusterOptions = {}): StrategyCluster[] {
  const simAt = opts.similarity ?? IDEA_ARCHIVE_DEFAULTS.clusterSimilarity;
  const minSize = opts.minSize ?? IDEA_ARCHIVE_DEFAULTS.saturationMinSize;
  const minSeen = opts.minTimesSeen ?? IDEA_ARCHIVE_DEFAULTS.saturationMinTimesSeen;
  const n = v.ideas.length;
  const parent = Array.from({ length: n }, (_, x) => x);
  const find = (x: number): number => {
    while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
    return x;
  };
  for (let x = 0; x < n; x++) {
    for (let y = x + 1; y < n; y++) {
      if (v.sim[x * n + y] >= simAt) {
        const rx = find(x), ry = find(y);
        if (rx !== ry) parent[Math.max(rx, ry)] = Math.min(rx, ry);
      }
    }
  }
  const groups = new Map<number, number[]>();
  for (let x = 0; x < n; x++) {
    const r = find(x);
    const g = groups.get(r);
    if (g) g.push(x); else groups.set(r, [x]);
  }
  const out: StrategyCluster[] = [];
  for (const idx of groups.values()) {
    if (idx.length < 2) continue;
    const count = new Map<string, number>();
    for (const x of idx) for (const t of v.tokens[x]) count.set(t, (count.get(t) ?? 0) + 1);
    const tokens = [...count.entries()]
      .sort((p, q) => q[1] - p[1] || cmp(p[0], q[0]))
      .slice(0, IDEA_ARCHIVE_DEFAULTS.clusterTokens)
      .map(([t]) => t);
    const members = idx.map((x) => v.ideas[x]);
    const allOpen = members.every((m) => m.status === 'open');
    const oldest = members.reduce((m, i) => Math.max(m, Number(i.timesSeen) || 0), 0);
    out.push({ members: members.map((m) => m.id), saturated: members.length >= minSize && allOpen && oldest >= minSeen, tokens });
  }
  return out.sort((p, q) => q.members.length - p.members.length || cmp(p.members[0], q.members[0]));
}

/**
 * Single-link clusters of ideas at token Jaccard >= similarity (all
 * statuses), clusters of two or more ideas only, largest first. Saturated
 * when the cluster has at least minSize members, every member is still open
 * and at least one member has been listed in minTimesSeen or more dreams
 * (after SeaEvo, arXiv 2604.24372).
 */
export function strategyClusters(ideas: readonly IdeaEntry[], opts?: StrategyClusterOptions): StrategyCluster[] {
  return clustersOf(buildView(ideas), opts);
}

// ─── Summary for the lucid phase ─────────────────────────────────────────────

export interface IdeaArchiveSummaryOptions {
  /**
   * Withheld-text check of the caller (privacy.ts withheldMatcher hiddenText),
   * applied with the withheld pattern to each saturated cluster's title.
   */
  hiddenText?: (s: string) => boolean;
}

/** Every ordering of a short list (at most IDEA_ARCHIVE_DEFAULTS.clusterTokens items; the summary passes 3). */
function orderings(xs: readonly string[]): string[][] {
  if (xs.length <= 1) return [[...xs]];
  const out: string[][] = [];
  xs.forEach((x, k) => { for (const rest of orderings([...xs.slice(0, k), ...xs.slice(k + 1)])) out.push([x, ...rest]); });
  return out;
}

/**
 * Stats and findings for the lucid phase: 'QD yield', 'strategy clusters',
 * 'saturated clusters' and 'extend next' (the top three ids, joined with
 * ', ', or 'none'), and one info finding per saturated cluster (ids
 * 'archive-<n>'). Pairwise similarity is computed once for all views, with
 * the defaults. A cluster title names its top three tokens unless the title,
 * or those tokens joined by spaces in any order, is withheld text (pattern
 * or opts.hiddenText); then it gives the member count.
 */
export function ideaArchiveSummary(ideas: readonly IdeaEntry[], opts: IdeaArchiveSummaryOptions = {}): { stats: Record<string, number | string>; findings: DreamFinding[] } {
  const hidden = (s: string) => isWithheldText(s) || (opts.hiddenText?.(s) ?? false);
  const v = buildView(ideas);
  const qd = qdYieldOf(v);
  const clusters = clustersOf(v);
  const saturated = clusters.filter((c) => c.saturated);
  const next = extendNextOf(v).slice(0, IDEA_ARCHIVE_DEFAULTS.extendNextShown).map((w) => w.id);
  const byId = new Map(v.ideas.map((i) => [i.id, i]));
  const findings: DreamFinding[] = saturated.map((c, k) => {
    const topTokens = c.tokens.slice(0, 3);
    const top = topTokens.join(', ');
    const named = 'Saturated idea cluster: ' + top;
    const spelled = hidden(named) || orderings(topTokens).some((o) => hidden(o.join(' ')));
    const title = top.length > 0 && !spelled ? named : 'Saturated idea cluster: ' + c.members.length + ' ideas';
    const oldest = c.members.reduce((m, id) => Math.max(m, Number(byId.get(id)?.timesSeen) || 0), 0);
    return {
      id: 'archive-' + k,
      severity: 'info' as const,
      title,
      detail: c.members.length + ' ideas linked by shared terms (token Jaccard >= ' + IDEA_ARCHIVE_DEFAULTS.clusterSimilarity +
        ', single link); none is accepted, done or dismissed, and the oldest has been listed in ' + oldest + ' dreams.',
      memoryIds: [],
      evidence: c.members.slice(0, 8),
      action: 'Merge the near-duplicates into one idea or archive the family (dismiss them in ideas-decisions.json or with dream decide), or seed a different direction.',
    };
  });
  return {
    stats: {
      'QD yield': qd.yield,
      'strategy clusters': clusters.length,
      'saturated clusters': saturated.length,
      'extend next': next.length > 0 ? next.join(', ') : 'none',
    },
    findings,
  };
}
