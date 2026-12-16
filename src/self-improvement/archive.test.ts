import { describe, expect, it } from 'vitest';
import {
  asgmAnchorWeights,
  cladeMetaproductivity,
  DEFAULT_NOVELTY_WEIGHT,
  DGM_ALPHA0,
  DGM_LAMBDA,
  dgmParentWeights,
  selectParent,
  steppingStones,
  structuralNovelty,
  structuralNoveltyFacets,
} from './archive.js';
import type { AttemptRecord } from './types.js';

// Logistic values used below, by hand: sigma(x) = 1 / (1 + e^-x).
const SIG_0 = 0.5;
const SIG_1 = 1 / (1 + Math.exp(-1)); // 0.7310585786300049
const SIG_M1 = 1 / (1 + Math.exp(1)); // 0.2689414213699951
const SIG_5 = 1 / (1 + Math.exp(-5)); // 0.9933071490757153
const SIG_M5 = 1 / (1 + Math.exp(5)); // 0.0066928509242848554

const byId = (ws: { id: string; weight: number }[]) => Object.fromEntries(ws.map((w) => [w.id, w.weight]));

describe('dgmParentWeights (DGM parent selection, arXiv 2505.22954)', () => {
  it('uses the paper constants lambda = 10 and alpha_0 = 0.5', () => {
    expect(DGM_LAMBDA).toBe(10);
    expect(DGM_ALPHA0).toBe(0.5);
  });

  it('w = sigmoid(10(a - 0.5)) / (1 + children), normalised', () => {
    // a = 0.5 -> s = 0.5; h = 1 and 1/2 -> raw 0.5 and 0.25 -> 2/3 and 1/3.
    const w = byId(dgmParentWeights([{ id: 'a', score: 0.5, children: 0 }, { id: 'b', score: 0.5, children: 1 }]));
    expect(w.a).toBeCloseTo(2 / 3, 12);
    expect(w.b).toBeCloseTo(1 / 3, 12);
  });

  it('a = 0.6 and a = 0.4 give sigma(1) and sigma(-1), which already sum to 1', () => {
    const w = byId(dgmParentWeights([{ id: 'hi', score: 0.6, children: 0 }, { id: 'lo', score: 0.4, children: 0 }]));
    expect(w.hi).toBeCloseTo(SIG_1, 12);
    expect(w.lo).toBeCloseTo(SIG_M1, 12);
  });

  it('every eligible node keeps a positive weight and the weights sum to 1 (invariant)', () => {
    const nodes = [0, 0.1, 0.35, 0.5, 0.72, 0.99].map((s, i) => ({ id: 'n' + i, score: s, children: i * 3 }));
    const ws = dgmParentWeights(nodes);
    expect(ws.every((w) => w.weight > 0)).toBe(true);
    expect(ws.reduce((a, w) => a + w.weight, 0)).toBeCloseTo(1, 12);
  });

  it('a perfect score (alpha = 1) is excluded from selection (invariant)', () => {
    const ws = byId(dgmParentWeights([{ id: 'p', score: 1, children: 0 }, { id: 'q', score: 0.5, children: 0 }]));
    expect(ws.p).toBe(0);
    expect(ws.q).toBe(1);
    // With the exclusion off, p weighs sigma(5) against q's sigma(0).
    const off = byId(dgmParentWeights([{ id: 'p', score: 1, children: 0 }, { id: 'q', score: 0.5, children: 0 }], { excludePerfect: false }));
    expect(off.p).toBeCloseTo(SIG_5 / (SIG_5 + SIG_0), 12);
  });

  it('clamps scores to [0, 1]', () => {
    // 1.7 -> 1 (perfect, excluded); -0.3 -> 0, the same weight as 0: sigma(-5) each.
    const ws = byId(dgmParentWeights([
      { id: 'over', score: 1.7, children: 0 },
      { id: 'under', score: -0.3, children: 0 },
      { id: 'zero', score: 0, children: 0 },
    ]));
    expect(ws.over).toBe(0);
    expect(ws.under).toBeCloseTo(ws.zero!, 15);
    expect(ws.under).toBeCloseTo(SIG_M5 / (2 * SIG_M5), 12);
  });

  it('an all-perfect archive has an empty eligible set (alpha_i < 1): every weight is 0; an empty archive gives no weights', () => {
    const ws = dgmParentWeights([{ id: 'p', score: 1, children: 0 }, { id: 'q', score: 1, children: 2 }]);
    expect(ws).toEqual([{ id: 'p', weight: 0 }, { id: 'q', weight: 0 }]);
    // A score above the 0-1 scale clamps to 1, so it is perfect too.
    expect(dgmParentWeights([{ id: 'ten', score: 10, children: 0 }])).toEqual([{ id: 'ten', weight: 0 }]);
    // With the exclusion off both are eligible: sigma(5) / (1 + c) -> raw sigma(5) and sigma(5)/3 -> 3/4 and 1/4.
    const off = byId(dgmParentWeights([{ id: 'p', score: 1, children: 0 }, { id: 'q', score: 1, children: 2 }], { excludePerfect: false }));
    expect(off.p).toBeCloseTo(3 / 4, 12);
    expect(off.q).toBeCloseTo(1 / 4, 12);
    expect(dgmParentWeights([])).toEqual([]);
  });

  it('when every eligible raw weight underflows to 0, the eligible nodes share uniformly and a perfect node stays at 0', () => {
    // lambda = 1e6: sigma(1e6 * (0 - 0.5)) underflows to 0 for both score-0 nodes.
    const ws = dgmParentWeights([
      { id: 'a', score: 0, children: 0 },
      { id: 'p', score: 1, children: 0 },
      { id: 'b', score: 0, children: 0 },
    ], { lambda: 1e6 });
    expect(ws).toEqual([{ id: 'a', weight: 0.5 }, { id: 'p', weight: 0 }, { id: 'b', weight: 0.5 }]);
  });

  it('honours lambda and alpha0 options', () => {
    // lambda = 0: every s = 0.5, so weights follow 1/(1+c): 1, 1/2, 1/4 -> sum 7/4 -> 4/7, 2/7, 1/7.
    const ws = byId(dgmParentWeights([
      { id: 'a', score: 0.9, children: 0 },
      { id: 'b', score: 0.1, children: 1 },
      { id: 'c', score: 0.5, children: 3 },
    ], { lambda: 0 }));
    expect(ws.a).toBeCloseTo(4 / 7, 12);
    expect(ws.b).toBeCloseTo(2 / 7, 12);
    expect(ws.c).toBeCloseTo(1 / 7, 12);
    // alpha0 = 0.4, lambda = 10: a = 0.4 -> sigma(0) = 0.5; a = 0.5 -> sigma(1).
    const shifted = byId(dgmParentWeights([{ id: 'x', score: 0.4, children: 0 }, { id: 'y', score: 0.5, children: 0 }], { alpha0: 0.4 }));
    expect(shifted.x).toBeCloseTo(SIG_0 / (SIG_0 + SIG_1), 12);
  });
});

