/**
 * ai-computation Department — arXiv 18-month scan 3 2025-2026 concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { finiteEvaluationHackingEquilibrium, consistencyTrainingMisalignmentAsymmetry, sycophancySchemingConfound, genericSelfPrediction, sourceDeferenceVersusUserAgreement, instructionInductionConflict, potemkinUnderstanding, weightSparseInterpretableCircuits, linearAbstractionLearningDynamics, interpretiveEquivalence, massiveActivationCompressionValley, geometricAlgebraicInferenceTradeoff, bayesianFilteringMemoryLayer } from './index.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [finiteEvaluationHackingEquilibrium, consistencyTrainingMisalignmentAsymmetry, sycophancySchemingConfound, genericSelfPrediction, sourceDeferenceVersusUserAgreement, instructionInductionConflict, potemkinUnderstanding, weightSparseInterpretableCircuits, linearAbstractionLearningDynamics, interpretiveEquivalence, massiveActivationCompressionValley, geometricAlgebraicInferenceTradeoff, bayesianFilteringMemoryLayer];
const names = ["finiteEvaluationHackingEquilibrium","consistencyTrainingMisalignmentAsymmetry","sycophancySchemingConfound","genericSelfPrediction","sourceDeferenceVersusUserAgreement","instructionInductionConflict","potemkinUnderstanding","weightSparseInterpretableCircuits","linearAbstractionLearningDynamics","interpretiveEquivalence","massiveActivationCompressionValley","geometricAlgebraicInferenceTradeoff","bayesianFilteringMemoryLayer"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('ai-computation Department — arXiv 18-month scan 3 2025-2026 concepts', () => {
  it('the cohort is exactly 13 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(13);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(13);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["ai-computation-bayesian-filtering-memory-layer","ai-computation-consistency-training-misalignment-asymmetry","ai-computation-finite-evaluation-hacking-equilibrium","ai-computation-generic-self-prediction","ai-computation-geometric-algebraic-inference-tradeoff","ai-computation-instruction-induction-conflict","ai-computation-interpretive-equivalence","ai-computation-linear-abstraction-learning-dynamics","ai-computation-massive-activation-compression-valley","ai-computation-potemkin-understanding","ai-computation-source-deference-versus-user-agreement","ai-computation-sycophancy-scheming-confound","ai-computation-weight-sparse-interpretable-circuits"]);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s valid fields', (_n, c) => {
    expect(c.id).toBeTruthy();
    expect(c.name).toBeTruthy();
    expect(c.domain).toBe('ai-computation');
    expect(c.description.length).toBeGreaterThan(10);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s id prefix', (_n, c) => {
    expect(c.id.startsWith('ai-computation-')).toBe(true);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s complexPlanePosition', (_n, c) => {
    const p = c.complexPlanePosition!;
    expect(p.magnitude).toBeCloseTo(Math.sqrt(p.real * p.real + p.imaginary * p.imaginary), 5);
    expect(p.angle).toBeCloseTo(Math.atan2(p.imaginary, p.real), 5);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s relationships >= 2', (_n, c) => {
    expect(c.relationships.length).toBeGreaterThanOrEqual(2);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s panels is Map', (_n, c) => {
    expect(c.panels).toBeInstanceOf(Map);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s dept-local targetIds resolve', (_n, c) => {
    for (const rel of c.relationships) {
      if (rel.targetId.startsWith('ai-computation-')) expect(localIds.has(rel.targetId)).toBe(true);
    }
  });
});
