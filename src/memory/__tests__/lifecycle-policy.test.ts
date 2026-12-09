/**
 * Tests for memory/lifecycle-policy. Expected values come from the module
 * specification's test vectors (each test cites its vector name and source
 * paper); invariants are checked with seeded loops (no fast-check).
 */
import { describe, it, expect, expectTypeOf } from 'vitest';
import {
  admit,
  admissionScore,
  admissionRecency,
  admissionNovelty,
  isConflict,
  validateAdmissionWeights,
  DEFAULT_ADMISSION_THRESHOLD,
  EQUAL_ADMISSION_WEIGHTS,
  CONFLICT_SIMILARITY_THRESHOLD,
  SAGE_DEFAULTS,
  vmfScore,
  densityProxy,
  adaptiveNoveltyThreshold,
  routeNovelty,
  noopPrefilter,
  DEFAULT_TAU_NOOP,
  memoryWorth,
  worthPosteriorMean,
  uniformCredit,
  creditEpisode,
  classifyWorth,
  WORTH_DEFAULTS,
  NOISY_OR_DEFAULTS,
  noisyOrUpdate,
  frequencyEvictionDue,
  PERISHABILITY_FALLBACK,
  TAU_BOUNDS_SEC,
  classifyPerishability,
  perishableUtility,
  revisePerishability,
  survivesConsolidation,
  retentionScore,
  clampRetentionUtility,
  advanceRetention,
  DEFAULT_LIFECYCLE_CONFIG,
  validateLifecycleConfig,
  initialLifecycleState,
  stepLifecycle,
  evictionScore,
  selectEvictions,
  DEFAULT_EVICTION_WEIGHTS,
  DEFAULT_EVICTION_CAPACITY,
  type AdmissionFeatures,
  type AdmissionWeights,
  type LifecycleConfig,
  type LifecycleState,
  type LifecycleTransition,
  type WorthCounters,
  type RetentionState,
} from '../lifecycle-policy.js';

// Seeded PRNG (mulberry32) for deterministic property loops.
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ALL_ONES: AdmissionFeatures = { utility: 1, confidence: 1, novelty: 1, recency: 1, typePrior: 1 };

describe('constants', () => {
  it('exports the spec defaults', () => {
    expect(DEFAULT_ADMISSION_THRESHOLD).toBe(0.55);
    expect(EQUAL_ADMISSION_WEIGHTS).toEqual({ utility: 0.2, confidence: 0.2, novelty: 0.2, recency: 0.2, typePrior: 0.2 });
    expect(CONFLICT_SIMILARITY_THRESHOLD).toBe(0.85);
    expect(SAGE_DEFAULTS).toEqual({ tau0: 0.25, tauMin: 0.025, lambda: 2.0, alpha: 0.9, delta: 0.025, pcaDims: 16 });
    expect(DEFAULT_TAU_NOOP).toBe(0.572);
    expect(WORTH_DEFAULTS).toEqual({ thetaHigh: 0.6, thetaLow: 0.4, vMin: 10 });
    expect(NOISY_OR_DEFAULTS).toEqual({ eta: 1e-3, qMin: 0.05, qMax: 0.95, initialUtility: 1, inclusionThreshold: 0.1, topN: 3 });
    expect(PERISHABILITY_FALLBACK).toEqual({
      ephemeral: { pi: 0.9, tauSec: 7200 },
      procedural: { pi: 0.3, tauSec: 864000 },
      task_specific: { pi: 0.6, tauSec: 86400 },
      factual: { pi: 0.1, tauSec: 3888000 },
    });
    expect(TAU_BOUNDS_SEC).toEqual({ min: 60, max: 7776000 });
    expect(DEFAULT_LIFECYCLE_CONFIG).toEqual({ rho: 0.8, tauDown: 0.3, tauUp: 0.6, lDown: 3, lUp: 3, epsilon: 0, tRetireMs: 30 * 86400000 });
    expect(DEFAULT_EVICTION_CAPACITY).toBe(50);
    expect(DEFAULT_EVICTION_WEIGHTS).toEqual({ success: 1, specificity: 1, logAccessFrequency: 1, age: -1, lastAccessGap: -1, redundancy: -1 });
  });
});

// ─── Admission (2603.04549) ──────────────────────────────────────────────────

