/**
 * Tests for the dream pass (src/memory/dream-pass.ts).
 *
 * Expected values come from the dream-pass specification's test vectors and
 * invariants, never from the implementation's output. Each vector test cites
 * its vector name and source.
 */

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { tokenize } from '../scorer.js';
import type { MemoryEntry } from '../../types/memory.js';
import {
  DEFAULT_DREAM_CONFIG,
  tokenList,
  shouldDream,
  selectRegion,
  predictionResidue,
  ruleStrength,
  ruleLevel,
  reinforceRule,
  propagateConfidence,
  mergeCoverage,
  certificateDecision,
  parseJudgeVerdict,
  proposeRecombinations,
  checkProbes,
  runDreamPass,
  undoDreamPass,
  type DreamRecord,
  type DreamProbe,
  type DreamOutcome,
  type DreamPassResult,
  type DreamConfig,
} from '../dream-pass.js';

// ─── Fixtures ────────────────────────────────────────────────────────────────

const mk = (id: string, content: string, ts: number, gamma: number): MemoryEntry => ({
  id, content, ts, alpha: 0.4, beta: 0.4, gamma, score: 0,
});

function e2eBank(): DreamRecord[] {
  return [
    { entry: mk('o1', 'staging deploy uses blue green rollout', 50, 0), outcome: 'success', domain: 'ops' },
    { entry: mk('f1', 'deploy failed: migration lock timeout on staging', 110, 0.2), outcome: 'failure', domain: 'ops', context: 'repo-a' },
    { entry: mk('f2', 'deploy failed: migration lock timeout on prod', 120, 0.5), outcome: 'failure', domain: 'ops', context: 'repo-b' },
    { entry: mk('f3', 'deploy failed: migration lock timeout on staging database', 130, 0.1), outcome: 'failure', domain: 'ops', context: 'repo-c' },
    { entry: mk('r1', 'staging deploy blue green rollout', 140, 0), outcome: 'success', domain: 'ops' },
    { entry: mk('s1', 'cache warmup needs redis flag enabled', 150, 0), outcome: 'success', domain: 'caching' },
  ];
}
const P1: DreamProbe = { id: 'P1', question: 'what caused the deploy failure on prod', answer: 'migration lock timeout' };
const P2: DreamProbe = { id: 'P2', question: 'how does staging deploy roll out', answer: 'blue green rollout' };
const P3: DreamProbe = { id: 'P3', question: 'what is the admin password', answer: 'unknown', unanswerable: true };
const e2eInput = { passId: 'p1', now: 1000, lastPassTs: 100, sessionsSinceLast: 10, recentOutcomes: [] as DreamOutcome[], probes: [P1, P2, P3] };

function deepFreeze<T>(o: T): T {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o as Record<string, unknown>)) deepFreeze(v);
  }
  return o;
}

// Seeded PRNG (mulberry32) so property tests are deterministic.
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
const VOCAB = ['deploy', 'failed', 'migration', 'lock', 'timeout', 'staging', 'prod', 'cache', 'redis', 'flag', 'rollout', 'blue', 'green', 'database', 'queue', 'retry'];
const DOMAINS = ['ops', 'caching', 'data'];

