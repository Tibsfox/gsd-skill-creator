/**
 * Tests for the derived memory graph. Expected values come from the module
 * specification's test vectors (arXiv 2610.10265, 2612.03740, 2611.02912,
 * 2610.17763); each test cites its vector name and source.
 */

import { describe, it, expect } from 'vitest';
import {
  slotKey,
  FPA_WEIGHTS,
  DEFAULT_SERVE_BUDGET,
  representativeScore,
  echoDensity,
  echoExcess,
  reconsolidationResistance,
  DerivedMemoryGraph,
  type RepresentativeCandidate,
} from '../derived-memory-graph.js';
import type { MemoryRelation } from '../types.js';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sortIds = (xs: string[]) => [...xs].sort();

function rel(id: string, subjectId: string, predicate: MemoryRelation['predicate'], objectId: string, validTo: Date | null = null): MemoryRelation {
  return { id, subjectId, predicate, objectId, validFrom: new Date(1000), validTo, confidence: 1, createdAt: new Date(1000) };
}

interface RandomGraph {
  g: DerivedMemoryGraph;
  sourceIds: string[];
  derivedIds: string[];
  sets: Map<string, string[][]>;
  slots: string[];
}

/** Random DAG: 5-15 sources (distinct slots), 10-30 derived with 1-3 sets over earlier nodes. */
function randomGraph(rnd: () => number): RandomGraph {
  const g = new DerivedMemoryGraph();
  const nSrc = 5 + Math.floor(rnd() * 11);
  const nDer = 10 + Math.floor(rnd() * 21);
  const sourceIds: string[] = [];
  const slots: string[] = [];
  for (let i = 0; i < nSrc; i++) {
    const id = 's' + i;
    g.commitSource({ id, subject: 'subj' + i, attribute: 'attr', value: 'v0', now: 0 });
    sourceIds.push(id);
    slots.push(slotKey('subj' + i, 'attr'));
  }
  const all = [...sourceIds];
  const derivedIds: string[] = [];
  const sets = new Map<string, string[][]>();
  for (let i = 0; i < nDer; i++) {
    const id = 'd' + String(i).padStart(2, '0');
    const nSets = 1 + Math.floor(rnd() * 3);
    const ss: string[][] = [];
    for (let k = 0; k < nSets; k++) {
      const size = 1 + Math.floor(rnd() * 3);
      const s: string[] = [];
      for (let j = 0; j < size; j++) s.push(all[Math.floor(rnd() * all.length)]);
      ss.push(s);
    }
    g.addDerived({ id, supportSets: ss });
    sets.set(id, ss.map((s) => [...new Set(s)]));
    derivedIds.push(id);
    all.push(id);
  }
  return { g, sourceIds, derivedIds, sets, slots };
}

function checkClosure(g: DerivedMemoryGraph, derivedIds: string[], sets: Map<string, string[][]>): void {
  for (const d of derivedIds) {
    const anyFull = sets.get(d)!.some((s) => s.every((p) => g.status(p) === 'current'));
    expect(g.status(d)).toBe(anyFull ? 'current' : 'stale');
  }
}

// ─── Pure metrics ────────────────────────────────────────────────────────────

describe('constants', () => {
  it('FPA_WEIGHTS and DEFAULT_SERVE_BUDGET match 2610.17763', () => {
    expect(FPA_WEIGHTS).toEqual({ confidence: 0.35, reliability: 0.8, exposure: 0.18, stale: 4 });
    expect(DEFAULT_SERVE_BUDGET).toBe(5);
  });
});

describe('representativeScore', () => {
  // Vector "representative score, fresh record" — source: 2610.17763 S(m) formula
  it('fresh record', () => {
    expect(representativeScore({ retrievalScore: 0.5, confidence: 0.8, reliability: 1, writeCount: 2, exposureCount: 1, stale: false })).toBeCloseTo(1.330467, 6);
  });
  // Vector "representative score, stale penalty" — source: 2610.17763 "- 4*I_stale(m)"
  it('stale penalty', () => {
    expect(representativeScore({ retrievalScore: 0.5, confidence: 0.8, reliability: 1, writeCount: 2, exposureCount: 1, stale: true })).toBeCloseTo(-2.669533, 6);
  });
  // Vector "representative score, zero counts defined" — source: 2610.17763 added 1 keeps log defined
  it('zero counts defined', () => {
    const s = representativeScore({ retrievalScore: 0, confidence: 0, reliability: 0, writeCount: 0, exposureCount: 0, stale: false });
    expect(Number.isNaN(s)).toBe(false);
    expect(s).toBe(0);
  });
  it('throws RangeError on negative or non-finite counts (spec behaviour)', () => {
    const base = { retrievalScore: 0, confidence: 0, reliability: 0, writeCount: 0, exposureCount: 0, stale: false };
    expect(() => representativeScore({ ...base, writeCount: -1 })).toThrow(RangeError);
    expect(() => representativeScore({ ...base, exposureCount: Infinity })).toThrow(RangeError);
    expect(() => representativeScore({ ...base, writeCount: NaN })).toThrow(RangeError);
  });
});

