/**
 * Tests for dream/idea-archive. Expected values come from the module's
 * specification and the paper formulas, computed by hand in the comments:
 * DGM parent selection (arXiv 2505.22954), ASGM's novelty factor
 * (arXiv 2612.12732), IDEAgent's Yield (arXiv 2607.22375) and SeaEvo's
 * strategy saturation (arXiv 2604.24372).
 *
 * Fixture titles use plain lower-case words of 4 or more letters with no
 * path, symbol, command or check wording, so ideation's actionability terms
 * stay off. With kind open-question (prior 1), support 1 (log2(2) = 1),
 * momentum 0 and no bridge, rankScore = freshness for an open idea and
 * freshness + 1 for an accepted one.
 */

import { describe, expect, it } from 'vitest';
import {
  extendNextWeights,
  ideaArchiveSummary,
  ideaNovelty,
  ideaScores,
  ideaTokens,
  qdYield,
  strategyClusters,
} from '../idea-archive.js';
import type { IdeaEntry } from '../ideation.js';

function idea(id: string, title: string, over: Partial<IdeaEntry> = {}): IdeaEntry {
  return {
    id, title, kinds: ['open-question'], seeds: [], support: 1, freshness: 1, ageDays: 0,
    momentum: 0, builtOverlap: 0, status: 'open', firstSeen: 'dream-1', timesSeen: 1, ...over,
  };
}

/** DGM sigmoid with lambda = 10 and alpha_0 = 0.5 (arXiv 2505.22954). */
const sig = (a: number): number => 1 / (1 + Math.exp(-10 * (a - 0.5)));

// A and B share alpha, bravo, charlie: Jaccard 3/5 = 0.6. C shares nothing with either.
const A = 'alpha bravo charlie delta';
const B = 'alpha bravo charlie echo';
const C = 'foxtrot golf hotel india';

describe('ideaTokens', () => {
  it('keeps content words of 4+ characters, drops stop words and numbers, sorted', () => {
    // tokenize: how, should, dream, rank, 2607, 16256, papers ('the' is a stop word).
    // 'how' is under 4 characters, 'should' is an extra stop word, the arXiv id parts are numeric.
    expect(ideaTokens(idea('i1', 'How should the dream rank 2607.16256 papers?'))).toEqual(['dream', 'papers', 'rank']);
  });

  it('reads seed texts and strips the volatile count phrases ideation strips from ids', () => {
    // '; 3 concepts already refer to it' is a VOLATILE_ID_TEXT phrase, so 'already', 'refer' and 'concepts' do not appear.
    const i = idea('i2', 'Write the College concept harbor-seal (ecology); 3 concepts already refer to it.', {
      seeds: [
        { kind: 'concept-gap', source: 'a.md', line: 1, ts: 0, text: 'Write the College concept harbor-seal (ecology); 5 concepts already refer to it.' },
        { kind: 'followup', source: 'b.md', line: 2, ts: 0, text: 'kelp forest survey notes' },
      ],
    });
    expect(ideaTokens(i)).toEqual(['college', 'concept', 'ecology', 'forest', 'harbor-seal', 'kelp', 'notes', 'survey', 'write']);
  });

  it('skips a seed text that matches the withheld pattern, and leaves out bridge text and note', () => {
    const i = idea('i3', 'harbor seal counts', {
      seeds: [{ kind: 'followup', source: 'c.md', line: 3, ts: 0, text: 'rotate the secret token on deploy' }],
      bridge: { arxiv: '2601.00001', text: 'orca pods', source: 'picks.md:1' },
      note: 'orca',
    });
    expect(ideaTokens(i)).toEqual(['counts', 'harbor', 'seal']);
  });
});