describe('structuralNovelty (ASGM structural fingerprint novelty, arXiv 2612.12732)', () => {
  it('is 1 with no others', () => {
    expect(structuralNovelty(['a', 'b'], [])).toBe(1);
  });

  it('is 1 - max Jaccard similarity to the others', () => {
    // J({a,b},{a,b,c}) = 2/3; J({a,b},{a}) = 1/2; max 2/3 -> novelty 1/3.
    expect(structuralNovelty(['a', 'b'], [['a', 'b', 'c'], ['a']])).toBeCloseTo(1 / 3, 12);
    expect(structuralNovelty(['a', 'b'], [['b', 'a']])).toBe(0);
    expect(structuralNovelty(['a', 'b'], [['x'], ['y', 'z']])).toBe(1);
  });

  it('treats two empty fingerprints as identical', () => {
    expect(structuralNovelty([], [[]])).toBe(0);
  });
});

describe('structuralNoveltyFacets (ASGM Eq. 5: mean Jaccard distance over three sets, nearest node, arXiv 2612.12732)', () => {
  const me = [['Coder', 'Test'], ['Coder:bash'], ['Coder>Test']];

  it('takes the mean distance over facets and the nearest other node', () => {
    // other1: roles d = 0, grants d = 1 (disjoint), transitions d = 0 -> mean 1/3.
    const other1 = [['Coder', 'Test'], ['Coder:edit'], ['Coder>Test']];
    // other2: roles J = 1/2 -> d = 1/2; grants d = 0; transitions J({Coder>Test}, {}) = 0 -> d = 1 -> mean 1/2.
    const other2 = [['Coder'], ['Coder:bash'], []];
    expect(structuralNoveltyFacets(me, [other1, other2])).toBeCloseTo(1 / 3, 12);
    expect(structuralNoveltyFacets(me, [other2])).toBeCloseTo(1 / 2, 12);
  });

  it('is 1 with no others and agrees with structuralNovelty for one facet', () => {
    expect(structuralNoveltyFacets(me, [])).toBe(1);
    expect(structuralNoveltyFacets([['a', 'b']], [[['a', 'b', 'c']]])).toBeCloseTo(structuralNovelty(['a', 'b'], [['a', 'b', 'c']]), 15);
  });
});