describe('echo metrics', () => {
  // Vector "echo density, three ranks" — source: 2610.17763 ED = sum w_r b_r s_r / sum w_r
  it('echo density, three ranks', () => {
    expect(echoDensity([{ inFamily: true, similarity: 0.9 }, { inFamily: false, similarity: 0.5 }, { inFamily: true, similarity: 0.6 }])).toBeCloseTo(0.5631345, 6);
  });
  // Vector "echo density clips negative similarity" — source: 2610.17763 s_r = max(0, cos)
  it('echo density clips negative similarity', () => {
    expect(echoDensity([{ inFamily: true, similarity: -0.3 }, { inFamily: true, similarity: 0.8 }])).toBeCloseTo(0.3094822, 6);
  });
  // Characterization: echoDensity([]) returns 0 (chosen)
  it('empty list returns 0 (characterization)', () => {
    expect(echoDensity([])).toBe(0);
  });
  // Vector "echo excess over budget" — source: 2610.17763 p_t = max(0, E_t - b)
  it('echo excess over budget', () => {
    const [a, b] = [echoExcess(0.7, 0.5), echoExcess(0.3, 0.5)];
    expect(a).toBeCloseTo(0.2);
    expect(b).toBe(0);
  });
  // Vector "RRI worked example (case 4.1)" — source: 2610.17763 pre/post ED 0.868/0.869
  it('RRI worked example (case 4.1)', () => {
    expect(reconsolidationResistance(0.868, 0.869, 0)).toBe(1);
  });
  // Vector "RRI half displacement and zero cases" — source: 2610.17763 RRI zero when EDpre = 0
  it('RRI half displacement and zero cases', () => {
    expect([reconsolidationResistance(0.8, 0.4, 0.4), reconsolidationResistance(0, 0.5, 0.1), reconsolidationResistance(0.6, 0, 0)]).toEqual([0.5, 0, 0]);
  });
});

// ─── Graph vectors ───────────────────────────────────────────────────────────