describe('ideaNovelty (novelty as Jaccard distance, arXiv 2612.12732)', () => {
  it('is 1 minus the largest Jaccard similarity to any other idea', () => {
    const nov = ideaNovelty([idea('a', A), idea('b', B), idea('c', C)]);
    // J(A,B) = 0.6, J(A,C) = J(B,C) = 0.
    expect(nov.get('a')).toBeCloseTo(0.4, 12);
    expect(nov.get('b')).toBeCloseTo(0.4, 12);
    expect(nov.get('c')).toBe(1);
  });

  it('is 1 for an idea alone and empty for no ideas', () => {
    expect(ideaNovelty([idea('a', A)]).get('a')).toBe(1);
    expect(ideaNovelty([]).size).toBe(0);
  });

  it('treats two ideas without tokens as not similar (Jaccard 0 when both sets are empty)', () => {
    const nov = ideaNovelty([idea('x', 'a b c'), idea('y', 'to be')]);
    expect(nov.get('x')).toBe(1);
    expect(nov.get('y')).toBe(1);
  });

  it('counts an id once and drops ideas whose title matches the withheld pattern', () => {
    const nov = ideaNovelty([idea('a', A), idea('a', B), idea('k', 'rotate the api key')]);
    expect([...nov.keys()]).toEqual(['a']);
    expect(nov.get('a')).toBe(1);
  });
});

describe('ideaScores (rankScore divided by the eligible maximum without the accepted bonus, capped at 1)', () => {
  it('divides rankScore by the largest open or accepted rankScore', () => {
    // rankScore = freshness: 0.8 and 0.4 -> 0.8/0.8 = 1 and 0.4/0.8 = 0.5.
    const s = ideaScores([idea('a', A, { freshness: 0.8 }), idea('b', B, { freshness: 0.4 })]);
    expect(s.get('a')).toBe(1);
    expect(s.get('b')).toBeCloseTo(0.5, 12);
  });

  it('lifts an accepted idea by its bonus (capped at 1) and keeps the support term of rankScore', () => {
    // Base scores 0.8 and 0.2, max 0.8. Open b: 0.2 / 0.8 = 0.25. Accepted b: (0.2 + 1) / 0.8 = 1.5 -> capped at 1.
    expect(ideaScores([idea('a', A, { freshness: 0.8 }), idea('b', B, { freshness: 0.2 })]).get('b')).toBeCloseTo(0.25, 12);
    const s = ideaScores([idea('a', A, { freshness: 0.8 }), idea('b', B, { freshness: 0.2, status: 'accepted' })]);
    expect(s.get('a')).toBe(1);
    expect(s.get('b')).toBe(1);
    // support 3: 0.5 * log2(4) = 1.0 against 0.5 * log2(2) = 0.5.
    const t = ideaScores([idea('a', A, { freshness: 0.5, support: 3 }), idea('b', B, { freshness: 0.5 })]);
    expect(t.get('a')).toBe(1);
    expect(t.get('b')).toBeCloseTo(0.5, 12);
  });

  it('does not rescale the other ideas when one idea is accepted', () => {
    // Base scores 1 and 0.7, max 1. Accepting a (rankScore 2) leaves the divisor at 1: b stays at 0.7, not 0.7 / 2 = 0.35.
    const s = ideaScores([idea('a', A, { freshness: 1, status: 'accepted' }), idea('b', B, { freshness: 0.7 })]);
    expect(s.get('a')).toBe(1);
    expect(s.get('b')).toBeCloseTo(0.7, 12);
  });

  it('gives 1 to an accepted idea and 0 to the others when every base score is 0', () => {
    // Base scores 0 and 0; accepted c has rankScore 0 + 1 = 1 > 0.
    const s = ideaScores([idea('c', C, { freshness: 0, status: 'accepted' }), idea('d', 'juliet kilo lima', { freshness: 0 })]);
    expect(s.get('c')).toBe(1);
    expect(s.get('d')).toBe(0);
  });

  it('gives dismissed and done ideas no score, and 0 to every idea when the maximum is 0', () => {
    const s = ideaScores([idea('a', A, { status: 'done' }), idea('b', B, { status: 'dismissed' }), idea('c', C, { freshness: 0 }), idea('d', 'juliet kilo lima', { freshness: 0 })]);
    expect([...s.keys()].sort()).toEqual(['c', 'd']);
    expect(s.get('c')).toBe(0);
    expect(s.get('d')).toBe(0);
  });
});

