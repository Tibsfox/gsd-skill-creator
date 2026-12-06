/**
 * mathematics Department — November-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { smoothedAnalysisContinuousOptimization, permutonsPermutationLimits, poincareLogSobolevFunctionalInequalities, walshSystemDyadicHarmonicAnalysis, yaglomLimitsOpenDynamicalSystems, gaussianSmallBallProbabilities, brownMeasureFreeProbability } from './index.js';
import { smoothedAnalysisContinuousOptimizationSession } from '../try-sessions/smoothed-analysis-continuous-optimization.js';
import { permutonsPermutationLimitsSession } from '../try-sessions/permutons-permutation-limits.js';
import { poincareLogSobolevFunctionalInequalitiesSession } from '../try-sessions/poincare-log-sobolev-functional-inequalities.js';
import { walshSystemDyadicHarmonicAnalysisSession } from '../try-sessions/walsh-system-dyadic-harmonic-analysis.js';
import { yaglomLimitsOpenDynamicalSystemsSession } from '../try-sessions/yaglom-limits-open-dynamical-systems.js';
import { gaussianSmallBallProbabilitiesSession } from '../try-sessions/gaussian-small-ball-probabilities.js';
import { brownMeasureFreeProbabilitySession } from '../try-sessions/brown-measure-free-probability.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [smoothedAnalysisContinuousOptimization, permutonsPermutationLimits, poincareLogSobolevFunctionalInequalities, walshSystemDyadicHarmonicAnalysis, yaglomLimitsOpenDynamicalSystems, gaussianSmallBallProbabilities, brownMeasureFreeProbability];
const names = ["smoothedAnalysisContinuousOptimization","permutonsPermutationLimits","poincareLogSobolevFunctionalInequalities","walshSystemDyadicHarmonicAnalysis","yaglomLimitsOpenDynamicalSystems","gaussianSmallBallProbabilities","brownMeasureFreeProbability"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('mathematics Department — November-2026 arXiv concepts', () => {
  it('the cohort is exactly 7 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(7);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(7);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["math-brown-measure-free-probability","math-gaussian-small-ball-probabilities","math-permutons-permutation-limits","math-poincare-log-sobolev-functional-inequalities","math-smoothed-analysis-continuous-optimization","math-walsh-system-dyadic-harmonic-analysis","math-yaglom-limits-open-dynamical-systems"]);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s valid fields', (_n, c) => {
    expect(c.id).toBeTruthy();
    expect(c.name).toBeTruthy();
    expect(c.domain).toBe('mathematics');
    expect(c.description.length).toBeGreaterThan(10);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s id prefix', (_n, c) => {
    expect(c.id.startsWith('math-')).toBe(true);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s complexPlanePosition', (_n, c) => {
    const p = c.complexPlanePosition!;
    expect(p.magnitude).toBeCloseTo(Math.sqrt(p.real * p.real + p.imaginary * p.imaginary), 5);
    expect(p.angle).toBeCloseTo(Math.atan2(p.imaginary, p.real), 5);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s relationships >= 2', (_n, c) => {
    expect(c.relationships.length).toBeGreaterThanOrEqual(2);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s panels python + cpp + lisp', (_n, c) => {
    expect(c.panels.size).toBeGreaterThanOrEqual(3);
    expect(c.panels.has('python')).toBe(true);
    expect(c.panels.has('cpp')).toBe(true);
    expect(c.panels.has('lisp')).toBe(true);
    for (const p of c.panels.values()) expect(p.explanation!.length).toBeLessThanOrEqual(500);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s dept-local targetIds resolve', (_n, c) => {
    for (const rel of c.relationships) {
      if (rel.targetId.startsWith('math-')) expect(localIds.has(rel.targetId)).toBe(true);
    }
  });
  it.each([["math-smoothed-analysis-continuous-optimization", smoothedAnalysisContinuousOptimizationSession] as const, ["math-permutons-permutation-limits", permutonsPermutationLimitsSession] as const, ["math-poincare-log-sobolev-functional-inequalities", poincareLogSobolevFunctionalInequalitiesSession] as const, ["math-walsh-system-dyadic-harmonic-analysis", walshSystemDyadicHarmonicAnalysisSession] as const, ["math-yaglom-limits-open-dynamical-systems", yaglomLimitsOpenDynamicalSystemsSession] as const, ["math-gaussian-small-ball-probabilities", gaussianSmallBallProbabilitiesSession] as const, ["math-brown-measure-free-probability", brownMeasureFreeProbabilitySession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
