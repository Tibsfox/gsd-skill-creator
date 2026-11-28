/**
 * data-science Department — August-2026 arXiv scan concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { causalEstimandsUnstructuredData, piecewiseDeterministicMarkovSamplers, causalVarianceDecomposition, probabilitiesOfCausationBounds, bipartiteGraphicalCausalModels, debiasedInferenceMultipleMeasurements, plasmodeBenchmarkValidityLimits } from './index.js';
import { causalEstimandsUnstructuredDataSession } from '../try-sessions/causal-estimands-unstructured-data.js';
import { piecewiseDeterministicMarkovSamplersSession } from '../try-sessions/piecewise-deterministic-markov-samplers.js';
import { causalVarianceDecompositionSession } from '../try-sessions/causal-variance-decomposition.js';
import { probabilitiesOfCausationBoundsSession } from '../try-sessions/probabilities-of-causation-bounds.js';
import { bipartiteGraphicalCausalModelsSession } from '../try-sessions/bipartite-graphical-causal-models.js';
import { debiasedInferenceMultipleMeasurementsSession } from '../try-sessions/debiased-inference-multiple-measurements.js';
import { plasmodeBenchmarkValidityLimitsSession } from '../try-sessions/plasmode-benchmark-validity-limits.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [causalEstimandsUnstructuredData, piecewiseDeterministicMarkovSamplers, causalVarianceDecomposition, probabilitiesOfCausationBounds, bipartiteGraphicalCausalModels, debiasedInferenceMultipleMeasurements, plasmodeBenchmarkValidityLimits];
const names = ["causalEstimandsUnstructuredData","piecewiseDeterministicMarkovSamplers","causalVarianceDecomposition","probabilitiesOfCausationBounds","bipartiteGraphicalCausalModels","debiasedInferenceMultipleMeasurements","plasmodeBenchmarkValidityLimits"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('data-science Department — August-2026 arXiv scan concepts', () => {
  it('the cohort is exactly 7 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(7);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(7);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["data-science-bipartite-graphical-causal-models","data-science-causal-estimands-unstructured-data","data-science-causal-variance-decomposition","data-science-debiased-inference-multiple-measurements","data-science-piecewise-deterministic-markov-samplers","data-science-plasmode-benchmark-validity-limits","data-science-probabilities-of-causation-bounds"]);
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
  it.each([["data-science-causal-estimands-unstructured-data", causalEstimandsUnstructuredDataSession] as const, ["data-science-piecewise-deterministic-markov-samplers", piecewiseDeterministicMarkovSamplersSession] as const, ["data-science-causal-variance-decomposition", causalVarianceDecompositionSession] as const, ["data-science-probabilities-of-causation-bounds", probabilitiesOfCausationBoundsSession] as const, ["data-science-bipartite-graphical-causal-models", bipartiteGraphicalCausalModelsSession] as const, ["data-science-debiased-inference-multiple-measurements", debiasedInferenceMultipleMeasurementsSession] as const, ["data-science-plasmode-benchmark-validity-limits", plasmodeBenchmarkValidityLimitsSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