interface RandomCase { bank: DreamRecord[]; probes: DreamProbe[]; lastPassTs: number; config: Partial<DreamConfig> }
function randomCase(seed: number): RandomCase {
  const r = rng(seed);
  const pick = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
  const n = 4 + Math.floor(r() * 9);
  const bank: DreamRecord[] = [];
  const base = pick([['deploy', 'failed', 'migration', 'lock'], ['cache', 'redis', 'flag'], ['queue', 'retry', 'timeout']]);
  for (let i = 0; i < n; i++) {
    const len = 3 + Math.floor(r() * 4);
    const words: string[] = [];
    const nearDup = r() < 0.5;
    for (let k = 0; k < len; k++) words.push(nearDup && k < base.length ? base[k] : pick(VOCAB));
    const outcome: DreamOutcome = r() < 0.5 ? 'failure' : r() < 0.7 ? 'success' : 'neutral';
    const rec: DreamRecord = {
      entry: { id: 'id' + String(i).padStart(2, '0'), content: words.join(' '), ts: Math.floor(r() * 200), alpha: 0.4, beta: 0.4, gamma: Math.round(r() * 10) / 10, score: Math.round(r() * 10) / 10 },
      outcome,
    };
    if (r() < 0.8) rec.domain = pick(DOMAINS);
    if (r() < 0.7) rec.context = 'ctx' + Math.floor(r() * 6);
    if (r() < 0.6) rec.confidence = Math.round(r() * 100) / 100;
    bank.push(rec);
  }
  // Occasionally duplicate a record's content outside the region so routine drops happen.
  if (r() < 0.6) {
    const src = pick(bank);
    bank.push({ entry: { ...src.entry, id: 'dup', ts: 0 }, outcome: 'success', domain: src.domain ?? 'ops' });
    bank.push({ entry: { ...src.entry, id: 'dup2', ts: 199 }, outcome: 'success' });
  }
  const probes: DreamProbe[] = [];
  const np = Math.floor(r() * 4);
  for (let i = 0; i < np; i++) {
    const target = pick(bank);
    const toks = [...tokenize(target.entry.content)];
    probes.push({ id: 'q' + i, question: 'what about ' + pick(toks), answer: toks.slice(0, 1 + Math.floor(r() * 2)).join(' '), unanswerable: r() < 0.2 });
  }
  const config: Partial<DreamConfig> = {};
  if (r() < 0.3) config.maxRegionTokens = 5 + Math.floor(r() * 20);
  if (r() < 0.2) config.probeTopK = 1;
  return { bank, probes, lastPassTs: Math.floor(r() * 150), config };
}
function runCase(c: RandomCase, extra: Partial<DreamConfig> = {}): DreamPassResult {
  return runDreamPass(c.bank, { passId: 'px', now: 5000, lastPassTs: c.lastPassTs, sessionsSinceLast: 10, recentOutcomes: [], probes: c.probes }, { ...c.config, ...extra });
}
const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);

// ─── Test vectors ────────────────────────────────────────────────────────────