describe('admission (A-MAC 2603.04549)', () => {
  // vector: admission-score-equal-weights-admits — 2603.04549 'A candidate is admitted if S(m) ≥ θ'
  it('admission-score-equal-weights-admits', () => {
    const d = admit({ utility: 0.8, confidence: 0.6, novelty: 0.5, recency: 0.4, typePrior: 0.5 });
    expect(d.score).toBeCloseTo(0.56, 10);
    expect(d.action).toBe('add');
    expect(d.admitted).toBe(true);
    expect(d.threshold).toBe(0.55);
    expect(d.contributions.utility).toBeCloseTo(0.16, 10);
  });

  // vector: admission-boundary-equal-is-admitted — 2603.04549 'S(m) ≥ θ'
  it('admission-boundary-equal-is-admitted', () => {
    const d = admit(
      { utility: 0.55, confidence: 0, novelty: 0, recency: 0, typePrior: 0 },
      { weights: { utility: 1, confidence: 0, novelty: 0, recency: 0, typePrior: 0 } },
    );
    expect(d.score).toBe(0.55);
    expect(d.admitted).toBe(true);
    expect(d.action).toBe('add');
  });

  // vector: admission-reject-below-threshold — 2603.04549 Algorithm 1 (below threshold M' = M)
  it('admission-reject-below-threshold', () => {
    const d = admit({ utility: 0.5, confidence: 0.5, novelty: 0.5, recency: 0.5, typePrior: 0.5 }, { conflictScore: 0.1 });
    expect(d.score).toBeCloseTo(0.5, 10);
    expect(d.action).toBe('reject');
    expect(d.admitted).toBe(false);
  });

  // vector: admission-conflict-merge-vs-add — 2603.04549 Algorithm 1 line 6 'S(m) > S(mconflict)'
  it('admission-conflict-merge-vs-add', () => {
    expect(admit(ALL_ONES, { conflictScore: 0.9 }).action).toBe('merge');
    expect(admit(ALL_ONES, { conflictScore: 1 }).action).toBe('add');
  });

  // vector: admission-weight-validation — 2603.04549 'wi >= 0; sum wi = 1'
  it('admission-weight-validation', () => {
    expect(() => validateAdmissionWeights({ utility: -0.1, confidence: 0.3, novelty: 0.3, recency: 0.3, typePrior: 0.2 })).toThrow(RangeError);
    expect(() => validateAdmissionWeights({ utility: 0.2, confidence: 0.2, novelty: 0.2, recency: 0.2, typePrior: 0.1 })).toThrow(RangeError);
  });

  it('admissionScore rejects out-of-range or NaN features (spec behaviour)', () => {
    expect(() => admissionScore({ ...ALL_ONES, utility: 1.1 })).toThrow(RangeError);
    expect(() => admissionScore({ ...ALL_ONES, novelty: Number.NaN })).toThrow(RangeError);
  });

  // vector: admission-recency-half-life — 2603.04549 'λ = 0.01 per hour ... half-life of approximately 69 hours'
  it('admission-recency-half-life', () => {
    expect(admissionRecency(0)).toBe(1);
    expect(admissionRecency(Math.LN2 / 0.01)).toBeCloseTo(0.5, 12);
    expect(admissionRecency(24)).toBeCloseTo(0.786627861, 9);
  });

  // vector: admission-novelty-and-conflict — 2603.04549 'N(m) = 1 - max cos'; conflict 'similarity above 0.85 but differing content'
  it('admission-novelty-and-conflict', () => {
    expect(admissionNovelty([0.9, 0.3])).toBeCloseTo(0.1, 12);
    expect(isConflict(0.9, true)).toBe(true);
    expect(isConflict(0.85, true)).toBe(false);
    expect(isConflict(0.95, false)).toBe(false);
  });

  // characterizationOnly: empty store treated as fully novel
  it('admissionNovelty([]) returns 1 (characterization)', () => {
    expect(admissionNovelty([])).toBe(1);
  });

  // invariant: admission-bounded-and-monotone — 2603.04549 features map to [0,1]; auditable contributions
  it('invariant: admission-bounded-and-monotone', () => {
    const r = rng(1);
    for (let i = 0; i < 1000; i++) {
      const f: AdmissionFeatures = { utility: r(), confidence: r(), novelty: r(), recency: r(), typePrior: r() };
      const raw = [r() + 1e-6, r() + 1e-6, r() + 1e-6, r() + 1e-6, r() + 1e-6];
      const s = raw.reduce((a, b) => a + b, 0);
      const w: AdmissionWeights = { utility: raw[0] / s, confidence: raw[1] / s, novelty: raw[2] / s, recency: raw[3] / s, typePrior: raw[4] / s };
      const score = admissionScore(f, w);
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(1 + 1e-12);
      const t1 = r();
      const t2 = t1 + r() * (1 - t1);
      const d1 = admit(f, { weights: w, threshold: t1 });
      const d2 = admit(f, { weights: w, threshold: t2 });
      expect(d1.admitted).toBe(d1.score >= t1);
      expect(d2.admitted).toBe(d2.score >= t2);
      if (d2.admitted) expect(d1.admitted).toBe(true);
      const c = d1.contributions;
      expect(Math.abs(d1.score - (c.utility + c.confidence + c.novelty + c.recency + c.typePrior))).toBeLessThan(1e-12);
    }
  });
});

// ─── Novelty gate (2605.30711) ───────────────────────────────────────────────