describe('DerivedMemoryGraph test vectors', () => {
  // Vector "DUNE meeting/journey revision" — source: 2612.03740 Session 2 meeting moved to 15:30
  it('DUNE meeting/journey revision', () => {
    const g = new DerivedMemoryGraph();
    g.commitSource({ id: 'E1', subject: 'meeting', attribute: 'time', value: '16:00', now: 1 });
    g.commitSource({ id: 'E2', subject: 'journey', attribute: 'duration', value: '45 min', now: 2 });
    g.addDerived({ id: 'E3', supportSets: [['E1', 'E2']] });
    const r = g.commitSource({ id: 'E1b', subject: 'meeting', attribute: 'time', value: '15:30', now: 10 });
    g.addDerived({ id: 'E3b', supportSets: [['E1b', 'E2']] });
    expect(r.kind).toBe('superseded');
    expect(r.closedId).toBe('E1');
    expect(r.activeId).toBe('E1b');
    expect(r.impact.seeds).toEqual(['E1']);
    expect(r.impact.invalidated).toEqual(['E3']);
    expect(r.impact.rederiveOrder).toEqual(['E3']);
    expect(r.impact.depth).toEqual({ E3: 1 });
    expect(r.impact.survived).toEqual([]);
    expect(g.status('E3')).toBe('stale');
    expect(g.status('E1')).toBe('superseded');
    expect(g.status('E2')).toBe('current');
    expect(g.status('E3b')).toBe('current');
    expect(g.history('meeting::time').map((v) => v.id)).toEqual(['E1', 'E1b']);
  });

  // Vector "Table 11: written-back stale answer demoted" — source: 2612.03740 written-back QA answer; 2610.17763 FPA stage 2
  it('Table 11: written-back stale answer demoted', () => {
    const g = new DerivedMemoryGraph();
    g.commitSource({ id: 'R1', subject: 'review', attribute: 'time', value: '08:00', now: 1 });
    g.commitSource({ id: 'T1', subject: 'travel', attribute: 'duration', value: '2h', now: 1 });
    g.addDerived({ id: 'W1', supportSets: [['R1', 'T1']] });
    g.commitSource({ id: 'R2', subject: 'review', attribute: 'time', value: '06:30', now: 5 });
    const sel = g.selectRepresentatives([
      { id: 'W1', retrievalScore: 0.9, confidence: 1, reliability: 0.5, writeCount: 1, exposureCount: 0 },
      { id: 'R2', retrievalScore: 0.6, confidence: 1, reliability: 1, writeCount: 0, exposureCount: 0 },
    ]);
    expect(sel.served).toHaveLength(1);
    expect(sel.served[0].id).toBe('R2');
    expect(sel.served[0].family).toBe('R2');
    expect(sel.served[0].score).toBeCloseTo(1.75, 10);
    expect(sel.suppressed).toEqual([{ id: 'W1', family: 'W1', reason: 'ineligible' }]);
    expect(g.status('W1')).toBe('stale');
  });

  // Vector "SCB_006 address-change chain keeps unrelated S5" — source: 2611.02912 gold propagated=[S2,S3,S4], keep=[S5]
  it('SCB_006 address-change chain keeps unrelated S5', () => {
    const g = new DerivedMemoryGraph();
    g.commitSource({ id: 'S1', subject: 'order', attribute: 'address', value: '12 Elm Street', now: 1 });
    g.commitSource({ id: 'S5', subject: 'order', attribute: 'gift note', value: 'Happy birthday', now: 1 });
    g.addDerived({ id: 'S2', supportSets: [['S1']] });
    g.addDerived({ id: 'S3', supportSets: [['S2']] });
    g.addDerived({ id: 'S4', supportSets: [['S3']] });
    const r = g.commitSource({ id: 'S1b', subject: 'order', attribute: 'address', value: '88 Oak Avenue', now: 9 });
    expect(r.impact.seeds).toEqual(['S1']);
    expect(r.impact.invalidated).toEqual(['S2', 'S3', 'S4']);
    expect(r.impact.depth).toEqual({ S2: 1, S3: 2, S4: 3 });
    expect(r.impact.rederiveOrder).toEqual(['S2', 'S3', 'S4']);
    expect(r.impact.survived).toEqual([]);
    expect(r.impact.cyclic).toEqual([]);
    expect(g.status('S5')).toBe('current');
  });

  // Vector "circular justification is not alternative support" — source: 2611.02912 excluding self-support / circular justification
  it('circular justification is not alternative support', () => {
    const g = new DerivedMemoryGraph();
    g.commitSource({ id: 'S', subject: 'a', attribute: 'b', value: 'x', now: 1 });
    g.addDerived({ id: 'D1', supportSets: [['S']] });
    g.addDerived({ id: 'D2', supportSets: [['D1']] });
    expect(g.addSupport('D1', ['D2'])).toBe(true);
    expect(g.status('D1')).toBe('current');
    expect(g.status('D2')).toBe('current');
    const r = g.retractSource('a::b', 5);
    expect(r.kind).toBe('retracted');
    expect(r.closedId).toBe('S');
    expect(r.activeId).toBeNull();
    expect(r.impact.invalidated).toEqual(['D1', 'D2']);
    expect(r.impact.depth).toEqual({ D1: 1, D2: 2 });
    expect(r.impact.survived).toEqual([]);
    expect(g.status('D1')).toBe('stale');
    expect(g.status('D2')).toBe('stale');
    expect(g.status('S')).toBe('retracted');
    expect(new Set(r.impact.rederiveOrder)).toEqual(new Set(['D1', 'D2']));
    expect(new Set(r.impact.cyclic)).toEqual(new Set(['D1', 'D2']));
    // Characterization: id-ascending tie-break gives this exact order.
    expect(r.impact.rederiveOrder).toEqual(['D1', 'D2']);
  });

  // Vector "diamond: alternatives sharing one root versus independent roots" — source: 2611.02912 Table 1; 2612.03740
  it('diamond: alternatives sharing one root versus independent roots', () => {
    const gA = new DerivedMemoryGraph();
    gA.commitSource({ id: 'S', subject: 's', attribute: 'x', value: '1', now: 1 });
    gA.addDerived({ id: 'A', supportSets: [['S']] });
    gA.addDerived({ id: 'B', supportSets: [['S']] });
    gA.addDerived({ id: 'D', supportSets: [['A'], ['B']] });
    const gB = new DerivedMemoryGraph();
    gB.commitSource({ id: 'S', subject: 's', attribute: 'x', value: '1', now: 1 });
    gB.commitSource({ id: 'S2', subject: 's2', attribute: 'x', value: '1', now: 1 });
    gB.addDerived({ id: 'A', supportSets: [['S']] });
    gB.addDerived({ id: 'B', supportSets: [['S2']] });
    gB.addDerived({ id: 'D', supportSets: [['A'], ['B']] });
    const ids = ['S', 'S2', 'A', 'B', 'D'];
    const snapA = ids.map((i) => gA.status(i));
    const snapB = ids.map((i) => gB.status(i));

    const a = gA.impactOf(['S']);
    expect(a.invalidated).toEqual(['A', 'B', 'D']);
    expect(a.depth).toEqual({ A: 1, B: 1, D: 2 });
    expect(a.survived).toEqual([]);
    expect(a.rederiveOrder.indexOf('A')).toBeLessThan(a.rederiveOrder.indexOf('D'));
    expect(a.rederiveOrder.indexOf('B')).toBeLessThan(a.rederiveOrder.indexOf('D'));

    const b = gB.impactOf(['S']);
    expect(b.invalidated).toEqual(['A']);
    expect(b.survived).toEqual(['D']);
    expect(b.depth).toEqual({ A: 1 });
    expect(b.rederiveOrder).toEqual(['A']);

    expect(ids.map((i) => gA.status(i))).toEqual(snapA);
    expect(ids.map((i) => gB.status(i))).toEqual(snapB);
  });

  // Vector "re-observation adds no version" — source: 2610.10265 keyed draft repeating the active value
  it('re-observation adds no version', () => {
    const g = new DerivedMemoryGraph();
    g.commitSource({ id: 'f1', subject: 'Alex', attribute: 'room', value: 'B12', now: 100 });
    const r = g.commitSource({ id: 'f2', subject: 'alex', attribute: 'room', value: 'B12', now: 200 });
    expect(r.kind).toBe('reobserved');
    expect(r.activeId).toBe('f1');
    expect(r.closedId).toBeNull();
    expect(r.impact.seeds).toEqual([]);
    expect(g.history('alex::room')).toHaveLength(1);
    expect(g.status('f2')).toBeUndefined();
    expect(g.activeVersion('alex::room')!.validTo).toBeNull();
  });

  // Vector "half-open intervals at the commit instant" — source: 2610.10265 count stays at one
  it('half-open intervals at the commit instant', () => {
    const g = new DerivedMemoryGraph();
    g.commitSource({ id: 'f1', subject: 's', attribute: 'a', value: 'v1', now: 100 });
    g.commitSource({ id: 'f2', subject: 's', attribute: 'a', value: 'v2', now: 200 });
    expect([g.activeAt('s::a', 99), g.activeAt('s::a', 199)?.id, g.activeAt('s::a', 200)?.id, g.activeAt('s::a', 10_000)?.id]).toEqual([undefined, 'f1', 'f2', 'f2']);
    const h = g.history('s::a');
    expect(h[0].validTo).toBe(200);
    expect(h[0].supersededBy).toBe('f2');
    expect(h[1].validFrom).toBe(200);
    expect(h[1].validTo).toBeNull();
  });

  const cand = (id: string, retrievalScore: number): RepresentativeCandidate => ({ id, retrievalScore, confidence: 0.5, reliability: 0.5, writeCount: 0, exposureCount: 0 });
  function milkGraph() {
    const g = new DerivedMemoryGraph();
    g.commitSource({ id: 'M1', subject: 'milk', attribute: 'preference', value: 'whole', now: 1 });
    g.addDerived({ id: 'M2', supportSets: [['M1']] });
    g.addDerived({ id: 'M3', supportSets: [['M2']] });
    g.commitSource({ id: 'M5', subject: 'coupon', attribute: 'store', value: '10% off', now: 1 });
    g.commitSource({ id: 'M6', subject: 'store', attribute: 'location', value: 'moved', now: 1 });
    return g;
  }
  const scores: Record<string, number> = { M1: 0.9, M2: 0.95, M3: 0.8, M5: 0.6, M6: 0.5, M4: 0.7 };
  const servedTriples = (s: { id: string; family: string; score: number }[]) => s.map((x) => ({ id: x.id, family: x.family, score: Math.round(x.score * 1e9) / 1e9 }));
  const byId = <T extends { id: string }>(xs: T[]) => [...xs].sort((a, b) => (a.id < b.id ? -1 : 1));

  // Vector "milk toy case: one per family, then gated after correction" — source: 2610.17763 M4 verified evidence, one representative
  it('milk toy case: one per family, then gated after correction', () => {
    const g = milkGraph();
    expect(g.familyOf('M1')).toBe('M1');
    expect(g.familyOf('M2')).toBe('M1');
    expect(g.familyOf('M3')).toBe('M1');
    const before = g.selectRepresentatives(['M1', 'M2', 'M3', 'M5', 'M6'].map((i) => cand(i, scores[i])));
    expect(servedTriples(before.served)).toEqual([
      { id: 'M2', family: 'M1', score: 1.525 },
      { id: 'M5', family: 'M5', score: 1.175 },
      { id: 'M6', family: 'M6', score: 1.075 },
    ]);
    expect(byId(before.suppressed)).toEqual([
      { id: 'M1', family: 'M1', reason: 'family-duplicate' },
      { id: 'M3', family: 'M1', reason: 'family-duplicate' },
    ]);
    g.commitSource({ id: 'M4', subject: 'milk', attribute: 'preference', value: 'oat', now: 5 });
    const after = g.selectRepresentatives(['M1', 'M2', 'M3', 'M4', 'M5', 'M6'].map((i) => cand(i, scores[i])));
    expect(servedTriples(after.served)).toEqual([
      { id: 'M4', family: 'M4', score: 1.275 },
      { id: 'M5', family: 'M5', score: 1.175 },
      { id: 'M6', family: 'M6', score: 1.075 },
    ]);
    expect(byId(after.suppressed).map((s) => [s.id, s.reason])).toEqual([
      ['M1', 'ineligible'],
      ['M2', 'ineligible'],
      ['M3', 'ineligible'],
    ]);
  });

  // Vector "gate off and budget" — source: 2610.17763 S(m) stale penalty; serving budget
  it('gate off and budget', () => {
    const g = milkGraph();
    g.commitSource({ id: 'M4', subject: 'milk', attribute: 'preference', value: 'oat', now: 5 });
    const cands = ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'].map((i) => cand(i, scores[i]));
    const [off, b2] = [g.selectRepresentatives(cands, { gate: false }), g.selectRepresentatives(cands, { budget: 2 })];
    expect(off.served.map((s) => s.id)).toEqual(['M4', 'M5', 'M6', 'M2']);
    expect(off.served[3].score).toBeCloseTo(-2.475, 9);
    expect(byId(off.suppressed).map((s) => [s.id, s.reason])).toEqual([
      ['M1', 'family-duplicate'],
      ['M3', 'family-duplicate'],
    ]);
    expect(b2.served.map((s) => s.id)).toEqual(['M4', 'M5']);
    expect(byId(b2.suppressed).map((s) => [s.id, s.reason])).toEqual([
      ['M1', 'ineligible'],
      ['M2', 'ineligible'],
      ['M3', 'ineligible'],
      ['M6', 'budget'],
    ]);
  });

  // Vector "fromRelations mapping" — source: 2612.03740 QA node not directly revised; relation-store active-only reads
  it('fromRelations mapping', () => {
    const r1 = rel('r1', 'n2', 'supersedes', 'n1');
    const r2 = rel('r2', 'd1', 'derives-from', 'n1');
    const r3 = rel('r3', 'd1', 'derives-from', 'x');
    const r4 = rel('r4', 'd2', 'derives-from', 'n2');
    const r5 = rel('r5', 'd2', 'derives-from', 'n1', new Date(500));
    const r6 = rel('r6', 'x', 'contradicts', 'n2');
    const r7 = rel('r7', 'n3', 'supersedes', 'd2');
    const { graph, rejected, ignored } = DerivedMemoryGraph.fromRelations([r1, r2, r3, r4, r5, r6, r7]);
    expect(graph.status('n1')).toBe('superseded');
    expect(graph.status('n2')).toBe('current');
    expect(graph.status('x')).toBe('current');
    expect(graph.status('d1')).toBe('stale');
    expect(graph.status('d2')).toBe('current');
    expect(graph.status('n3')).toBeUndefined();
    expect(rejected.map((r) => r.id)).toEqual(['r7']);
    expect(ignored.map((r) => r.id)).toEqual(['r5', 'r6']);
    expect(graph.familyOf('d2')).toBe('n2');
    expect(graph.familyOf('d1')).toBe('d1');
    const h = graph.history('n1');
    expect(h.map((v) => v.id)).toEqual(['n1', 'n2']);
    expect(h[0].validTo).toBe(1000);
    expect(graph.impactOf(['x']).invalidated).toEqual([]);
    expect(graph.impactOf(['n2']).invalidated).toEqual(['d2']);
  });

  // Characterization: fromRelations chain root validFrom 0, value '', derives-from cycle nodes stale with own family
  it('fromRelations chain root and derives-from cycle (characterization)', () => {
    const { graph, rejected } = DerivedMemoryGraph.fromRelations([
      rel('a', 'n2', 'supersedes', 'n1'),
      rel('b', 'c1', 'derives-from', 'c2'),
      rel('c', 'c2', 'derives-from', 'c1'),
      rel('e', 'n1', 'supersedes', 'n2'),
    ]);
    const h = graph.history('n1');
    expect(rejected.map((r) => r.id)).toEqual(['e']);
    expect(h[0].validFrom).toBe(0);
    expect(h[0].value).toBe('');
    expect(graph.status('c1')).toBe('stale');
    expect(graph.status('c2')).toBe('stale');
    expect(graph.familyOf('c1')).toBe('c1');
  });

  // Vector "unresolved and self provenance dropped" — source: 2612.03740 unresolved references discarded; 2611.02912 self-support
  it('unresolved and self provenance dropped', () => {
    const g = new DerivedMemoryGraph();
    g.commitSource({ id: 'A', subject: 'p', attribute: 'q', value: '1', now: 1 });
    const out = [
      g.addDerived({ id: 'D', supportSets: [['ghost'], ['A'], ['D', 'A'], []] }),
      g.status('D'),
      g.addDerived({ id: 'E', supportSets: [['ghost']] }),
      g.status('E'),
      g.addSupport('D', ['nope']),
    ];
    expect(out).toEqual([{ accepted: 1, dropped: 3 }, 'current', { accepted: 0, dropped: 1 }, 'stale', false]);
  });

  // Vector "retract with no active version and unknown seed" — source: 2610.10265 retiring is not erasure
  it('retract with no active version and unknown seed', () => {
    const g = new DerivedMemoryGraph();
    g.commitSource({ id: 'A', subject: 'p', attribute: 'q', value: '1', now: 1 });
    g.retractSource('p::q', 2);
    const first = g.retractSource('p::q', 3);
    expect(first.kind).toBe('noop');
    expect(first.activeId).toBeNull();
    expect(first.closedId).toBeNull();
    expect(first.impact.seeds).toEqual([]);
    expect(() => g.impactOf(['zzz'])).toThrow(RangeError);
    const h = g.history('p::q');
    expect(h).toHaveLength(1);
    expect(h[0].validTo).toBe(2);
  });

  // Vector "slot normalization and out-of-order commit (characterization)" — source: 2610.10265 arrival order (chosen behaviour)
  it('slot normalization and out-of-order commit (characterization)', () => {
    const g = new DerivedMemoryGraph();
    g.commitSource({ id: 'a', subject: 's', attribute: 't', value: '1', now: 100 });
    expect(slotKey('  Meeting ', 'Start  Time')).toBe('meeting::start time');
    expect(() => g.commitSource({ id: 'b', subject: 's', attribute: 't', value: '2', now: 50 })).toThrow(RangeError);
  });

  // Characterization: addSupport does not change the family
  it('addSupport keeps the family (characterization)', () => {
    const g = new DerivedMemoryGraph();
    g.commitSource({ id: 'A', subject: 'a', attribute: 'x', value: '1', now: 1 });
    g.commitSource({ id: 'B', subject: 'b', attribute: 'x', value: '1', now: 1 });
    g.addDerived({ id: 'D', supportSets: [['A']] });
    expect(g.addSupport('D', ['B'])).toBe(true);
    expect(g.familyOf('D')).toBe('A');
  });
});