describe('extendNextWeights (DGM 2505.22954 selection with the ASGM 2612.12732 novelty factor)', () => {
  it('matches the hand-computed ASGM weight sigma(10(a-0.5))/(1+c) * (1+lambda*nu), normalised', () => {
    // a: A = 0.8/0.8 = 1, B = C = 0.4/0.8 = 0.5. novelty: A = B = 0.4, C = 1. lambda = 1, c = 0.
    // w_A = sig(1) * 1.4 = 0.9933071 * 1.4 = 1.3906300; w_B = 0.5 * 1.4 = 0.7; w_C = 0.5 * 2 = 1.0.
    // sum = 3.0906300; p_A = 0.449950, p_B = 0.226491, p_C = 0.323559.
    const w = extendNextWeights([idea('a', A, { freshness: 0.8 }), idea('b', B, { freshness: 0.4 }), idea('c', C, { freshness: 0.4 })], { noveltyWeight: 1 });
    expect(w.map((x) => x.id)).toEqual(['a', 'c', 'b']);
    const wA = sig(1) * 1.4, wB = 0.5 * 1.4, wC = 0.5 * 2, sum = wA + wB + wC;
    expect(w[0].weight).toBeCloseTo(wA / sum, 12);
    expect(w[1].weight).toBeCloseTo(wC / sum, 12);
    expect(w[2].weight).toBeCloseTo(wB / sum, 12);
    expect(w[0].weight).toBeCloseTo(0.44995, 5);
    expect(w[1].weight).toBeCloseTo(0.323559, 5);
    expect(w[2].weight).toBeCloseTo(0.226491, 5);
  });

  it('uses noveltyWeight 1 when none is given', () => {
    const ideas = [idea('a', A, { freshness: 0.8 }), idea('b', B, { freshness: 0.4 }), idea('c', C, { freshness: 0.4 })];
    expect(extendNextWeights(ideas)).toEqual(extendNextWeights(ideas, { noveltyWeight: 1 }));
  });

  it('reduces to the DGM weight sigmoid(10(a-0.5)) when noveltyWeight is 0', () => {
    // w = sig(1), 0.5, 0.5; sum = 1.9933071; p = 0.498321, 0.250839, 0.250839; ties by id (b before c).
    const w = extendNextWeights([idea('a', A, { freshness: 0.8 }), idea('b', B, { freshness: 0.4 }), idea('c', C, { freshness: 0.4 })], { noveltyWeight: 0 });
    expect(w.map((x) => x.id)).toEqual(['a', 'b', 'c']);
    expect(w[0].weight).toBeCloseTo(0.498321, 5);
    expect(w[1].weight).toBeCloseTo(0.250839, 5);
    expect(w[2].weight).toBeCloseTo(0.250839, 5);
  });

  it('treats a negative noveltyWeight as 0', () => {
    const ideas = [idea('a', A, { freshness: 0.8 }), idea('b', B, { freshness: 0.4 }), idea('c', C, { freshness: 0.4 })];
    expect(extendNextWeights(ideas, { noveltyWeight: -3 })).toEqual(extendNextWeights(ideas, { noveltyWeight: 0 }));
  });

  it('divides by 1 + children (DGM novelty bonus 1/(1+n_i), arXiv 2505.22954)', () => {
    // Equal a = 1 and novelty 1 for both: w_x = s * 1/2 * 2, w_y = s * 1 * 2 -> p_x = 1/3, p_y = 2/3.
    const w = extendNextWeights([idea('x', A), idea('y', C)], { children: new Map([['x', 1]]) });
    expect(w.map((v) => v.id)).toEqual(['y', 'x']);
    expect(w[0].weight).toBeCloseTo(2 / 3, 12);
    expect(w[1].weight).toBeCloseTo(1 / 3, 12);
  });

  it('selects only open or accepted ideas, and normalises a over them alone', () => {
    // Done d and dismissed z (freshness 1) are left out of selection and of the maximum. Titles are disjoint -> novelty 1.
    const w = extendNextWeights([
      idea('d', 'juliet kilo lima mike', { freshness: 1, status: 'done' }),
      idea('z', 'november oscar papa', { freshness: 1, status: 'dismissed' }),
      idea('x', A, { freshness: 0.5 }),
      idea('y', C, { freshness: 0.25, status: 'accepted' }),
    ]);
    // Base scores x 0.5, y 0.25, max 0.5. a_x = 1; y is accepted: (0.25 + 1) / 0.5 = 2.5 -> capped at 1.
    // Equal a and novelty -> equal weights 0.5 each, ordered by id.
    expect(w.map((v) => v.id)).toEqual(['x', 'y']);
    expect(w[0].weight).toBeCloseTo(0.5, 12);
    expect(w[1].weight).toBeCloseTo(0.5, 12);
    // Both open: a_x = 0.5/0.5 = 1, a_y = 0.25/0.5 = 0.5 (not 0.25, since done d is not in the maximum).
    // w_x = sig(1) * 2 = 1.9866143, w_y = 0.5 * 2 = 1 -> p_x = 0.665173, p_y = 0.334827.
    const v = extendNextWeights([idea('d', 'juliet kilo lima mike', { freshness: 1, status: 'done' }), idea('x', A, { freshness: 0.5 }), idea('y', C, { freshness: 0.25 })]);
    expect(v.map((q) => q.id)).toEqual(['x', 'y']);
    expect(v[0].weight).toBeCloseTo(0.665173, 5);
    expect(v[1].weight).toBeCloseTo(0.334827, 5);
  });

  it('takes novelty against decided ideas too: an open idea that repeats a dismissed one has novelty 0', () => {
    // a = 1 for both open ideas; novelty a = 1, c = 0 (same tokens as dismissed z) -> w = 2s and s -> 2/3 and 1/3.
    const w = extendNextWeights([idea('a', A), idea('c', C), idea('z', C, { status: 'dismissed' })]);
    expect(w.map((v) => v.id)).toEqual(['a', 'c']);
    expect(w[0].weight).toBeCloseTo(2 / 3, 12);
    expect(w[1].weight).toBeCloseTo(1 / 3, 12);
  });

  it('gives every eligible idea a weight above 0 and weights that sum to 1 (DGM invariant, arXiv 2505.22954)', () => {
    const words = ['alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot', 'golf', 'hotel'];
    for (let n = 1; n <= 8; n++) {
      const ideas: IdeaEntry[] = [];
      const children = new Map<string, number>();
      for (let k = 0; k < n; k++) {
        const id = 'idea-' + n + '-' + k;
        const statuses = ['open', 'accepted', 'open', 'done', 'dismissed'] as const;
        ideas.push(idea(id, words.slice(k % 5, (k % 5) + 3).join(' '), { freshness: (k * 17 % 10) / 10, status: statuses[k % 5] }));
        children.set(id, k % 3);
      }
      const eligible = ideas.filter((i) => i.status === 'open' || i.status === 'accepted').length;
      for (const noveltyWeight of [0, 0.5, 1, 4]) {
        const w = extendNextWeights(ideas, { noveltyWeight, children });
        expect(w.length).toBe(eligible);
        for (const x of w) expect(x.weight).toBeGreaterThan(0);
        if (w.length) expect(Math.abs(w.reduce((t, x) => t + x.weight, 0) - 1)).toBeLessThan(1e-12);
      }
    }
  });

  it('returns nothing for no eligible ideas and leaves the input unchanged', () => {
    expect(extendNextWeights([])).toEqual([]);
    expect(extendNextWeights([idea('d', A, { status: 'done' })])).toEqual([]);
    const ideas = [idea('b', B, { freshness: 0.4 }), idea('a', A, { freshness: 0.8 })];
    const before = JSON.parse(JSON.stringify(ideas));
    extendNextWeights(ideas);
    expect(ideas).toEqual(before);
    expect(ideas.map((i) => i.id)).toEqual(['b', 'a']);
  });
});