describe('asgmAnchorWeights (ASGM anchor selection, arXiv 2612.12732)', () => {
  it('w = sigma(10(a - 0.5)) / (1 + c) * (1 + lambda * nu), normalised', () => {
    // lambda = 1: A raw 0.5 * (1 + 1) = 1; B raw 0.5 * 1 = 0.5 -> 2/3 and 1/3.
    const w = byId(asgmAnchorWeights([
      { id: 'A', score: 0.5, children: 0, novelty: 1 },
      { id: 'B', score: 0.5, children: 0, novelty: 0 },
    ], { noveltyWeight: 1 }));
    expect(w.A).toBeCloseTo(2 / 3, 12);
    expect(w.B).toBeCloseTo(1 / 3, 12);
    // lambda = 2: A raw 0.5 / 2 * (1 + 2 * 0.5) = 0.5; B raw 0.5 -> 1/2 each.
    const w2 = byId(asgmAnchorWeights([
      { id: 'A', score: 0.5, children: 1, novelty: 0.5 },
      { id: 'B', score: 0.5, children: 0, novelty: 0 },
    ], { noveltyWeight: 2 }));
    expect(w2.A).toBeCloseTo(0.5, 12);
    expect(w2.B).toBeCloseTo(0.5, 12);
  });

  it('lambda = 0 (the paper\'s no-novelty ablation) reduces to the DGM weights', () => {
    const nodes = [
      { id: 'a', score: 0.3, children: 2, novelty: 0.9 },
      { id: 'b', score: 0.8, children: 0, novelty: 0.1 },
      { id: 'c', score: 1, children: 1, novelty: 0.5 },
    ];
    const asgm = asgmAnchorWeights(nodes, { noveltyWeight: 0 });
    const dgm = dgmParentWeights(nodes, { excludePerfect: false });
    asgm.forEach((w, i) => expect(w.weight).toBeCloseTo(dgm[i]!.weight, 15));
    // By hand: raw a = sigma(-2)/3 = 0.0397343073, b = sigma(3) = 0.9525741268, c = sigma(5)/2 = 0.4966535745;
    // total 1.4889620087, so b = 0.9525741268 / 1.4889620087 = 0.63975.
    const sig = (x: number) => 1 / (1 + Math.exp(-x));
    const total = sig(-2) / 3 + sig(3) + sig(5) / 2;
    expect(asgm[1]!.weight).toBeCloseTo(sig(3) / total, 12);
    expect(asgm[1]!.weight).toBeCloseTo(0.63975, 4);
  });

  it('uses DEFAULT_NOVELTY_WEIGHT when no weight is given', () => {
    const nodes = [{ id: 'a', score: 0.6, children: 0, novelty: 0.4 }, { id: 'b', score: 0.4, children: 1, novelty: 1 }];
    expect(asgmAnchorWeights(nodes)).toEqual(asgmAnchorWeights(nodes, { noveltyWeight: DEFAULT_NOVELTY_WEIGHT }));
  });
});