describe('dream-pass test vectors', () => {
  // Vector "cadence fires at S" — 2610.25561 'Sleep cycles fire every S tasks (S=10)'
  it('cadence fires at S', () => {
    expect(shouldDream({ sessionsSinceLast: 10, recentOutcomes: Array(10).fill('success') })).toEqual({ fire: true, reason: 'cadence' });
  });

  // Vector "cadence does not fire below S" — 2610.25561 S=10
  it('cadence does not fire below S', () => {
    expect(shouldDream({ sessionsSinceLast: 9, recentOutcomes: Array(9).fill('success') })).toEqual({ fire: false, reason: 'none' });
  });

  // Vector "failure spike fires (chosen thresholds)" — 2610.25561 'whenever the recent failure rate spikes' (threshold chosen)
  it('failure spike fires (chosen thresholds)', () => {
    expect(shouldDream(
      { sessionsSinceLast: 4, recentOutcomes: ['failure', 'failure', 'success', 'failure', 'failure', 'success', 'failure', 'success', 'failure', 'success'] },
      { failureSpikeRate: 0.5, spikeWindow: 10, minSessionsForSpike: 3 },
    )).toEqual({ fire: true, reason: 'failure-spike' });
  });

  // Vector "ruleStrength stepwise half-life" — 2610.25561 'P_eff(t) = P0 * delta ^ floor((t - t0) / W)'
  it('ruleStrength stepwise half-life', () => {
    expect([999, 1000, 2500, 4000].map((t) => ruleStrength({ p0: 1, t0: 0 }, t, { delta: 0.5, windowMs: 1000, retireThreshold: 0.1 }))).toEqual([
      { strength: 1, retired: false },
      { strength: 0.5, retired: false },
      { strength: 0.25, retired: false },
      { strength: 0.0625, retired: true },
    ]);
  });

  // Vector "ruleLevel promotion thresholds" — 2610.25561 'level = L1 if contexts>=5; L2 if contexts>=3; else L3'
  it('ruleLevel promotion thresholds', () => {
    expect([2, 3, 4, 5, 6].map((n) => ruleLevel(n))).toEqual(['instance', 'category', 'category', 'universal', 'universal']);
  });

  // Vector "reinforceRule adds a context and promotes" — 2610.25561 'Reinforcement resets or renews it'; thresholds 3/5
  it('reinforceRule adds a context and promotes', () => {
    const input = { id: 'r', text: 'x', sourceIds: ['a'], contexts: ['c1', 'c2'], level: 'instance' as const, p0: 0.3, t0: 0, instability: 0 };
    const out = reinforceRule(input, 'c3', 5000, { initialStrength: 1 });
    expect(out.contexts).toEqual(['c1', 'c2', 'c3']);
    expect(out.level).toBe('category');
    expect(out.t0).toBe(5000);
    expect(out.p0).toBe(1);
    expect(input.contexts).toEqual(['c1', 'c2']); // input not mutated
    expect(reinforceRule(out, 'c1', 6000, { initialStrength: 1 }).contexts).toHaveLength(3);
  });

  // Vector "multiplicative confidence" — 2607.16256 'a pharmacology KO at 0.9 plus a materials KO at 0.8 yields initial confidence'
  it('multiplicative confidence', () => {
    expect(Math.abs(propagateConfidence([0.9, 0.8]) - 0.72)).toBeLessThan(1e-12);
  });

  // Vector "multiset coverage kappa" — 2611.07631 'kappa = sum_x min(f_C(x), f_z(x)) / sum_x f_C(x)'
  it('multiset coverage kappa', () => {
    expect(mergeCoverage(['alpha beta beta gamma', 'beta delta'], 'alpha beta delta', 'multiset')).toBe(0.5);
  });

  // Vector "certificate: MEMOIR accepted example" — 2611.07631 'received certificate score 0.667 and re-'
  it('certificate: MEMOIR accepted example', () => {
    expect(certificateDecision({ c: 0.667, kappa: 0.477, candidateLength: 9, sourceLengths: [10, 10], maxSourceImportance: 0 }, { tauC: 0.6, tauR: 0.45, eta: 0.9, highCreditImportance: 0.3 })).toEqual({ apply: true, reasons: [] });
  });

  // Vector "certificate: MEMOIR rejected small-talk example" — 2611.07631 'score 0.667 but only 0.279 retrieval coverage; it was rejected'
  it('certificate: MEMOIR rejected small-talk example', () => {
    expect(certificateDecision({ c: 0.667, kappa: 0.279, candidateLength: 9, sourceLengths: [10, 10], maxSourceImportance: 0 }, { tauC: 0.6, tauR: 0.45, eta: 0.9 })).toEqual({ apply: false, reasons: ['coverage'] });
  });

  // Vector "certificate: tau_c sweep and unanimity" — 2611.07631 'requires a unanimous certificate before replacement.'
  it('certificate: tau_c sweep and unanimity', () => {
    expect([
      certificateDecision({ c: 0.667, kappa: 0.5, candidateLength: 9, sourceLengths: [10, 10], maxSourceImportance: 0 }, { tauC: 0.8 }),
      certificateDecision({ c: 0.667, kappa: 0.5, candidateLength: 9, sourceLengths: [10, 10], maxSourceImportance: 0.3 }),
      certificateDecision({ c: 1, kappa: 0.5, candidateLength: 9, sourceLengths: [10, 10], maxSourceImportance: 0.3 }),
    ]).toEqual([
      { apply: false, reasons: ['judge'] },
      { apply: false, reasons: ['unanimity'] },
      { apply: true, reasons: [] },
    ]);
  });

  // Vector "certificate: length gate" — 2611.07631 '|z| <= eta * sum |m|', eta = 0.9
  it('certificate: length gate', () => {
    expect(certificateDecision({ kappa: 1, candidateLength: 19, sourceLengths: [10, 10], maxSourceImportance: 0 })).toEqual({ apply: false, reasons: ['length'] });
  });

  // Vector "fail-closed verdict parsing" — 2611.07631 'Parse failures, exceptions, negated verdicts such as'
  it('fail-closed verdict parsing', () => {
    expect(['LOSSLESS\nall facts kept', '**LOSSLESS**', 'NOT LOSSLESS', '', '\n\nLOSSY', undefined].map((v) => parseJudgeVerdict(v))).toEqual([true, true, false, false, false, false]);
  });

  // Vector "probe gate: lost evidence and unanswerable NOOP" — 2603.18718 NOOP; 2611.07631 epsilon_hat
  it('probe gate: lost evidence and unanswerable NOOP', () => {
    expect(checkProbes(
      [
        { id: 'p1', question: "What does the necklace from Caroline's grandma symbolize?", answer: 'Love, faith, and strength.' },
        { id: 'p2', question: 'What is the passport number?', answer: 'Not mentioned in the conversation.', unanswerable: true },
      ],
      [{ id: 'x', content: 'Caroline grandma necklace symbolizes love faith strength', ts: 1, alpha: 0, beta: 0, gamma: 0, score: 0 }],
      [],
    )).toEqual({ results: [{ id: 'p1', before: true, after: false, lost: true }], lostIds: ['p1'], distortion: 1 });
  });

  // Vector "prediction residue keeps only the unpredicted" — 2508.03341 'what is predictable is therefore redundant.'
  it('prediction residue keeps only the unpredicted', () => {
    const r = predictionResidue('deploy failed because token expired on staging', 'deploy on staging');
    expect(r.residue).toBeCloseTo(4 / 6, 12);
    expect(r.novelTokens).toEqual(['failed', 'because', 'token', 'expired']);
  });

  // Vector "region = new writes ∪ retrieved, token-capped" — 2605.20616 'define the working region R as the union'
  it('region = new writes ∪ retrieved, token-capped', () => {
    const b: DreamRecord[] = [
      { entry: { id: 'e1', content: 'one two', ts: 100, alpha: 0, beta: 0, gamma: 0, score: 0 }, outcome: 'success' },
      { entry: { id: 'e2', content: 'alpha beta gamma', ts: 200, alpha: 0, beta: 0, gamma: 0, score: 0 }, outcome: 'success' },
      { entry: { id: 'e3', content: 'delta epsilon zeta', ts: 300, alpha: 0, beta: 0, gamma: 0, score: 0 }, outcome: 'success' },
    ];
    const [a, c] = [selectRegion(b, { lastPassTs: 150, retrievedIds: ['e1'], maxRegionTokens: Infinity }), selectRegion(b, { lastPassTs: 150, maxRegionTokens: 5 })];
    expect(a.region.map((r) => r.entry.id)).toEqual(['e1', 'e2', 'e3']);
    expect(a.deferredIds).toEqual([]);
    expect(c.region.map((r) => r.entry.id)).toEqual(['e2']);
    expect(c.deferredIds).toEqual(['e3']);
  });

  // Vector "cross-domain proposals only, never same-domain" — 2607.16256 'Within-domain consolidation cannot have positive gain'; 0.9*0.8=0.72
  it('cross-domain proposals only, never same-domain', () => {
    const props = proposeRecombinations([
      { entry: { id: 'A', content: 'receptor binding saturation curve', ts: 1, alpha: 0, beta: 0, gamma: 0, score: 0 }, outcome: 'success', domain: 'pharmacology', confidence: 0.9 },
      { entry: { id: 'B', content: 'adsorption saturation curve surface', ts: 2, alpha: 0, beta: 0, gamma: 0, score: 0 }, outcome: 'success', domain: 'materials', confidence: 0.8 },
      { entry: { id: 'C', content: 'receptor dose saturation', ts: 3, alpha: 0, beta: 0, gamma: 0, score: 0 }, outcome: 'success', domain: 'pharmacology', confidence: 1 },
    ]);
    expect(props).toHaveLength(2);
    expect(props.some((p) => [p.subjectId, p.objectId].sort().join() === 'A,C')).toBe(false);
    expect(props[0].subjectId).toBe('A');
    expect(props[0].objectId).toBe('B');
    expect(props[0].sharedTokens).toEqual(['curve', 'saturation']);
    expect(props[0].domainDistance).toBeCloseTo(5 / 7, 12);
    expect(Math.abs(props[0].confidence - 0.72)).toBeLessThan(1e-12);
    expect(props[1].subjectId).toBe('B');
    expect(props[1].objectId).toBe('C');
    expect(props[1].sharedTokens).toEqual(['saturation']);
    expect(props[1].domainDistance).toBeCloseTo(5 / 7, 12);
    expect(props[1].confidence).toBeCloseTo(0.8, 12);
    for (const p of props) {
      expect(p.kind).toBe('proposal');
      expect(p.status).toBe('proposed');
    }
  });

  // Vector "runDreamPass end-to-end: failure cluster collapses, routine dropped, outside untouched"
  // — 2605.20616 'B* = (B \ R) ∪ S'; 2610.25561 'store - |cluster| + 1'; 2611.07631 'w_imp(z) = max'; 2603.18718 NOOP
  it('runDreamPass end-to-end: failure cluster collapses, routine dropped, outside untouched', () => {
    const bank = e2eBank();
    const res = runDreamPass(bank, e2eInput);
    expect(res.fired).toBe(true);
    expect(res.committed).toBe(true);
    expect(res.regionIds).toEqual(['f1', 'f2', 'f3', 'r1', 's1']);
    expect(res.mergedIds).toEqual(['f1', 'f2', 'f3']);
    expect(res.droppedRoutineIds).toEqual(['r1']);
    expect(res.keptIds).toContain('s1');
    expect(res.bank).toHaveLength(3);
    expect(res.bank[0]).toEqual(e2eBank()[0]);
    expect(res.bank[1].entry.id).toBe('s1');
    expect(res.bank[2].sourceIds).toEqual(['f1', 'f2', 'f3']);
    expect(res.bank[2].entry.gamma).toBe(0.5);
    expect(res.rules[0].contexts).toEqual(['repo-a', 'repo-b', 'repo-c']);
    expect(res.rules[0].level).toBe('category');
    expect(res.rules[0].instability).toBe(0.25);
    expect(res.relations).toHaveLength(3);
    for (const rel of res.relations) {
      expect(rel.predicate).toBe('derives-from');
      expect(rel.subjectId).toBe(res.rules[0].id);
    }
    expect(res.relations.map((r) => r.objectId)).toEqual(['f1', 'f2', 'f3']);
    expect(res.probeReport.distortion).toBe(0);
    expect(res.probeReport.results.map((r) => r.id)).not.toContain('P3');
    expect(res.proposals).toEqual([]);
  });

  // Vector "merge refused when the summarizer drops answer-relevant evidence"
  // — 2611.07631 'credit only while it preserves the underlying evidence'; 2603.18718 'repair the current memory before it is committed.'
  it('merge refused when the summarizer drops answer-relevant evidence', () => {
    const res = runDreamPass(e2eBank(), e2eInput, { summarize: () => 'deploy failed migration lock staging prod database' });
    expect(res.committed).toBe(true);
    expect(res.mergedIds).toEqual([]);
    expect(res.refusedMerges).toHaveLength(1);
    expect(res.refusedMerges[0].sourceIds).toEqual(['f1', 'f2', 'f3']);
    expect(res.refusedMerges[0].reasons).toContain('probe-evidence');
    expect(res.bank.map((r) => r.entry.id)).toEqual(['o1', 'f1', 'f2', 'f3', 's1']);
    expect(res.rules).toEqual([]);
    expect(res.relations).toEqual([]);
  });

  // Vector "undo restores the original bank exactly" — 2609.33013 'exact-state rollback including derivative cleanup'
  it('undo restores the original bank exactly', () => {
    const res = runDreamPass(e2eBank(), e2eInput);
    const n1: DreamRecord = { entry: mk('n1', 'later note', 2000, 0), outcome: 'success' };
    const restored = undoDreamPass([...res.bank, n1], res.undo!);
    expect(restored).toEqual([...e2eBank(), n1]);
    expect(restored.some((r) => r.entry.id.startsWith('p1:rule:'))).toBe(false);
    expect(res.undo!.relationIds).toHaveLength(3);
  });

  // Vector "tokenList matches tokenize" — src/memory/scorer.ts tokenize; 2611.07631 multiset coverage needs counts
  it('tokenList matches tokenize', () => {
    const t = "Caroline's deploy-failed: the the lock lock";
    expect([tokenList(t), [...new Set(tokenList(t))].sort()]).toEqual([['caroline', 'deploy-failed', 'lock', 'lock'], ['caroline', 'deploy-failed', 'lock']]);
    expect([...new Set(tokenList(t))].sort()).toEqual([...tokenize(t)].sort());
  });

  // Vector "DEFAULT_DREAM_CONFIG paper-sourced fields" — 2610.25561 S=10, 3/5; 2611.07631 tau_c/tau_r/eta; 2603.18718 top-30
  it('DEFAULT_DREAM_CONFIG paper-sourced fields', () => {
    expect({
      S: DEFAULT_DREAM_CONFIG.cadenceSessions,
      cat: DEFAULT_DREAM_CONFIG.promoteCategoryContexts,
      uni: DEFAULT_DREAM_CONFIG.promoteUniversalContexts,
      tauC: DEFAULT_DREAM_CONFIG.tauC,
      tauR: DEFAULT_DREAM_CONFIG.tauR,
      eta: DEFAULT_DREAM_CONFIG.eta,
      hi: DEFAULT_DREAM_CONFIG.highCreditImportance,
      k: DEFAULT_DREAM_CONFIG.probeTopK,
      frozen: Object.isFrozen(DEFAULT_DREAM_CONFIG),
    }).toEqual({ S: 10, cat: 3, uni: 5, tauC: 0.6, tauR: 0.45, eta: 0.9, hi: 0.3, k: 30, frozen: true });
  });
});