describe('qdYield (IDEAgent Yield, arXiv 2607.22375)', () => {
  it('counts N near-identical ideas above the bar as 1 (clique semantics)', () => {
    const r = qdYield([idea('c', 'harbor seal pupping survey'), idea('a', 'harbor seal pupping survey'), idea('b', 'harbor seal pupping survey')]);
    // All a = 1; ties by id, so 'a' is taken and the others have Jaccard 1 > 0.4.
    expect(r).toEqual({ yield: 1, members: ['a'] });
  });

  it('counts mutually distinct ideas above the bar each', () => {
    const r = qdYield([idea('a', A), idea('c', C), idea('j', 'juliet kilo lima mike')]);
    expect(r.yield).toBe(3);
    expect(r.members).toEqual(['a', 'c', 'j']);
  });

  it('applies the quality bar to the normalised score (default 0.6, IDEAgent tau = 60 on 0-100)', () => {
    // a = 1, 0.7, 0.5; 0.5 < 0.6 is out.
    const ideas = [idea('a', A, { freshness: 1 }), idea('c', C, { freshness: 0.7 }), idea('j', 'juliet kilo lima mike', { freshness: 0.5 })];
    expect(qdYield(ideas)).toEqual({ yield: 2, members: ['a', 'c'] });
    expect(qdYield(ideas, { minScore: 0.5 })).toEqual({ yield: 3, members: ['a', 'c', 'j'] });
  });

  it('builds the set greedily in descending score order', () => {
    // a (1.0) taken; b (0.9) has J(A,B) = 0.6 > 0.4 with a, so it is skipped; c (0.8) is distinct.
    const r = qdYield([idea('b', B, { freshness: 0.9 }), idea('c', C, { freshness: 0.8 }), idea('a', A, { freshness: 1 })]);
    expect(r).toEqual({ yield: 2, members: ['a', 'c'] });
  });

  it('is a lower bound on the maximum clique: a top idea close to two distinct ideas gives 1, the maximum is 2', () => {
    // T = {alpha..foxtrot} (6), U = {alpha, bravo, charlie}, W = {delta, echo, foxtrot}.
    // J(T,U) = J(T,W) = 3/6 = 0.5 > 0.4; J(U,W) = 0. Greedy takes T and stops at 1; {U, W} would give 2.
    const r = qdYield([
      idea('t', 'alpha bravo charlie delta echo foxtrot', { freshness: 1 }),
      idea('u', 'alpha bravo charlie', { freshness: 0.9 }),
      idea('w', 'delta echo foxtrot', { freshness: 0.9 }),
    ]);
    expect(r).toEqual({ yield: 1, members: ['t'] });
  });

  it('counts similarity exactly at maxSimilarity as distinct (D = 60 >= tau_D)', () => {
    // {alpha, bravo, charlie} vs {alpha, bravo, delta, echo}: 2 / 5 = 0.4.
    expect(qdYield([idea('a', 'alpha bravo charlie'), idea('b', 'alpha bravo delta echo')]).yield).toBe(2);
    expect(qdYield([idea('a', 'alpha bravo charlie'), idea('b', 'alpha bravo delta echo')], { maxSimilarity: 0.39 }).yield).toBe(1);
  });

  it('keeps counting the other ideas when the top idea is accepted', () => {
    // Base scores 1, 0.7, 0.65 (distinct titles). Accepting a leaves the divisor at 1: a = 1, 0.7, 0.65, all >= 0.6 -> 3.
    const ideas = [idea('a', A, { freshness: 1, status: 'accepted' }), idea('c', C, { freshness: 0.7 }), idea('j', 'juliet kilo lima mike', { freshness: 0.65 })];
    expect(qdYield(ideas)).toEqual({ yield: 3, members: ['a', 'c', 'j'] });
  });

  it('counts only open or accepted ideas', () => {
    // The done idea is out; the open one is the eligible maximum, a = 1.
    expect(qdYield([idea('d', C, { status: 'done' }), idea('a', A, { freshness: 0.5 })])).toEqual({ yield: 1, members: ['a'] });
    expect(qdYield([])).toEqual({ yield: 0, members: [] });
  });

  it('returns members that are pairwise distinct and all above the bar', () => {
    const words = ['alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot', 'golf', 'hotel', 'india', 'juliet'];
    const ideas = Array.from({ length: 10 }, (_, k) => idea('i' + k, words.slice(k, k + 3).join(' '), { freshness: 1 - k / 20 }));
    const r = qdYield(ideas);
    const scores = ideaScores(ideas);
    const toks = new Map(ideas.map((i) => [i.id, new Set(ideaTokens(i))]));
    for (const m of r.members) expect(scores.get(m) as number).toBeGreaterThanOrEqual(0.6);
    for (const x of r.members) for (const y of r.members) {
      if (x === y) continue;
      const X = toks.get(x) as Set<string>, Y = toks.get(y) as Set<string>;
      const inter = [...X].filter((t) => Y.has(t)).length;
      expect(inter / (X.size + Y.size - inter)).toBeLessThanOrEqual(0.4);
    }
  });
});