describe('novelty gate (SAGE 2605.30711)', () => {
  // vector: sage-threshold-raw-and-ema — 2605.30711 τ* decays toward τmin; EMA tau_t
  it('sage-threshold-raw-and-ema', () => {
    expect(adaptiveNoveltyThreshold(0, null)).toBeCloseTo(0.275, 12);
    expect(adaptiveNoveltyThreshold(1, null)).toBeCloseTo(0.0588338208, 10);
    expect(adaptiveNoveltyThreshold(1, 0.275)).toBeCloseTo(0.2533833821, 10);
  });

  it('adaptiveNoveltyThreshold rejects alpha outside [0,1) (spec behaviour)', () => {
    expect(() => adaptiveNoveltyThreshold(1, 0.2, { alpha: 1 })).toThrow(RangeError);
    expect(() => adaptiveNoveltyThreshold(1, 0.2, { alpha: -0.1 })).toThrow(RangeError);
  });

  // vector: sage-route-bands — 2605.30711 'band (τt ≤ ν(c) < τt + δ)'
  it('sage-route-bands', () => {
    const got = [0.49, 0.5, 0.74, 0.75, 0.9].map((x) => routeNovelty({ storeSize: 5, novelty: x, threshold: 0.5, delta: 0.25 }));
    expect(got).toEqual(['NOOP', 'MERGE', 'MERGE', 'ADD', 'ADD']);
  });

  // vector: sage-route-empty-and-default-delta — 2605.30711 'When N = 0' ... ADD; delta = 0.025
  it('sage-route-empty-and-default-delta', () => {
    expect(routeNovelty({ storeSize: 0, novelty: null, threshold: 0.5 })).toBe('ADD');
    expect(routeNovelty({ storeSize: 3, novelty: 0.11, threshold: 0.1 })).toBe('MERGE');
  });

  // vector: sage-noop-prefilter — 2605.30711 'route(c) = NOOP if s_vMF(c|M) > tau_noop else PASS'
  it('sage-noop-prefilter', () => {
    expect(noopPrefilter(0.6)).toBe('NOOP');
    expect(noopPrefilter(0.572)).toBe('PASS');
    expect(noopPrefilter(0.5)).toBe('PASS');
    expect(noopPrefilter(0.9, Infinity)).toBe('PASS');
  });

  // vector: sage-vmf-score — 2605.30711 vMF kernel score 'log-mean-exp of cosine similarities scaled by' kappa
  it('sage-vmf-score', () => {
    expect(vmfScore([0.37], 5)).toBeCloseTo(0.37, 12);
    expect(vmfScore([1, 0], 1)).toBeCloseTo(0.620114507, 9);
    expect(vmfScore([1, 0], 10)).toBeCloseTo(0.9306898218, 9);
  });

  it('vmfScore rejects kappa <= 0 and empty input (spec behaviour)', () => {
    expect(() => vmfScore([0.5], 0)).toThrow(RangeError);
    expect(() => vmfScore([], 1)).toThrow(RangeError);
  });

  // vector: sage-density-proxy — 2605.30711 'V_t = exp(sum_j log(max - min)); rho_t = N_t / V_t'
  it('sage-density-proxy', () => {
    expect(densityProxy([[0, 0], [2, 1], [1, 0.5]])).toBeCloseTo(1.5, 12);
  });

  // characterizationOnly: degenerate density cases
  it('densityProxy degenerate cases (characterization)', () => {
    expect(densityProxy([])).toBe(0);
    expect(densityProxy([[0, 1], [0, 2]])).toBe(Infinity);
  });

  // invariant: novelty-gate-partition-and-tau-decay — 2605.30711
  it('invariant: novelty-gate-partition-and-tau-decay', () => {
    expectTypeOf(routeNovelty).returns.toEqualTypeOf<'ADD' | 'MERGE' | 'NOOP'>();
    const allowed = new Set(['ADD', 'MERGE', 'NOOP']);
    const threshold = 0.3;
    const delta = 0.1;
    for (let i = 0; i <= 1000; i++) {
      const nu = i / 1000;
      const route = routeNovelty({ storeSize: 4, novelty: nu, threshold, delta });
      expect(allowed.has(route)).toBe(true);
      const expected = nu < threshold ? 'NOOP' : nu < threshold + delta ? 'MERGE' : 'ADD';
      expect(route).toBe(expected);
    }
    expect(routeNovelty({ storeSize: 0, novelty: 0, threshold: 0.9 })).toBe('ADD');

    let prev = Infinity;
    for (let i = 0; i <= 500; i++) {
      const rho = i / 10;
      const tau = adaptiveNoveltyThreshold(rho, null);
      expect(tau).toBeLessThanOrEqual(prev);
      expect(tau).toBeGreaterThanOrEqual(0.025);
      prev = tau;
    }
    expect(adaptiveNoveltyThreshold(0, null)).toBeCloseTo(SAGE_DEFAULTS.tauMin + SAGE_DEFAULTS.tau0, 12);

    const r = rng(2);
    for (let i = 0; i < 1000; i++) {
      const n = 1 + Math.floor(r() * 8);
      const cos = Array.from({ length: n }, () => r() * 2 - 1);
      const kappa = 1e-3 + r() * (100 - 1e-3);
      const s = vmfScore(cos, kappa);
      expect(s).toBeGreaterThanOrEqual(Math.min(...cos));
      expect(s).toBeLessThanOrEqual(Math.max(...cos));
      expect(s).toBeGreaterThanOrEqual(-1);
      expect(s).toBeLessThanOrEqual(1);
    }
  });
});

// ─── Outcome-credited value (2604.12007, 2611.20605) ─────────────────────────