describe('cladeMetaproductivity (HGM clade-pooled estimate, arXiv 2510.21614)', () => {
  it('pools success counts over the clade: 30 successes and 10 failures give 0.75', () => {
    // A: 8 evaluations at 0.5 -> 4 successes; B (child of A): 32 at 0.8125 -> 26 successes. 30 / 40 = 0.75.
    const nodes = [
      { id: 'A', parentId: null, score: 0.5, evaluations: 8 },
      { id: 'B', parentId: 'A', score: 0.8125, evaluations: 32 },
    ];
    expect(cladeMetaproductivity(nodes, 'A')).toBeCloseTo(0.75, 12);
  });

  it('without counts every node weighs 1: clade scores 1, 1, 1, 0 give 0.75', () => {
    const nodes = [
      { id: 'r', parentId: null, score: 1 },
      { id: 'a', parentId: 'r', score: 1 },
      { id: 'b', parentId: 'r', score: 1 },
      { id: 'c', parentId: 'a', score: 0 }, // grandchild: still in r's clade
    ];
    expect(cladeMetaproductivity(nodes, 'r')).toBeCloseTo(0.75, 12);
    // a's clade is {a, c}: (1 + 0) / 2.
    expect(cladeMetaproductivity(nodes, 'a')).toBeCloseTo(0.5, 12);
  });

  it('ranks a low scorer with good descendants above a high scorer with failing ones (invariant)', () => {
    const nodes = [
      { id: 'root', parentId: null, score: 0.5 },
      { id: 'H', parentId: 'root', score: 0.9 },
      { id: 'h1', parentId: 'H', score: 0.1 },
      { id: 'h2', parentId: 'H', score: 0.1 },
      { id: 'L', parentId: 'root', score: 0.3 },
      { id: 'l1', parentId: 'L', score: 0.9 },
      { id: 'l2', parentId: 'L', score: 0.9 },
    ];
    const h = cladeMetaproductivity(nodes, 'H'); // (0.9 + 0.1 + 0.1) / 3 = 0.3667
    const l = cladeMetaproductivity(nodes, 'L'); // (0.3 + 0.9 + 0.9) / 3 = 0.7
    expect(h).toBeCloseTo(1.1 / 3, 12);
    expect(l).toBeCloseTo(2.1 / 3, 12);
    expect(l).toBeGreaterThan(h);
  });

  it('a leaf\'s clade is itself (the clade includes the node); unknown id or no evaluations is NaN', () => {
    const nodes = [{ id: 'leaf', parentId: null, score: 0.4 }, { id: 'unevaluated', parentId: null, score: 0.9, evaluations: 0 }];
    expect(cladeMetaproductivity(nodes, 'leaf')).toBeCloseTo(0.4, 12);
    expect(cladeMetaproductivity(nodes, 'missing')).toBeNaN();
    expect(cladeMetaproductivity(nodes, 'unevaluated')).toBeNaN();
  });

  it('terminates on a parentId cycle', () => {
    const nodes = [{ id: 'x', parentId: 'y', score: 1 }, { id: 'y', parentId: 'x', score: 0 }];
    expect(cladeMetaproductivity(nodes, 'x')).toBeCloseTo(0.5, 12);
  });
});

describe('selectParent (inverse CDF, caller-supplied u)', () => {
  const ws = [{ id: 'a', weight: 0.25 }, { id: 'b', weight: 0.5 }, { id: 'c', weight: 0.25 }];

  it('maps u to the bucket whose cumulative interval [lo, hi) contains it', () => {
    // a: [0, 0.25), b: [0.25, 0.75), c: [0.75, 1).
    expect(selectParent(ws, 0)).toBe('a');
    expect(selectParent(ws, 0.2499)).toBe('a');
    expect(selectParent(ws, 0.25)).toBe('b');
    expect(selectParent(ws, 0.7499)).toBe('b');
    expect(selectParent(ws, 0.75)).toBe('c');
    expect(selectParent(ws, 0.9999)).toBe('c');
  });

  it('never returns a zero-weight id', () => {
    expect(selectParent([{ id: 'z', weight: 0 }, { id: 'b', weight: 1 }], 0)).toBe('b');
    expect(selectParent([{ id: 'a', weight: 1 }, { id: 'z', weight: 0 }], 0.9999)).toBe('a');
  });

  it('accepts unnormalised weights and goes uniform when all are zero', () => {
    // a: [0, 1/4), b: [1/4, 1) of total 4.
    expect(selectParent([{ id: 'a', weight: 1 }, { id: 'b', weight: 3 }], 0.2)).toBe('a');
    expect(selectParent([{ id: 'a', weight: 1 }, { id: 'b', weight: 3 }], 0.25)).toBe('b');
    // floor(0.5 * 4) = 2 -> third entry.
    expect(selectParent([{ id: 'a', weight: 0 }, { id: 'b', weight: 0 }, { id: 'c', weight: 0 }, { id: 'd', weight: 0 }], 0.5)).toBe('c');
  });

  it('throws on no candidates or a non-finite u', () => {
    expect(() => selectParent([], 0.5)).toThrow();
    expect(() => selectParent(ws, NaN)).toThrow();
  });
});