describe('strategyClusters (SeaEvo saturated strategies, arXiv 2604.24372)', () => {
  // Four ideas that share harbor, kelp, seal and differ in one word: pairwise Jaccard 3/5 = 0.6.
  const family = (over: Partial<IdeaEntry>[] = []): IdeaEntry[] => [
    idea('w1', 'harbor kelp seal pupping', { timesSeen: 3, ...over[0] }),
    idea('w2', 'harbor kelp seal survey', over[1]),
    idea('w3', 'harbor kelp seal tides', over[2]),
    idea('w4', 'harbor kelp seal otter', over[3]),
  ];

  it('links ideas by single link at Jaccard >= 0.5 and leaves single ideas out', () => {
    // J(A,B) = 0.6, J(B,X) = 3/5 = 0.6, J(A,X) = 2/6 = 0.33: one cluster by single link. D is alone.
    const X = 'bravo charlie echo foxtrot';
    const cl = strategyClusters([idea('a', A), idea('b', B), idea('x', X), idea('d', 'golf hotel india juliet')]);
    expect(cl).toHaveLength(1);
    expect(cl[0].members).toEqual(['a', 'b', 'x']);
    // Member counts: bravo 3, charlie 3, alpha 2, echo 2, delta 1, foxtrot 1 -> top five, ties alphabetical.
    expect(cl[0].tokens).toEqual(['bravo', 'charlie', 'alpha', 'echo', 'delta']);
    expect(cl[0].saturated).toBe(false); // 3 members < minSize 4
  });

  it('links at exactly the threshold and splits above it', () => {
    // {alpha, bravo, charlie} vs {alpha, bravo, charlie, delta, echo, foxtrot}: 3/6 = 0.5.
    const pair = [idea('a', 'alpha bravo charlie'), idea('b', 'alpha bravo charlie delta echo foxtrot')];
    expect(strategyClusters(pair)).toHaveLength(1);
    expect(strategyClusters(pair, { similarity: 0.51 })).toEqual([]);
  });

  it('flags a family of 4+ ideas, all open, listed before, as saturated', () => {
    const cl = strategyClusters(family());
    expect(cl).toHaveLength(1);
    expect(cl[0].members).toEqual(['w1', 'w2', 'w3', 'w4']);
    expect(cl[0].saturated).toBe(true);
    // harbor, kelp, seal in 4 members; then one each, alphabetical: otter, pupping.
    expect(cl[0].tokens).toEqual(['harbor', 'kelp', 'seal', 'otter', 'pupping']);
  });

  it('does not flag a family where any member was accepted, done or dismissed', () => {
    for (const status of ['accepted', 'done', 'dismissed'] as const) {
      expect(strategyClusters(family([{}, { status }]))[0].saturated).toBe(false);
    }
  });

  it('does not flag a family first seen in this dream, or one below minSize', () => {
    expect(strategyClusters(family([{ timesSeen: 1 }]))[0].saturated).toBe(false);
    expect(strategyClusters(family(), { minSize: 5 })[0].saturated).toBe(false);
    expect(strategyClusters(family().slice(0, 3))[0].saturated).toBe(false);
  });

  it('orders clusters by size, largest first', () => {
    const cl = strategyClusters([idea('a', A), idea('b', B), ...family()]);
    expect(cl.map((c) => c.members.length)).toEqual([4, 2]);
  });
});