describe('memory worth (2604.12007)', () => {
  // vector: worth-prior-and-ratio — 2604.12007 '(uninformative prior)'; posterior mean
  it('worth-prior-and-ratio', () => {
    expect(memoryWorth({ hitsPos: 0, hitsNeg: 0 })).toBe(0.5);
    expect(memoryWorth({ hitsPos: 80, hitsNeg: 20 })).toBeCloseTo(0.8, 12);
    expect(worthPosteriorMean({ hitsPos: 8, hitsNeg: 2 })).toBeCloseTo(0.75, 12);
  });

  // vector: worth-classify — 2604.12007 'Low-value: rm < θL and Vm ≥ Vmin'; 'Mixed-outcome: θL ≤ rm ≤ θH'
  it('worth-classify', () => {
    const c = (p: number, n: number) => classifyWorth({ hitsPos: p, hitsNeg: n });
    const hi = c(80, 20);
    expect(hi.valueClass).toBe('high-value');
    expect(hi.reviewRequired).toBe(true);
    expect(c(4, 1).valueClass).toBe('uncertain');
    const lo = c(3, 7);
    expect(lo.valueClass).toBe('low-value');
    expect(lo.reviewRequired).toBe(true);
    expect(c(5, 5).valueClass).toBe('mixed');
    expect(c(6, 4).valueClass).toBe('mixed');
    expect(c(4, 6).valueClass).toBe('mixed');
    expect(classifyWorth({ hitsPos: 8, hitsNeg: 2 }, { vMin: 11 }).valueClass).toBe('uncertain');
  });

  // vector: worth-credit-episode-k4 — 2604.12007 'Uniform: wt(m) = 1/k for all m ∈ Mt.'
  it('worth-credit-episode-k4', () => {
    let m = creditEpisode(new Map(), uniformCredit(['a', 'b', 'c', 'd']), true);
    m = creditEpisode(m, uniformCredit(['a', 'b', 'c', 'd']), false);
    expect(m.get('a')).toEqual({ hitsPos: 0.25, hitsNeg: 0.25 });
    expect(memoryWorth(m.get('a')!)).toBe(0.5);

    const input = new Map(m);
    input.set('z', { hitsPos: 1, hitsNeg: 2 });
    const snapshot = JSON.stringify([...input]);
    const out = creditEpisode(input, uniformCredit(['a']), true);
    expect(out.get('a')).toEqual({ hitsPos: 1.25, hitsNeg: 0.25 });
    expect(out.get('b')).toEqual({ hitsPos: 0.25, hitsNeg: 0.25 });
    expect(out.get('z')).toEqual({ hitsPos: 1, hitsNeg: 2 });
    expect(JSON.stringify([...input])).toBe(snapshot);
    expect(out).not.toBe(input);
  });

  // vector: worth-credit-validation — 2604.12007 weights 'sum to 1 over Mt'
  it('worth-credit-validation', () => {
    expect(() => creditEpisode(new Map(), [{ id: 'a', weight: 0.5 }, { id: 'b', weight: 0.25 }], true)).toThrow(RangeError);
  });

  it('creditEpisode rejects negative weights; uniformCredit([]) is [] (spec behaviour)', () => {
    expect(() => creditEpisode(new Map(), [{ id: 'a', weight: 1.5 }, { id: 'b', weight: -0.5 }], true)).toThrow(RangeError);
    expect(uniformCredit([])).toEqual([]);
  });

  // invariant: memory-worth-bounds-and-monotone-counters — 2604.12007 'bounded in [0, 1]'
  it('invariant: memory-worth-bounds-and-monotone-counters', () => {
    const r = rng(3);
    const ids = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];
    let m = new Map<string, WorthCounters>();
    const total = (mm: Map<string, WorthCounters>) => [...mm.values()].reduce((s, c) => s + c.hitsPos + c.hitsNeg, 0);
    for (let step = 0; step < 500; step++) {
      const subset = ids.filter(() => r() < 0.5);
      if (subset.length === 0) subset.push(ids[Math.floor(r() * ids.length)]);
      const success = r() < 0.5;
      const next = creditEpisode(m, uniformCredit(subset), success);
      for (const id of ids) {
        const before = m.get(id) ?? { hitsPos: 0, hitsNeg: 0 };
        const after = next.get(id) ?? { hitsPos: 0, hitsNeg: 0 };
        expect(after.hitsPos).toBeGreaterThanOrEqual(before.hitsPos);
        expect(after.hitsNeg).toBeGreaterThanOrEqual(before.hitsNeg);
        if (!subset.includes(id) && m.has(id)) expect(after).toEqual(before);
        const mw = memoryWorth(after);
        expect(mw).toBeGreaterThanOrEqual(0);
        expect(mw).toBeLessThanOrEqual(1);
      }
      expect(total(next) - total(m)).toBeCloseTo(1, 9);
      m = next;
    }
    expect(memoryWorth({ hitsPos: 0, hitsNeg: 0 })).toBe(0.5);
    expect(classifyWorth({ hitsPos: 80, hitsNeg: 20 }).valueClass).toBe('high-value');
    expect(classifyWorth({ hitsPos: 4, hitsNeg: 1 }).valueClass).toBe('uncertain');
  });
});

describe('noisy-OR utility (AdMem 2611.20605)', () => {
  // vector: noisyor-single-failure — 2611.20605 'the decrement is η σi /(1 − qi)'
  it('noisyor-single-failure', () => {
    const out = noisyOrUpdate([{ id: 'a', utility: 1, similarity: 0.8 }], 0);
    expect(out).toHaveLength(1);
    expect(out[0].id).toBe('a');
    expect(out[0].utility).toBeCloseTo(0.996, 12);
  });

  // vector: noisyor-single-success-and-clip — 2611.20605 r=1 rule, q clipped to [0.05, 0.95]
  it('noisyor-single-success-and-clip', () => {
    expect(noisyOrUpdate([{ id: 'a', utility: 0.5, similarity: 0.8 }], 1)[0].utility).toBeCloseTo(0.502, 12);
    expect(noisyOrUpdate([{ id: 'a', utility: 1, similarity: 0.8 }], 1)[0].utility).toBe(1);
  });

  // vector: noisyor-two-entries — 2611.20605 'Gradient-form utility update (the implemented one)'
  it('noisyor-two-entries', () => {
    const entries = [
      { id: 'A', utility: 0.5, similarity: 0.9 },
      { id: 'B', utility: 0.5, similarity: 0.3 },
    ];
    const r0 = noisyOrUpdate(entries, 0);
    expect(r0.map((e) => e.id)).toEqual(['A', 'B']);
    expect(r0[0].utility).toBeCloseTo(0.4983636364, 10);
    expect(r0[1].utility).toBeCloseTo(0.4996470588, 10);
    const r1 = noisyOrUpdate(entries, 1);
    expect(r1[0].utility).toBeCloseTo(0.5014366197, 10);
    expect(r1[1].utility).toBeCloseTo(0.5003098592, 10);
  });

  // vector: noisyor-q-floor-and-zero-floor — 2611.20605 q clip [0.05, 0.95]; 'vm is bounded below at 0'
  it('noisyor-q-floor-and-zero-floor', () => {
    expect(noisyOrUpdate([{ id: 'a', utility: 0.02, similarity: 1 }], 0)[0].utility).toBeCloseTo(0.0189473684, 10);
    expect(noisyOrUpdate([{ id: 'a', utility: 0.001, similarity: 1 }], 0)[0].utility).toBe(0);
  });

  it('noisyOrUpdate([]) is [] (spec behaviour)', () => {
    expect(noisyOrUpdate([], 1)).toEqual([]);
  });

  // vector: frequency-eviction-residence — 2611.20605 'eligible for eviction only after 500 retrieval rounds of residence'
  it('frequency-eviction-residence', () => {
    expect(frequencyEvictionDue(499, 0)).toBe(false);
    expect(frequencyEvictionDue(500, 4)).toBe(true);
    expect(frequencyEvictionDue(500, 5)).toBe(false);
  });

  // invariant: noisy-or-bounded-local-directional — 2611.20605 'Entries not retrieved at step t are untouched'
  it('invariant: noisy-or-bounded-local-directional', () => {
    const r = rng(4);
    for (let i = 0; i < 1000; i++) {
      const n = 1 + Math.floor(r() * 5);
      const entries = Array.from({ length: n }, (_, j) => ({ id: 'm' + j, utility: r(), similarity: r() }));
      for (const reward of [0, 1] as const) {
        const out = noisyOrUpdate(entries, reward);
        expect(out.map((e) => e.id)).toEqual(entries.map((e) => e.id));
        out.forEach((e, j) => {
          expect(e.utility).toBeGreaterThanOrEqual(0);
          expect(e.utility).toBeLessThanOrEqual(1);
          if (reward === 0) expect(e.utility).toBeLessThanOrEqual(entries[j].utility);
          else expect(e.utility).toBeGreaterThanOrEqual(entries[j].utility);
        });
      }
      // equal-utility pair under reward 0: larger sigma drops at least as much
      const u = 0.2 + r() * 0.8;
      const s1 = r();
      const s2 = r();
      const out = noisyOrUpdate([{ id: 'x', utility: u, similarity: s1 }, { id: 'y', utility: u, similarity: s2 }], 0);
      const dropX = u - out[0].utility;
      const dropY = u - out[1].utility;
      if (s1 >= s2) expect(dropX).toBeGreaterThanOrEqual(dropY - 1e-15);
      else expect(dropY).toBeGreaterThanOrEqual(dropX - 1e-15);
    }
  });
});