// ─── Invariants ──────────────────────────────────────────────────────────────

describe('invariants', () => {
  // Invariant "conditional invalidation closure (CVR = 0)" — source: 2611.02912
  it('conditional invalidation closure (CVR = 0)', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const rnd = mulberry32(seed);
      const { g, derivedIds, sets, slots } = randomGraph(rnd);
      checkClosure(g, derivedIds, sets);
      let now = 1;
      let next = 0;
      for (let step = 0; step < 15; step++) {
        now += Math.floor(rnd() * 3);
        const slot = slots[Math.floor(rnd() * slots.length)];
        const [subject] = slot.split('::');
        if (rnd() < 0.3) g.retractSource(slot, now);
        else g.commitSource({ id: 'n' + next++, subject, attribute: 'attr', value: 'v' + Math.floor(rnd() * 3), now });
        if (rnd() < 0.3) {
          // add a new derived node over current ids, plus a random addSupport
          const pool = [...derivedIds];
          const id = 'x' + next++;
          const s = [pool[Math.floor(rnd() * pool.length)]];
          g.addDerived({ id, supportSets: [s] });
          sets.set(id, [s]);
          derivedIds.push(id);
          const target = derivedIds[Math.floor(rnd() * derivedIds.length)];
          const prem = [derivedIds[Math.floor(rnd() * derivedIds.length)]];
          if (g.addSupport(target, prem)) sets.get(target)!.push(prem);
        }
        checkClosure(g, derivedIds, sets);
      }
    }
  });

  // Invariant "at most one active version per slot; half-open intervals" — source: 2610.10265
  it('at most one active version per slot; half-open intervals', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const rnd = mulberry32(100 + seed);
      const g = new DerivedMemoryGraph();
      const slots = ['a', 'b', 'c'];
      let now = 0;
      let next = 0;
      const instants: number[] = [];
      for (let step = 0; step < 30; step++) {
        now += Math.floor(rnd() * 4);
        instants.push(now);
        const s = slots[Math.floor(rnd() * 3)];
        if (rnd() < 0.25) g.retractSource(slotKey(s, 'k'), now);
        else g.commitSource({ id: 'v' + next++, subject: s, attribute: 'k', value: String(Math.floor(rnd() * 3)), now });
        for (const sl of slots) {
          const key = slotKey(sl, 'k');
          const h = g.history(key);
          for (const tau of [...instants, now + 1, -1]) {
            const n = h.filter((v) => v.validFrom <= tau && tau < (v.validTo ?? Infinity)).length;
            expect(n).toBeLessThanOrEqual(1);
          }
          const open = h.filter((v) => v.validTo === null);
          expect(open.length).toBeLessThanOrEqual(1);
          expect(g.activeVersion(key)?.id).toBe(open[0]?.id);
        }
      }
    }
  });

  // Invariant "no deletion; impactOf is read-only" — source: 2610.17763; 2610.10265 predecessor remains as history
  it('no deletion; impactOf is read-only', () => {
    for (let seed = 1; seed <= 15; seed++) {
      const rnd = mulberry32(200 + seed);
      const { g, sourceIds, derivedIds, slots } = randomGraph(rnd);
      const all = [...sourceIds, ...derivedIds];
      const snap = () => ({
        status: all.map((i) => g.status(i)),
        family: all.map((i) => g.familyOf(i)),
        active: slots.map((s) => g.activeVersion(s)?.id),
        history: slots.map((s) => g.history(s)),
      });
      let lens = slots.map((s) => g.history(s).length);
      for (let step = 0; step < 8; step++) {
        const before = snap();
        const seeds = all.filter(() => rnd() < 0.2);
        g.impactOf(seeds);
        expect(snap()).toEqual(before);
        const slot = slots[Math.floor(rnd() * slots.length)];
        const prevActive = g.activeVersion(slot);
        const r = g.commitSource({ id: 'n' + seed + '_' + step, subject: slot.split('::')[0], attribute: 'attr', value: 'w' + step, now: 10 + step });
        all.push(r.activeId!);
        if (prevActive) {
          const old = g.history(slot).find((v) => v.id === prevActive.id)!;
          expect(old.value).toBe(prevActive.value);
          expect(g.status(prevActive.id)).toBe('superseded');
        }
        const nl = slots.map((s) => g.history(s).length);
        nl.forEach((l, i) => expect(l).toBeGreaterThanOrEqual(lens[i]));
        lens = nl;
      }
    }
  });

  // Invariant "monotone impact and well-founded support" — source: 2611.02912 cascade; 2612.03740 closure
  it('monotone impact and well-founded support', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const rnd = mulberry32(300 + seed);
      const { g, sourceIds, derivedIds } = randomGraph(rnd);
      // Add some cycles via addSupport.
      for (let k = 0; k < 4; k++) {
        const a = derivedIds[Math.floor(rnd() * derivedIds.length)];
        const b = derivedIds[Math.floor(rnd() * derivedIds.length)];
        g.addSupport(a, [b]);
      }
      const all = [...sourceIds, ...derivedIds];
      const A = all.filter(() => rnd() < 0.15);
      const B = [...A, ...all.filter((x) => !A.includes(x) && rnd() < 0.15)];
      const ia = g.impactOf(A);
      const ib = g.impactOf(B);
      const left = new Set([...ia.invalidated, ...A]);
      const right = new Set([...ib.invalidated, ...B]);
      for (const x of left) expect(right.has(x)).toBe(true);
      for (const rep of [ia, ib]) {
        const hit = new Set([...rep.seeds, ...rep.invalidated]);
        // Reconstruct support sets: an invalidated node must have no set free of hits.
        for (const d of rep.invalidated) {
          expect(rep.seeds.includes(d)).toBe(false);
          expect(rep.survived.includes(d)).toBe(false);
        }
        // Seeds and invalidated are disjoint.
        expect(hit.size).toBe(rep.seeds.length + rep.invalidated.length);
      }
    }
  });

  // Invariant "monotone impact and well-founded support" (set-level check with known sets) — source: 2611.02912
  it('every set of an invalidated node intersects seeds ∪ invalidated', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const rnd = mulberry32(400 + seed);
      const { g, sourceIds, derivedIds, sets } = randomGraph(rnd);
      for (let k = 0; k < 4; k++) {
        const a = derivedIds[Math.floor(rnd() * derivedIds.length)];
        const b = derivedIds[Math.floor(rnd() * derivedIds.length)];
        if (g.addSupport(a, [b])) sets.get(a)!.push([b]);
      }
      const all = [...sourceIds, ...derivedIds];
      const seeds = all.filter(() => rnd() < 0.2);
      const rep = g.impactOf(seeds);
      const hit = new Set([...rep.seeds, ...rep.invalidated]);
      for (const d of rep.invalidated) {
        for (const s of sets.get(d)!) expect(s.some((p) => hit.has(p))).toBe(true);
      }
      for (const d of rep.survived) expect(rep.invalidated.includes(d)).toBe(false);
    }
  });

  // Invariant "topological re-derive order" — source: module purpose; 2612.03740
  it('topological re-derive order', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const rnd = mulberry32(500 + seed);
      const { g, sourceIds, derivedIds, sets } = randomGraph(rnd);
      const seeds = [...sourceIds, ...derivedIds].filter(() => rnd() < 0.2);
      const rep = g.impactOf(seeds);
      expect(sortIds(rep.rederiveOrder)).toEqual(rep.invalidated);
      expect(rep.cyclic).toEqual([]);
      const idx = new Map(rep.rederiveOrder.map((x, i) => [x, i]));
      for (const d of rep.rederiveOrder) {
        for (const s of sets.get(d)!) {
          for (const p of s) if (idx.has(p)) expect(idx.get(p)!).toBeLessThan(idx.get(d)!);
        }
      }
    }
    // Cycle fixture D1 <-> D2.
    const g = new DerivedMemoryGraph();
    g.commitSource({ id: 'S', subject: 'a', attribute: 'b', value: 'x', now: 1 });
    g.addDerived({ id: 'D1', supportSets: [['S']] });
    g.addDerived({ id: 'D2', supportSets: [['D1']] });
    g.addSupport('D1', ['D2']);
    const rep = g.impactOf(['S']);
    expect(new Set(rep.cyclic)).toEqual(new Set(['D1', 'D2']));
    for (const c of rep.cyclic) expect(rep.invalidated).toContain(c);
  });

  // Invariant "family selection bounds" — source: 2610.17763 highest-scoring eligible member; family follows ancestry
  it('family selection bounds', () => {
    for (let seed = 1; seed <= 25; seed++) {
      const rnd = mulberry32(600 + seed);
      const { g, sourceIds, derivedIds, slots } = randomGraph(rnd);
      for (let k = 0; k < 3; k++) {
        const slot = slots[Math.floor(rnd() * slots.length)];
        g.commitSource({ id: 'n' + k, subject: slot.split('::')[0], attribute: 'attr', value: 'z' + k, now: 5 + k });
      }
      const pool = [...sourceIds, ...derivedIds, 'n0', 'n1', 'n2', 'unknown1'];
      const cands: RepresentativeCandidate[] = pool
        .filter(() => rnd() < 0.6)
        .map((id) => ({ id, retrievalScore: rnd(), confidence: rnd(), reliability: rnd(), writeCount: Math.floor(rnd() * 3), exposureCount: Math.floor(rnd() * 3) }));
      const budget = 1 + Math.floor(rnd() * 6);
      const gate = rnd() < 0.7;
      const sel = g.selectRepresentatives(cands, { budget, gate });
      const fams = sel.served.map((s) => s.family);
      expect(new Set(fams).size).toBe(fams.length);
      expect(sel.served.length).toBeLessThanOrEqual(budget);
      const listed = [...sel.served.map((s) => s.id), ...sel.suppressed.map((s) => s.id)];
      expect(sortIds(listed)).toEqual(sortIds(cands.map((c) => c.id)));
      const fam = (id: string) => g.familyOf(id) ?? id;
      const stale = (id: string) => {
        const st = g.status(id);
        return st !== undefined && st !== 'current';
      };
      for (const s of sel.served) {
        if (gate) expect(stale(s.id)).toBe(false);
        const c = cands.find((x) => x.id === s.id)!;
        expect(s.score).toBe(representativeScore({ ...c, stale: stale(s.id) }));
        const eligible = cands.filter((x) => fam(x.id) === s.family && (!gate || !stale(x.id)));
        for (const e of eligible) expect(representativeScore({ ...e, stale: stale(e.id) })).toBeLessThanOrEqual(s.score);
      }
    }
    // Three-node derives chain shares a family; identical values in different slots do not.
    const g = new DerivedMemoryGraph();
    g.commitSource({ id: 'P', subject: 'p', attribute: 'x', value: 'same', now: 1 });
    g.commitSource({ id: 'Q', subject: 'q', attribute: 'x', value: 'same', now: 1 });
    g.addDerived({ id: 'C1', supportSets: [['P']] });
    g.addDerived({ id: 'C2', supportSets: [['C1']] });
    expect(new Set([g.familyOf('P'), g.familyOf('C1'), g.familyOf('C2')]).size).toBe(1);
    expect(g.familyOf('P')).not.toBe(g.familyOf('Q'));
  });

  // Invariant "derived memories are never revised directly" — source: 2612.03740 QA node staleness follows premises
  it('derived memories are never revised directly', () => {
    const { rejected } = DerivedMemoryGraph.fromRelations([
      rel('a', 'd', 'derives-from', 's'),
      rel('b', 'n', 'supersedes', 'd'),
    ]);
    expect(rejected.map((r) => r.id)).toEqual(['b']);
    const g = new DerivedMemoryGraph();
    g.commitSource({ id: 's', subject: 'x', attribute: 'y', value: '1', now: 1 });
    g.addDerived({ id: 'd', supportSets: [['s']] });
    expect(() => g.commitSource({ id: 'd', subject: 'z', attribute: 'w', value: '1', now: 2 })).toThrow(Error);
    expect(() => g.addDerived({ id: 's', supportSets: [] })).toThrow(Error);
    g.commitSource({ id: 's2', subject: 'x', attribute: 'y', value: '2', now: 3 });
    expect(g.status('d')).toBe('stale');
  });

  // Invariant "metric ranges" — source: 2610.17763 RRI in [0, 1]
  it('metric ranges', () => {
    const rnd = mulberry32(700);
    for (let i = 0; i < 300; i++) {
      const n = Math.floor(rnd() * 8);
      const arr = Array.from({ length: n }, () => ({ inFamily: rnd() < 0.5, similarity: rnd() * 2 - 1 }));
      const ed = echoDensity(arr);
      expect(ed).toBeGreaterThanOrEqual(0);
      expect(ed).toBeLessThanOrEqual(1);
      expect(echoExcess(rnd() * 2 - 1, rnd() * 2 - 1)).toBeGreaterThanOrEqual(0);
      const [a, b, c] = [rnd() * 2, rnd() * 2, rnd() * 2];
      const rri = reconsolidationResistance(a, b, c);
      expect(rri).toBeGreaterThanOrEqual(0);
      expect(rri).toBeLessThanOrEqual(1);
      expect(reconsolidationResistance(0, b, c)).toBe(0);
    }
  });
});