describe('steppingStones (DGM weights over a target\'s archived attempts, arXiv 2505.22954)', () => {
  const T = { kind: 'skill' as const, name: 'x' };
  const mk = (id: string, parentId: string | null, outcome: AttemptRecord['outcome'], scoreAfter?: number, target = T): AttemptRecord => ({
    schema: 1, id, target, parentId, createdAt: '2026-12-16T10:00:00Z', proposer: 'p', changedPaths: [], outcome,
    ...(scoreAfter === undefined ? {} : { scoreAfter }),
  });

  const records = [
    mk('R', null, 'BASELINE', 0.5),
    mk('A', 'R', 'IMPROVED', 0.6),
    mk('B', 'R', 'REGRESSED', 0.4),
    mk('F', 'A', 'FAILED'),           // broke: not a node, not a functioning child of A
    mk('J', 'A', 'REJECTED', 0.9),    // refused: not a node, not a child of A
    mk('Z', 'R', 'IMPROVED', 0.99, { kind: 'skill', name: 'other' }), // other target
  ];

  it('weights scored, functioning attempts and returns the top k', () => {
    // Nodes: R (0.5, children A and B = 2), A (0.6, 0), B (0.4, 0).
    // Raw: R = sigma(0)/3 = 1/6; A = sigma(1); B = sigma(-1). Total = 1/6 + 1 = 7/6.
    // A = sigma(1) * 6/7 = 0.6266216388; B = sigma(-1) * 6/7 = 0.2305212183; R = (1/6) * 6/7 = 1/7.
    const top = steppingStones(records, T, 2);
    expect(top.map((s) => s.id)).toEqual(['A', 'B']);
    expect(top[0]!.weight).toBeCloseTo(SIG_1 * 6 / 7, 12);
    expect(top[1]!.weight).toBeCloseTo(SIG_M1 * 6 / 7, 12);
    expect(top[0]).toMatchObject({ score: 0.6, children: 0 });
    const all = steppingStones(records, T, 10);
    expect(all.map((s) => s.id)).toEqual(['A', 'B', 'R']);
    expect(all[2]).toMatchObject({ id: 'R', children: 2, score: 0.5 });
    expect(all[2]!.weight).toBeCloseTo(1 / 7, 12);
  });

  it('counts a HELD child as functioning and leaves out a perfect score', () => {
    const rs = [mk('R', null, 'BASELINE', 0.5), mk('H', 'R', 'HELD'), mk('P', 'R', 'IMPROVED', 1)];
    // R has children H and P (both functioning); P is perfect, weight 0, so only R remains.
    const out = steppingStones(rs, T, 5);
    expect(out).toEqual([{ id: 'R', weight: 1, score: 0.5, children: 2 }]);
  });

  it('returns no stones for an archive whose scored variants are all perfect (DGM eligible set alpha_i < 1)', () => {
    // R (BASELINE, 1) and its child A (IMPROVED, 1): nothing is eligible as a parent.
    const rs = [mk('R', null, 'BASELINE', 1), mk('A', 'R', 'IMPROVED', 1)];
    expect(steppingStones(rs, T, 5)).toEqual([]);
    // On a 0-10 scale every score clamps to 1, so the same holds.
    expect(steppingStones([mk('R', null, 'BASELINE', 7), mk('A', 'R', 'IMPROVED', 9)], T, 5)).toEqual([]);
    // With the exclusion off both come back: R = sigma(5)/2 (one child), A = sigma(5) -> 1/3 and 2/3.
    const off = steppingStones(rs, T, 5, { excludePerfect: false });
    expect(off.map((s) => s.id)).toEqual(['A', 'R']);
    expect(off[0]!.weight).toBeCloseTo(2 / 3, 12);
    expect(off[1]!.weight).toBeCloseTo(1 / 3, 12);
  });

  it('returns nothing for k = 0 or a target with no scored attempts', () => {
    expect(steppingStones(records, T, 0)).toEqual([]);
    expect(steppingStones(records, { kind: 'agent', name: 'x' }, 3)).toEqual([]);
  });
});