// ─── Invariants ──────────────────────────────────────────────────────────────

describe('dream-pass invariants', () => {
  const runs = SEEDS.map((s) => {
    const c = randomCase(s);
    const snapshot = structuredClone(c.bank);
    const res = runCase(c);
    return { c, snapshot, res };
  });

  it('property runs are non-vacuous (merge, routine drop, deferral, proposals all occur)', () => {
    expect(runs.filter((r) => r.res.committed && r.res.rules.length > 0).length).toBeGreaterThan(0);
    expect(runs.filter((r) => r.res.droppedRoutineIds.length > 0).length).toBeGreaterThan(0);
    expect(runs.filter((r) => r.res.deferredIds.length > 0).length).toBeGreaterThan(0);
    expect(runs.filter((r) => r.res.proposals.length > 0).length).toBeGreaterThan(0);
  });

  // Invariant "outside-region untouched; region survives only via S" — 2605.20616 read-only evidence
  it('outside-region untouched; region survives only via S', () => {
    for (const { snapshot, res } of runs) {
      expect(res.bank.length).toBeGreaterThan(0);
      const region = new Set(res.regionIds);
      const outIds = new Set(res.bank.map((r) => r.entry.id));
      for (const orig of snapshot) {
        if (region.has(orig.entry.id)) continue;
        expect(res.bank.find((r) => r.entry.id === orig.entry.id)).toEqual(orig);
      }
      if (!res.committed) continue;
      for (const id of [...res.mergedIds, ...res.droppedRoutineIds]) expect(outIds.has(id)).toBe(false);
      for (const id of res.regionIds) {
        if (outIds.has(id)) {
          expect(res.keptIds).toContain(id);
          expect(res.bank.find((r) => r.entry.id === id)).toEqual(snapshot.find((r) => r.entry.id === id));
        }
      }
      const inputIds = new Set(snapshot.map((r) => r.entry.id));
      for (const rep of res.replacements) expect(inputIds.has(rep.entry.id)).toBe(false);
    }
  });

  // Invariant "provenance grounding" — 2605.20616 source_ids; 2607.16256 proposals are not facts
  it('provenance grounding', () => {
    for (const { res } of runs) {
      const region = new Set(res.regionIds);
      let total = 0;
      const pairs = new Set<string>();
      for (const rep of res.replacements) {
        expect(rep.sourceIds && rep.sourceIds.length).toBeGreaterThan(0);
        for (const s of rep.sourceIds!) {
          expect(region.has(s)).toBe(true);
          pairs.add(rep.entry.id + '>' + s);
        }
        total += rep.sourceIds!.length;
      }
      expect(res.relations).toHaveLength(total);
      const relPairs = new Set(res.relations.map((r) => r.subjectId + '>' + r.objectId));
      expect(relPairs).toEqual(pairs);
      for (const rel of res.relations) expect(rel.predicate).toBe('derives-from');
      for (const p of res.proposals) {
        expect(relPairs.has(p.subjectId + '>' + p.objectId)).toBe(false);
        expect(relPairs.has(p.objectId + '>' + p.subjectId)).toBe(false);
        expect('predicate' in p).toBe(false);
      }
    }
  });

  // Invariant "probe answerability is never lost on commit" — 2603.18718; 2611.07631 epsilon_hat
  it('probe answerability is never lost on commit', () => {
    for (const { c, snapshot, res } of runs) {
      if (res.committed) {
        expect(checkProbes(c.probes, snapshot.map((r) => r.entry), res.bank.map((r) => r.entry), c.config.probeTopK ?? 30).distortion).toBe(0);
      } else {
        expect(res.bank).toEqual(snapshot);
        expect(res.undo).toBeNull();
      }
      // Unanswerable probes never affect the outcome.
      const without = runDreamPass(c.bank, { passId: 'px', now: 5000, lastPassTs: c.lastPassTs, sessionsSinceLast: 10, recentOutcomes: [], probes: c.probes.filter((p) => !p.unanswerable) }, c.config);
      expect(without).toEqual(res);
    }
  });

  it('probe gate: a summarizer stripping answer tokens is refused, not committed', () => {
    const res = runDreamPass(e2eBank(), e2eInput, { summarize: (m) => m.map((e) => e.content).join(' ').replace(/timeout|migration|lock/g, '') });
    expect(res.mergedIds).toEqual([]);
    expect(res.refusedMerges[0].reasons).toContain('probe-evidence');
    expect(res.bank.map((r) => r.entry.id)).toEqual(expect.arrayContaining(['f1', 'f2', 'f3']));
  });

  it('global gate: distortion > 0 returns the input unchanged with undo null', () => {
    // probeTopK 1: raw ranks x1 first (ts tie-break), after the pass the rule (ts=now,
    // the earlier ruleTimestamp behaviour, kept here to drive the global gate)
    // loses the relevance tie to the outside entry y, so the probe is lost.
    const bank: DreamRecord[] = [
      { entry: mk('y', 'alpha bravo other', 60, 0), outcome: 'success' },
      { entry: mk('x1', 'alpha bravo zulu', 20, 0), outcome: 'failure' },
      { entry: mk('x2', 'alpha bravo zulu yankee', 30, 0), outcome: 'failure' },
    ];
    const snapshot = structuredClone(bank);
    const probe: DreamProbe = { id: 'G', question: 'alpha bravo', answer: 'zulu' };
    const res = runDreamPass(bank, { passId: 'g', now: 1000, lastPassTs: 0, retrievedIds: [], sessionsSinceLast: 10, recentOutcomes: [], probes: [probe] }, { probeTopK: 1, minResidue: 0, ruleTimestamp: 'now' });
    expect(res.fired).toBe(true);
    expect(res.probeReport.distortion).toBeGreaterThan(0);
    expect(res.committed).toBe(false);
    expect(res.bank).toEqual(snapshot);
    expect(res.undo).toBeNull();
  });

  // Spec C3 as amended 2026-12-10: a rule ranks with its oldest member's timestamp,
  // so the verdict on a lossless plan does not depend on when the pass ran.
  it('rule timestamp: the default (oldest member) keeps the same lossless plan committed at any pass time', () => {
    const bank: DreamRecord[] = [
      { entry: mk('y', 'alpha bravo other', 60, 0), outcome: 'success' },
      { entry: mk('x1', 'alpha bravo zulu', 20, 0), outcome: 'failure' },
      { entry: mk('x2', 'alpha bravo zulu yankee', 30, 0), outcome: 'failure' },
    ];
    const probe: DreamProbe = { id: 'G', question: 'alpha bravo', answer: 'zulu' };
    for (const now of [40, 1000, 1e12]) {
      const res = runDreamPass(bank, { passId: 'g', now, lastPassTs: 0, retrievedIds: [], sessionsSinceLast: 10, recentOutcomes: [], probes: [probe] }, { probeTopK: 1, minResidue: 0 });
      expect(res.probeReport.distortion).toBe(0);
      expect(res.committed).toBe(true);
      expect(res.replacements[0].entry.ts).toBe(20);
    }
  });

  // Invariant "cluster-to-rule store accounting" — 2610.25561 'consolidation is paid for by pruning'
  it('cluster-to-rule store accounting', () => {
    for (const { snapshot, res } of runs) {
      const shrink = res.replacements.reduce((s, r) => s + (r.sourceIds!.length - 1), 0);
      expect(res.bank.length).toBe(snapshot.length - shrink - res.droppedRoutineIds.length);
    }
  });

  // Invariant "decay is non-increasing and promotion is monotone in contexts" — 2610.25561
  it('decay is non-increasing and promotion is monotone in contexts', () => {
    const W = 1000;
    const rule = { p0: 0.8, t0: 500 };
    let prev = Infinity;
    for (let t = rule.t0; t <= rule.t0 + 100 * W; t += 137) {
      const { strength } = ruleStrength(rule, t, { delta: 0.5, windowMs: W });
      expect(strength).toBeLessThanOrEqual(prev);
      expect(strength).toBeGreaterThanOrEqual(0);
      expect(strength).toBeLessThanOrEqual(rule.p0);
      prev = strength;
    }
    const rank = { instance: 0, category: 1, universal: 2 } as const;
    for (const inst of [undefined, 0, 0.25, 0.5, 0.75]) {
      let last = -1;
      for (let n = 0; n <= 20; n++) {
        const lv = rank[ruleLevel(n, inst)];
        expect(lv).toBeGreaterThanOrEqual(last);
        last = lv;
      }
    }
  });

  // Invariant "undo is exact" — 2609.33013 'exact-state rollback including derivative cleanup'
  it('undo is exact', () => {
    const later: DreamRecord = { entry: mk('later', 'appended after pass', 9999, 0), outcome: 'neutral' };
    for (const { snapshot, res } of runs) {
      if (!res.committed) continue;
      expect(undoDreamPass(res.bank, res.undo!)).toEqual(snapshot);
      expect(undoDreamPass([...res.bank, later], res.undo!)).toEqual([...snapshot, later]);
    }
  });

  // Invariant "ledger completeness" — 2609.33013 governance-ledger record
  it('ledger completeness', () => {
    for (const { res } of runs) {
      expect(res.ledger).toHaveLength(res.rules.length + res.droppedRoutineIds.length);
      for (const l of res.ledger) {
        expect(l.entryId).not.toBeNull();
        expect(l.sourceIds.length).toBeGreaterThan(0);
        expect(l.reversible).toBe(true);
        expect(l.rollbackStatus).toBe('active');
        if (l.rationale === 'failure-cluster') expect(l.instabilityScore).not.toBeNull();
        else expect(l.rationale).toBe('routine-drop');
      }
    }
  });

  // Invariant "same-domain pairs never proposed; confidence bounded" — 2607.16256
  it('same-domain pairs never proposed; confidence bounded', () => {
    for (const s of SEEDS) {
      const c = randomCase(s * 7919);
      const byId = new Map(c.bank.map((r) => [r.entry.id, r]));
      for (const p of proposeRecombinations(c.bank, { maxProposals: 1000, minDomainDistance: 0 })) {
        expect(p.domains[0]).not.toBe(p.domains[1]);
        const a = byId.get(p.subjectId)!.confidence ?? 1;
        const b = byId.get(p.objectId)!.confidence ?? 1;
        expect(p.confidence).toBeLessThanOrEqual(Math.min(a, b));
      }
    }
  });

  // Invariant "fail-closed judging" — 2611.07631 'Parse failures, exceptions, negated verdicts'
  it('fail-closed judging', () => {
    const judges: NonNullable<DreamConfig['judge']>[] = [
      () => [''],
      () => ['NOT LOSSLESS'],
      () => [],
      () => { throw new Error('judge down'); },
    ];
    for (const judge of judges) {
      const res = runDreamPass(e2eBank(), e2eInput, { judge });
      expect(res.mergedIds).toEqual([]);
      expect(res.rules).toEqual([]);
      expect(res.refusedMerges).toHaveLength(1);
      expect(res.refusedMerges[0].reasons).toContain('judge');
      expect(res.bank.map((r) => r.entry.id)).toEqual(expect.arrayContaining(['f1', 'f2', 'f3']));
    }
    // A unanimous judge lets the same merge through.
    expect(runDreamPass(e2eBank(), e2eInput, { judge: () => ['LOSSLESS', 'LOSSLESS'] }).mergedIds).toEqual(['f1', 'f2', 'f3']);
  });

  // Invariant "purity and determinism" — repository rule (pure module, now as parameter)
  it('purity and determinism', () => {
    for (const s of SEEDS.slice(0, 60)) {
      const c = randomCase(s);
      const snapshot = structuredClone(c.bank);
      deepFreeze(c.bank);
      deepFreeze(c.probes);
      const a = runCase(c);
      const b = runCase(c);
      expect(a).toEqual(b);
      expect(c.bank).toEqual(snapshot);
    }
    const frozen = deepFreeze(e2eBank());
    expect(() => runDreamPass(frozen, deepFreeze({ ...e2eInput, probes: [P1, P2, P3] }))).not.toThrow();
    const src = readFileSync(fileURLToPath(new URL('../dream-pass.ts', import.meta.url)), 'utf8');
    for (const banned of ['Date.now', 'randomUUID', 'Math.random', "from 'node:", 'from "node:', 'child' + '_process']) {
      expect(src.includes(banned)).toBe(false);
    }
  });
});