// ─── Perishability (2608.04746, 2604.00131) ──────────────────────────────────

describe('perishability (ScrubJay 2608.04746)', () => {
  // vector: perishability-fallback-classifier — 2608.04746 keyword fallback table
  it('perishability-fallback-classifier', () => {
    expect(classifyPerishability('Meeting is today at 3pm')).toEqual({ label: 'ephemeral', pi: 0.9, tauSec: 7200 });
    expect(classifyPerishability('Open a ticket for the login bug')).toEqual({ label: 'task_specific', pi: 0.6, tauSec: 86400 });
    expect(classifyPerishability('The capital of France is Paris')).toEqual({ label: 'factual', pi: 0.1, tauSec: 3888000 });
  });

  // characterizationOnly: procedural precedence and whole-word matching
  it('classifier precedence and whole-word matching (characterization)', () => {
    expect(classifyPerishability('How to file a TICKET').label).toBe('procedural');
    expect(classifyPerishability('The tasker library is fast').label).toBe('factual');
    expect(classifyPerishability('do it RIGHT   NOW').label).toBe('ephemeral');
  });

  // vector: perishable-utility-type-conditioned — 2608.04746 'U = V_i * exp(-pi_i * (t_q - t_i) / tau_i)'
  it('perishable-utility-type-conditioned', () => {
    expect(perishableUtility(1, 0.9, 7200, 7200)).toBeCloseTo(0.4065696597, 10);
    expect(perishableUtility(1, 0.05, 3600, 3600)).toBeCloseTo(0.9512294245, 10);
    expect(perishableUtility(1, 0.1, 3888000, 3888000)).toBeCloseTo(0.904837418, 9);
    // spec gives ≈ 1.2752563033; exact 2*exp(-0.45) = 1.27525630324..., so compare at 9 digits
    expect(perishableUtility(2, 0.9, 7200, 3600)).toBeCloseTo(1.2752563033, 9);
  });

  it('perishableUtility input validation (spec behaviour)', () => {
    expect(() => perishableUtility(-1, 0.5, 10, 1)).toThrow(RangeError);
    expect(() => perishableUtility(1, 0.5, 0, 1)).toThrow(RangeError);
    expect(() => perishableUtility(1, 1.5, 10, 1)).toThrow(RangeError);
  });

  // vector: rci-revision — 2608.04746 'relative affinity αin = (ρin − θRCI)/(1 − θRCI)'; 'The inner max(0.1, ·)'
  it('rci-revision', () => {
    const a = revisePerishability({ baseValue: 1, pi: 0.5, tauSec: 86400 }, 0.8, { dV: 0.5, dPi: -0.2, dTau: 0.2 });
    expect(a.baseValue).toBeCloseTo(1.05, 10);
    expect(a.pi).toBeCloseTo(0.485, 10);
    expect(a.tauSec).toBeCloseTo(87696, 6);
    expect(revisePerishability({ baseValue: 1, pi: 0.5, tauSec: 86400 }, 0.6, { dV: 0.5, dPi: -0.2, dTau: 0.2 })).toEqual({ baseValue: 1, pi: 0.5, tauSec: 86400 });
    expect(revisePerishability({ baseValue: 1, pi: 0.5, tauSec: 600 }, 1, { dV: 0, dPi: 0, dTau: -100 }).tauSec).toBe(60);
  });

  // vector: consolidation-keeps-hubs — 2608.04746 'U > ϵ ... or Φ(mi, G) > ϵG'
  it('consolidation-keeps-hubs', () => {
    expect(survivesConsolidation(0.04, 0.06)).toBe(true);
    expect(survivesConsolidation(0.04, 0.05)).toBe(false);
    expect(survivesConsolidation(0.06, 0)).toBe(true);
  });

  // invariant: perishability-decay-and-rci-bounds — 2608.04746 clip endpoints absorbing; low π retains utility
  it('invariant: perishability-decay-and-rci-bounds', () => {
    const r = rng(5);
    for (let i = 0; i < 1000; i++) {
      const rec = { baseValue: r() * 3, pi: r(), tauSec: 60 + r() * (7776000 - 60) };
      const affinity = r();
      const deltas = { dV: r() * 10 - 5, dPi: r() * 10 - 5, dTau: r() * 10 - 5 };
      const out = revisePerishability(rec, affinity, deltas);
      expect(out.pi).toBeGreaterThanOrEqual(0);
      expect(out.pi).toBeLessThanOrEqual(1);
      expect(out.tauSec).toBeGreaterThanOrEqual(60);
      expect(out.tauSec).toBeLessThanOrEqual(7776000);
      expect(out.baseValue).toBeGreaterThanOrEqual(0);
      if (affinity <= 0.6) expect(out).toEqual(rec);
    }
    // repeated same-sign dTau saturates at the clip endpoint
    let up = { baseValue: 1, pi: 0.5, tauSec: 86400 };
    let down = { baseValue: 1, pi: 0.5, tauSec: 86400 };
    for (let i = 0; i < 200; i++) {
      up = revisePerishability(up, 1, { dV: 0, dPi: 0, dTau: 5 });
      down = revisePerishability(down, 1, { dV: 0, dPi: 0, dTau: -5 });
    }
    expect(up.tauSec).toBe(7776000);
    expect(down.tauSec).toBe(60);
    // monotone in elapsed and pi, equal to V at elapsed 0
    const pis = [0, 0.05, 0.1, 0.3, 0.6, 0.9, 1];
    const elapsed = [0, 10, 100, 1000, 7200, 86400, 1e6];
    for (const pi of pis) {
      expect(perishableUtility(2, pi, 7200, 0)).toBe(2);
      for (let k = 1; k < elapsed.length; k++) {
        expect(perishableUtility(2, pi, 7200, elapsed[k])).toBeLessThanOrEqual(perishableUtility(2, pi, 7200, elapsed[k - 1]));
      }
    }
    for (const t of elapsed) {
      for (let k = 1; k < pis.length; k++) {
        expect(perishableUtility(1, pis[k], 7200, t)).toBeLessThanOrEqual(perishableUtility(1, pis[k - 1], 7200, t));
      }
    }
    expect(perishableUtility(1, 0.05, 7200, 86400)).toBeGreaterThan(perishableUtility(1, 0.9, 7200, 86400));
  });
});

