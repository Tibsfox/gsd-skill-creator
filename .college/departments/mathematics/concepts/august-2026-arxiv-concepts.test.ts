/**
 * mathematics Department — August-2026 arXiv scan concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { complexStepHarmonicReconstruction, sylvesterProductSpectrumReduction, bernsteinFunctionsHausdorffSequences, gromovWassersteinSubmetryChain, discreteConvexAnalysis, equivariantHopfWaveSelection, metricDimensionEntropyBound } from './index.js';
import { complexStepHarmonicReconstructionSession } from '../try-sessions/complex-step-harmonic-reconstruction.js';
import { sylvesterProductSpectrumReductionSession } from '../try-sessions/sylvester-product-spectrum-reduction.js';
import { bernsteinFunctionsHausdorffSequencesSession } from '../try-sessions/bernstein-functions-hausdorff-sequences.js';
import { gromovWassersteinSubmetryChainSession } from '../try-sessions/gromov-wasserstein-submetry-chain.js';
import { discreteConvexAnalysisSession } from '../try-sessions/discrete-convex-analysis.js';
import { equivariantHopfWaveSelectionSession } from '../try-sessions/equivariant-hopf-wave-selection.js';
import { metricDimensionEntropyBoundSession } from '../try-sessions/metric-dimension-entropy-bound.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [complexStepHarmonicReconstruction, sylvesterProductSpectrumReduction, bernsteinFunctionsHausdorffSequences, gromovWassersteinSubmetryChain, discreteConvexAnalysis, equivariantHopfWaveSelection, metricDimensionEntropyBound];
const names = ["complexStepHarmonicReconstruction","sylvesterProductSpectrumReduction","bernsteinFunctionsHausdorffSequences","gromovWassersteinSubmetryChain","discreteConvexAnalysis","equivariantHopfWaveSelection","metricDimensionEntropyBound"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('mathematics Department — August-2026 arXiv scan concepts', () => {
  it('the cohort is exactly 7 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(7);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(7);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["math-bernstein-functions-hausdorff-sequences","math-complex-step-harmonic-reconstruction","math-discrete-convex-analysis","math-equivariant-hopf-wave-selection","math-gromov-wasserstein-submetry-chain","math-metric-dimension-entropy-bound","math-sylvester-product-spectrum-reduction"]);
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
  it.each([["math-complex-step-harmonic-reconstruction", complexStepHarmonicReconstructionSession] as const, ["math-sylvester-product-spectrum-reduction", sylvesterProductSpectrumReductionSession] as const, ["math-bernstein-functions-hausdorff-sequences", bernsteinFunctionsHausdorffSequencesSession] as const, ["math-gromov-wasserstein-submetry-chain", gromovWassersteinSubmetryChainSession] as const, ["math-discrete-convex-analysis", discreteConvexAnalysisSession] as const, ["math-equivariant-hopf-wave-selection", equivariantHopfWaveSelectionSession] as const, ["math-metric-dimension-entropy-bound", metricDimensionEntropyBoundSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