describe('ideaArchiveSummary', () => {
  it('reports QD yield, clusters, saturated clusters, extend next and one finding per saturated cluster', () => {
    const ideas = [
      idea('idea-w1', 'harbor kelp seal pupping', { timesSeen: 3 }),
      idea('idea-w2', 'harbor kelp seal survey'),
      idea('idea-w3', 'harbor kelp seal tides'),
      idea('idea-w4', 'harbor kelp seal otter'),
      idea('idea-a', A),
      idea('idea-c', C),
    ];
    const before = JSON.parse(JSON.stringify(ideas));
    const { stats, findings } = ideaArchiveSummary(ideas);
    // All a = 1. Yield, greedy by id: idea-a, idea-c, idea-w1 taken; w2..w4 have J = 0.6 > 0.4 with w1 -> 3.
    // Extend next: novelty a = c = 1, w_i = 0.4 -> weights 2s, 2s, 1.4s x4 -> idea-a, idea-c, idea-w1.
    expect(stats).toEqual({ 'QD yield': 3, 'strategy clusters': 1, 'saturated clusters': 1, 'extend next': 'idea-a, idea-c, idea-w1' });
    expect(findings).toHaveLength(1);
    const f = findings[0];
    expect(f.id).toBe('archive-0');
    expect(f.severity).toBe('info');
    expect(f.title).toBe('Saturated idea cluster: harbor, kelp, seal');
    expect(f.memoryIds).toEqual([]);
    expect(f.evidence).toEqual(['idea-w1', 'idea-w2', 'idea-w3', 'idea-w4']);
    expect(f.action).toMatch(/merge/i);
    expect(f.action).toMatch(/archive/i);
    expect(f.action).toMatch(/different direction/i);
    // Read-only: the ranked list and its entries are unchanged.
    expect(ideas).toEqual(before);
  });

  it('numbers findings archive-0, archive-1 for two saturated clusters', () => {
    const ideas = [
      idea('w1', 'harbor kelp seal pupping', { timesSeen: 2 }), idea('w2', 'harbor kelp seal survey'),
      idea('w3', 'harbor kelp seal tides'), idea('w4', 'harbor kelp seal otter'),
      idea('v1', 'glacier moraine runoff alpine', { timesSeen: 2 }), idea('v2', 'glacier moraine runoff basin'),
      idea('v3', 'glacier moraine runoff delta'), idea('v4', 'glacier moraine runoff meltwater'),
    ];
    const { stats, findings } = ideaArchiveSummary(ideas);
    expect(stats['saturated clusters']).toBe(2);
    expect(findings.map((f) => f.id)).toEqual(['archive-0', 'archive-1']);
  });

  it('reports zeros and none for an empty list', () => {
    expect(ideaArchiveSummary([])).toEqual({ stats: { 'QD yield': 0, 'strategy clusters': 0, 'saturated clusters': 0, 'extend next': 'none' }, findings: [] });
  });
});