describe('retention (OBLIVION 2604.00131)', () => {
  // vector: retention-score-and-reinforcement — 2604.00131 'R_t(c) = exp(-n_t(c) / S_t(c))'; utility bounds 0.05/0.95
  it('retention-score-and-reinforcement', () => {
    expect(retentionScore({ turnsSinceAccess: 10, utility: 0.5, frequency: 0.5 }, { temperature: 10, epsilon: 1e-9 })).toBeCloseTo(0.3678794, 6);
    expect(retentionScore({ turnsSinceAccess: 0, utility: 0.5, frequency: 0.5 }, { temperature: 10, epsilon: 1e-9 })).toBe(1);
    expect(advanceRetention({ turnsSinceAccess: 4, utility: 0.5, frequency: 0.2 }, true, 1.0)).toEqual({ turnsSinceAccess: 0, utility: 0.95, frequency: 0.2 });
    expect(advanceRetention({ turnsSinceAccess: 4, utility: 0.5, frequency: 0.2 }, false, 0.9)).toEqual({ turnsSinceAccess: 5, utility: 0.5, frequency: 0.2 });
  });

  it('retentionScore requires positive temperature and epsilon (spec behaviour)', () => {
    const s = { turnsSinceAccess: 1, utility: 0.5, frequency: 0.5 };
    expect(() => retentionScore(s, { temperature: 0, epsilon: 1e-9 })).toThrow(RangeError);
    expect(() => retentionScore(s, { temperature: 10, epsilon: 0 })).toThrow(RangeError);
  });

  // invariant: retention-decay-reinforce-only-used — 2604.00131 reinforcement tied strictly to usage
  it('invariant: retention-decay-reinforce-only-used', () => {
    const opts = { temperature: 10, epsilon: 1e-9 };
    const base: RetentionState = { turnsSinceAccess: 5, utility: 0.5, frequency: 0.3 };
    let prev = Infinity;
    for (let n = 0; n <= 50; n++) {
      const v = retentionScore({ ...base, turnsSinceAccess: n }, opts);
      expect(v).toBeGreaterThan(0);
      expect(v).toBeLessThanOrEqual(1);
      expect(v).toBeLessThan(prev);
      prev = v;
    }
    const grid = [0.05, 0.2, 0.5, 0.8, 0.95];
    for (let k = 1; k < grid.length; k++) {
      expect(retentionScore({ ...base, utility: grid[k] }, opts)).toBeGreaterThan(retentionScore({ ...base, utility: grid[k - 1] }, opts));
      expect(retentionScore({ ...base, frequency: grid[k] }, opts)).toBeGreaterThan(retentionScore({ ...base, frequency: grid[k - 1] }, opts));
    }
    const temps = [0.5, 1, 5, 10, 50];
    for (let k = 1; k < temps.length; k++) {
      expect(retentionScore(base, { ...opts, temperature: temps[k] })).toBeGreaterThan(retentionScore(base, { ...opts, temperature: temps[k - 1] }));
    }
    const r = rng(6);
    const batch: RetentionState[] = Array.from({ length: 200 }, () => ({ turnsSinceAccess: Math.floor(r() * 20), utility: 0.05 + r() * 0.9, frequency: r() }));
    const mask = batch.map(() => r() < 0.5);
    batch.forEach((s, i) => {
      const obs = r() * 2 - 0.5;
      const next = advanceRetention(s, mask[i], obs);
      expect(next.frequency).toBe(s.frequency);
      if (mask[i]) {
        expect(next.turnsSinceAccess).toBe(0);
        expect(next.utility).toBe(clampRetentionUtility(obs));
      } else {
        expect(next.turnsSinceAccess).toBe(s.turnsSinceAccess + 1);
        expect(next.utility).toBe(s.utility);
      }
    });
    for (const u of [-1, 0, 0.05, 0.5, 0.95, 1, 2, Number.NaN, -Infinity, Infinity]) {
      const c = clampRetentionUtility(u);
      expect(c).toBeGreaterThanOrEqual(0.05);
      expect(c).toBeLessThanOrEqual(0.95);
    }
    expect(clampRetentionUtility(Number.NaN)).toBe(0.05);
  });
});

// ─── Lifecycle state machine (2608.18177) ────────────────────────────────────

