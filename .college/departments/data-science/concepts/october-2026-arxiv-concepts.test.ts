/**
 * data-science Department — October-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { disintegrationMeasureZeroConditioning, subGaussianConfidenceIntervalLimits, extremeValueCausalIdentification, relativeEntropySamplerIterationLength, improperPriorProperApproximation, targetTrialEstimandSpecification, multipleTestingCoherence, instrumentalVariablePredictiveInferenceLimits, anytimeValidDistributionFunctionBands, recordLinkageCausalBiasTradeoff } from './index.js';
import { disintegrationMeasureZeroConditioningSession } from '../try-sessions/disintegration-measure-zero-conditioning.js';
import { subGaussianConfidenceIntervalLimitsSession } from '../try-sessions/sub-gaussian-confidence-interval-limits.js';
import { extremeValueCausalIdentificationSession } from '../try-sessions/extreme-value-causal-identification.js';
import { relativeEntropySamplerIterationLengthSession } from '../try-sessions/relative-entropy-sampler-iteration-length.js';
import { improperPriorProperApproximationSession } from '../try-sessions/improper-prior-proper-approximation.js';
import { targetTrialEstimandSpecificationSession } from '../try-sessions/target-trial-estimand-specification.js';
import { multipleTestingCoherenceSession } from '../try-sessions/multiple-testing-coherence.js';
import { instrumentalVariablePredictiveInferenceLimitsSession } from '../try-sessions/instrumental-variable-predictive-inference-limits.js';
import { anytimeValidDistributionFunctionBandsSession } from '../try-sessions/anytime-valid-distribution-function-bands.js';
import { recordLinkageCausalBiasTradeoffSession } from '../try-sessions/record-linkage-causal-bias-tradeoff.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [disintegrationMeasureZeroConditioning, subGaussianConfidenceIntervalLimits, extremeValueCausalIdentification, relativeEntropySamplerIterationLength, improperPriorProperApproximation, targetTrialEstimandSpecification, multipleTestingCoherence, instrumentalVariablePredictiveInferenceLimits, anytimeValidDistributionFunctionBands, recordLinkageCausalBiasTradeoff];
const names = ["disintegrationMeasureZeroConditioning","subGaussianConfidenceIntervalLimits","extremeValueCausalIdentification","relativeEntropySamplerIterationLength","improperPriorProperApproximation","targetTrialEstimandSpecification","multipleTestingCoherence","instrumentalVariablePredictiveInferenceLimits","anytimeValidDistributionFunctionBands","recordLinkageCausalBiasTradeoff"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('data-science Department — October-2026 arXiv concepts', () => {
  it('the cohort is exactly 10 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(10);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(10);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["data-science-anytime-valid-distribution-function-bands","data-science-disintegration-measure-zero-conditioning","data-science-extreme-value-causal-identification","data-science-improper-prior-proper-approximation","data-science-instrumental-variable-predictive-inference-limits","data-science-multiple-testing-coherence","data-science-record-linkage-causal-bias-tradeoff","data-science-relative-entropy-sampler-iteration-length","data-science-sub-gaussian-confidence-interval-limits","data-science-target-trial-estimand-specification"]);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s valid fields', (_n, c) => {
    expect(c.id).toBeTruthy();
    expect(c.name).toBeTruthy();
    expect(c.domain).toBe('data-science');
    expect(c.description.length).toBeGreaterThan(10);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s id prefix', (_n, c) => {
    expect(c.id.startsWith('data-science-')).toBe(true);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s complexPlanePosition', (_n, c) => {
    const p = c.complexPlanePosition!;
    expect(p.magnitude).toBeCloseTo(Math.sqrt(p.real * p.real + p.imaginary * p.imaginary), 5);
    expect(p.angle).toBeCloseTo(Math.atan2(p.imaginary, p.real), 5);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s relationships >= 2', (_n, c) => {
    expect(c.relationships.length).toBeGreaterThanOrEqual(2);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s panels python + cpp + unison', (_n, c) => {
    expect(c.panels.size).toBeGreaterThanOrEqual(3);
    expect(c.panels.has('python')).toBe(true);
    expect(c.panels.has('cpp')).toBe(true);
    expect(c.panels.has('unison')).toBe(true);
    for (const p of c.panels.values()) expect(p.explanation!.length).toBeLessThanOrEqual(500);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s dept-local targetIds resolve', (_n, c) => {
    for (const rel of c.relationships) {
      if (rel.targetId.startsWith('data-science-')) expect(localIds.has(rel.targetId)).toBe(true);
    }
  });
  it.each([["data-science-disintegration-measure-zero-conditioning", disintegrationMeasureZeroConditioningSession] as const, ["data-science-sub-gaussian-confidence-interval-limits", subGaussianConfidenceIntervalLimitsSession] as const, ["data-science-extreme-value-causal-identification", extremeValueCausalIdentificationSession] as const, ["data-science-relative-entropy-sampler-iteration-length", relativeEntropySamplerIterationLengthSession] as const, ["data-science-improper-prior-proper-approximation", improperPriorProperApproximationSession] as const, ["data-science-target-trial-estimand-specification", targetTrialEstimandSpecificationSession] as const, ["data-science-multiple-testing-coherence", multipleTestingCoherenceSession] as const, ["data-science-instrumental-variable-predictive-inference-limits", instrumentalVariablePredictiveInferenceLimitsSession] as const, ["data-science-anytime-valid-distribution-function-bands", anytimeValidDistributionFunctionBandsSession] as const, ["data-science-record-linkage-causal-bias-tradeoff", recordLinkageCausalBiasTradeoffSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