describe('ideaArchiveSummary: a cluster title never spells a withheld phrase', () => {
  // harbor, kelp, seal in all 4 members: the top three tokens, joined as 'harbor, kelp, seal'.
  const fam = () => [
    idea('w1', 'harbor kelp seal pupping', { timesSeen: 2 }), idea('w2', 'harbor kelp seal survey'),
    idea('w3', 'harbor kelp seal tides'), idea('w4', 'harbor kelp seal otter'),
  ];

  it('falls back to a count when the top tokens, in any order and joined by spaces, form a hidden phrase', () => {
    // A withheld name "seal harbor" is matched as a whole phrase: neither 'harbor, kelp, seal' nor
    // 'harbor kelp seal' contains it, but the same tokens in another order do.
    const hiddenText = (s: string) => /\bseal harbor\b/i.test(s);
    expect(ideaArchiveSummary(fam(), { hiddenText }).findings[0]!.title).toBe('Saturated idea cluster: 4 ideas');
    // Adjacent in the shown order once the comma is dropped: 'kelp seal'.
    expect(ideaArchiveSummary(fam(), { hiddenText: (s) => /\bkelp seal\b/i.test(s) }).findings[0]!.title).toBe('Saturated idea cluster: 4 ideas');
  });

  it('keeps the tokens when no ordering is hidden, and without a hiddenText check', () => {
    expect(ideaArchiveSummary(fam(), { hiddenText: (s) => /\bglacier moraine\b/i.test(s) }).findings[0]!.title).toBe('Saturated idea cluster: harbor, kelp, seal');
    expect(ideaArchiveSummary(fam()).findings[0]!.title).toBe('Saturated idea cluster: harbor, kelp, seal');
  });
});