describe('lifecycle state machine (HRMC 2608.18177)', () => {
  const cfg: LifecycleConfig = { rho: 0, tauDown: 0.3, tauUp: 0.7, lDown: 3, lUp: 2, epsilon: 0.05, tRetireMs: 100 };
  const dormantAt0 = (): LifecycleState => ({ memoryId: 'm', status: 'dormant', smoothed: 0, lowCount: 0, highCount: 0, dormantSinceMs: 0 });

  // vector: lifecycle-persistence-to-dormant — 2608.18177 'Dormancy requires L↓ consecutive low scores'
  it('lifecycle-persistence-to-dormant', () => {
    let s = initialLifecycleState('m');
    const rel = [0.1, 0.1, 0.5, 0.1, 0.1, 0.1];
    const expectedLow = [1, 2, 0, 1, 2];
    for (let i = 0; i < 5; i++) {
      const out = stepLifecycle(s, { relevance: rel[i], nowMs: i + 1 }, cfg);
      expect(out.state.status).toBe('active');
      expect(out.state.lowCount).toBe(expectedLow[i]);
      expect(out.transition).toBeNull();
      s = out.state;
    }
    const last = stepLifecycle(s, { relevance: 0.1, nowMs: 6 }, cfg);
    expect(last.state.status).toBe('dormant');
    expect(last.state.dormantSinceMs).toBe(6);
    expect(last.transition).toMatchObject({ from: 'active', to: 'dormant', reason: 'sustained-low', atMs: 6 });
  });

  // vector: lifecycle-policy-block — 2608.18177 Algorithm 1 'OR PolicyBlock(m_i,R_t)'
  it('lifecycle-policy-block', () => {
    const out = stepLifecycle(initialLifecycleState('m'), { relevance: 0.9, nowMs: 1, policyBlock: true }, cfg);
    expect(out.state.status).toBe('dormant');
    expect(out.transition?.reason).toBe('policy-block');
  });

  // vector: lifecycle-reactivation-needs-shadow-gain — 2608.18177 'Similarity may nominate a memory for return, but counterfactual'
  it('lifecycle-reactivation-needs-shadow-gain', () => {
    const a1 = stepLifecycle(dormantAt0(), { relevance: 0.9, nowMs: 1, shadowGain: 0.1 }, cfg);
    expect(a1.state.status).toBe('dormant');
    expect(a1.state.highCount).toBe(1);
    const a2 = stepLifecycle(a1.state, { relevance: 0.9, nowMs: 2, shadowGain: 0.1 }, cfg);
    expect(a2.state.status).toBe('active');
    expect(a2.transition?.reason).toBe('reactivated');
    expect(a2.state.dormantSinceMs).toBeNull();

    const b1 = stepLifecycle(dormantAt0(), { relevance: 0.9, nowMs: 1, shadowGain: 0.05 }, cfg);
    const b2 = stepLifecycle(b1.state, { relevance: 0.9, nowMs: 2, shadowGain: 0.05 }, cfg);
    expect(b2.state.status).toBe('dormant');
    expect(b2.state.highCount).toBe(2);
    expect(b2.transition).toBeNull();
  });

  // vector: lifecycle-retirement-gated — 2608.18177 'After Tretire, retirement still requires policy or owner approval'
  it('lifecycle-retirement-gated', () => {
    const r1 = stepLifecycle(dormantAt0(), { relevance: 0.1, nowMs: 101, approveRetirement: true }, cfg);
    expect(r1.state.status).toBe('retired');
    expect(r1.transition?.reason).toBe('retired');
    expect(stepLifecycle(dormantAt0(), { relevance: 0.1, nowMs: 101, approveRetirement: false }, cfg).state.status).toBe('dormant');
    expect(stepLifecycle(dormantAt0(), { relevance: 0.1, nowMs: 100, approveRetirement: true }, cfg).state.status).toBe('dormant');
    const after = stepLifecycle(r1.state, { relevance: 1, nowMs: 200, shadowGain: 1 }, cfg);
    expect(after.state.status).toBe('retired');
    expect(after.transition).toBeNull();
    expect(after.state).toEqual(r1.state);
  });

  // vector: lifecycle-ema — 2608.18177 eq. (2) R̄t = ρR̄t−1 + (1 − ρ)Rt
  it('lifecycle-ema', () => {
    const c2 = { ...cfg, rho: 0.5 };
    const s0: LifecycleState = { memoryId: 'm', status: 'active', smoothed: 1, lowCount: 0, highCount: 0, dormantSinceMs: null };
    const s1 = stepLifecycle(s0, { relevance: 0, nowMs: 1 }, c2);
    expect(s1.state.smoothed).toBe(0.5);
    expect(s1.state.lowCount).toBe(0);
    const s2 = stepLifecycle(s1.state, { relevance: 0, nowMs: 2 }, c2);
    expect(s2.state.smoothed).toBe(0.25);
    expect(s2.state.lowCount).toBe(1);
  });

  // vector: lifecycle-config-validation — 2608.18177 'with τ↓ < τ↑.'
  it('lifecycle-config-validation', () => {
    expect(() => validateLifecycleConfig({ ...cfg, tauDown: 0.7, tauUp: 0.7 })).toThrow(RangeError);
    expect(() => validateLifecycleConfig({ ...cfg, rho: 1 })).toThrow(RangeError);
  });

  it('stepLifecycle does not mutate inputs (spec behaviour)', () => {
    const s = initialLifecycleState('m');
    const snap = JSON.stringify(s);
    stepLifecycle(s, { relevance: 0, nowMs: 1, policyBlock: true }, cfg);
    expect(JSON.stringify(s)).toBe(snap);
  });

  // invariant: lifecycle-hysteresis-no-flap-no-autonomous-restore — 2608.18177
  it('invariant: lifecycle-hysteresis-no-flap-no-autonomous-restore', () => {
    const r = rng(7);
    for (let run = 0; run < 200; run++) {
      let s = initialLifecycleState('m');
      const ledger: LifecycleTransition[] = [];
      let lowStreak = 0;
      let highStreak = 0;
      for (let t = 1; t <= 60; t++) {
        const input = {
          relevance: r(),
          nowMs: t * 10,
          policyBlock: r() < 0.05,
          shadowGain: r() < 0.5 ? r() * 0.1 : undefined,
          approveRetirement: r() < 0.3,
        };
        const before = s;
        const out = stepLifecycle(s, input, cfg);
        lowStreak = before.status === 'active' && input.relevance < cfg.tauDown ? lowStreak + 1 : 0;
        highStreak = before.status === 'dormant' && input.relevance > cfg.tauUp ? highStreak + 1 : 0;
        if (out.state.status !== before.status) {
          expect(out.transition).not.toBeNull();
          expect(out.transition!.from).toBe(before.status);
          expect(out.transition!.to).toBe(out.state.status);
          expect(out.transition!.from).not.toBe('retired');
          const tr = out.transition!;
          if (tr.to === 'dormant') expect(input.policyBlock || lowStreak >= cfg.lDown).toBe(true);
          if (tr.reason === 'reactivated') {
            expect(highStreak).toBeGreaterThanOrEqual(cfg.lUp);
            expect((input.shadowGain ?? -Infinity) > cfg.epsilon).toBe(true);
          }
          if (tr.to === 'retired') {
            expect(input.approveRetirement).toBe(true);
            expect(input.nowMs - (before.dormantSinceMs as number)).toBeGreaterThan(cfg.tRetireMs);
          }
          ledger.push(tr);
          lowStreak = 0;
          highStreak = 0;
        } else {
          expect(out.transition).toBeNull();
        }
        s = out.state;
      }
      let status: string = 'active';
      for (const tr of ledger) {
        expect(tr.from).toBe(status);
        status = tr.to;
      }
      expect(status).toBe(s.status);
    }
    // confined to (tauDown, tauUp), starting active, no policy block: zero transitions
    for (let run = 0; run < 100; run++) {
      let s = initialLifecycleState('m', 0.5);
      for (let t = 1; t <= 50; t++) {
        const rel = cfg.tauDown + 1e-6 + r() * (cfg.tauUp - cfg.tauDown - 2e-6);
        const out = stepLifecycle(s, { relevance: rel, nowMs: t, shadowGain: 1, approveRetirement: true }, cfg);
        expect(out.transition).toBeNull();
        expect(out.state.status).toBe('active');
        s = out.state;
      }
    }
  });
});

// ─── Eviction (2606.29178, 2604.00131) ───────────────────────────────────────

describe('eviction (TraceRetain 2606.29178, OBLIVION rule protection 2604.00131)', () => {
  const w = { success: 1, age: -1 };
  const A = { id: 'A', features: { success: 1, age: 0.25 } };
  const B = { id: 'B', features: { success: 0, age: 0.75 } };
  const C = { id: 'C', features: { success: 1, age: 0.75 } };

  // vector: eviction-lowest-scores — 2606.29178 'if |Mt| > K, the retention policy must evict.'
  it('eviction-lowest-scores', () => {
    const items = [A, B, C];
    expect(selectEvictions(items, 2, w)).toEqual(['B']);
    expect(selectEvictions(items, 1, w)).toEqual(['B', 'C']);
    expect(selectEvictions(items, 3, w)).toEqual([]);
  });

  // vector: eviction-protected-rule — 2604.00131 'memory_type="rule" memories are protected'
  it('eviction-protected-rule', () => {
    expect(selectEvictions([{ ...A }, { id: 'B', features: { success: 0, age: 0.75 }, protected: true }, { ...C }], 2, w)).toEqual(['C']);
    expect(selectEvictions([{ id: 'B', features: {}, protected: true }, { id: 'D', features: {}, protected: true }], 1, w)).toEqual([]);
  });

  it('evictionScore and capacity validation (spec behaviour)', () => {
    expect(evictionScore({ success: 1, age: 0.25 }, w)).toBe(0.75);
    expect(evictionScore({}, DEFAULT_EVICTION_WEIGHTS)).toBe(0);
    expect(() => selectEvictions([A], -1, w)).toThrow(RangeError);
    expect(() => selectEvictions([A], 1.5, w)).toThrow(RangeError);
  });

  // invariant: eviction-capacity-and-lowest — 2606.29178 capacity K; 2604.00131 rule protection
  it('invariant: eviction-capacity-and-lowest', () => {
    const r = rng(8);
    for (let run = 0; run < 300; run++) {
      const n = Math.floor(r() * 121);
      const K = Math.floor(r() * 61);
      const items = Array.from({ length: n }, (_, i) => ({
        id: 'i' + i,
        features: { success: r(), specificity: r(), logAccessFrequency: r(), age: r(), lastAccessGap: r(), redundancy: r() },
        protected: r() < 0.2,
      }));
      const evicted = selectEvictions(items, K);
      const ev = new Set(evicted);
      expect(ev.size).toBe(evicted.length);
      const protectedCount = items.filter((it) => it.protected).length;
      expect(n - evicted.length).toBe(Math.min(n, Math.max(K, protectedCount)));
      for (const it of items) if (it.protected) expect(ev.has(it.id)).toBe(false);
      const score = (it: (typeof items)[number]) => evictionScore(it.features, DEFAULT_EVICTION_WEIGHTS);
      const evScores = items.filter((it) => ev.has(it.id)).map(score);
      const keptScores = items.filter((it) => !ev.has(it.id) && !it.protected).map(score);
      if (evScores.length && keptScores.length) expect(Math.max(...evScores)).toBeLessThanOrEqual(Math.min(...keptScores));
      for (let i = 1; i < evicted.length; i++) {
        const prev = items.find((it) => it.id === evicted[i - 1])!;
        const cur = items.find((it) => it.id === evicted[i])!;
        expect(score(prev)).toBeLessThanOrEqual(score(cur));
      }
    }
  });
});
