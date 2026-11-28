/**
 * data-science Department — September-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { proximalCausalInferenceBridgeFunctions, parallelTrendsSensitivityAnalysis, localFalseDiscoveryRate, empiricalBayesFGModeling, bayesianOptimalExperimentalDesign, birnbaumLikelihoodPrinciple, dynamicTreatmentRegimeSharpBounds, markovBoundaryCausalDiscovery } from './index.js';
import { proximalCausalInferenceBridgeFunctionsSession } from '../try-sessions/proximal-causal-inference-bridge-functions.js';
import { parallelTrendsSensitivityAnalysisSession } from '../try-sessions/parallel-trends-sensitivity-analysis.js';
import { localFalseDiscoveryRateSession } from '../try-sessions/local-false-discovery-rate.js';
import { empiricalBayesFGModelingSession } from '../try-sessions/empirical-bayes-f-g-modeling.js';
import { bayesianOptimalExperimentalDesignSession } from '../try-sessions/bayesian-optimal-experimental-design.js';
import { birnbaumLikelihoodPrincipleSession } from '../try-sessions/birnbaum-likelihood-principle.js';
import { dynamicTreatmentRegimeSharpBoundsSession } from '../try-sessions/dynamic-treatment-regime-sharp-bounds.js';
import { markovBoundaryCausalDiscoverySession } from '../try-sessions/markov-boundary-causal-discovery.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [proximalCausalInferenceBridgeFunctions, parallelTrendsSensitivityAnalysis, localFalseDiscoveryRate, empiricalBayesFGModeling, bayesianOptimalExperimentalDesign, birnbaumLikelihoodPrinciple, dynamicTreatmentRegimeSharpBounds, markovBoundaryCausalDiscovery];
const names = ["proximalCausalInferenceBridgeFunctions","parallelTrendsSensitivityAnalysis","localFalseDiscoveryRate","empiricalBayesFGModeling","bayesianOptimalExperimentalDesign","birnbaumLikelihoodPrinciple","dynamicTreatmentRegimeSharpBounds","markovBoundaryCausalDiscovery"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('data-science Department — September-2026 arXiv concepts', () => {
  it('the cohort is exactly 8 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(8);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(8);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["data-science-bayesian-optimal-experimental-design","data-science-birnbaum-likelihood-principle","data-science-dynamic-treatment-regime-sharp-bounds","data-science-empirical-bayes-f-g-modeling","data-science-local-false-discovery-rate","data-science-markov-boundary-causal-discovery","data-science-parallel-trends-sensitivity-analysis","data-science-proximal-causal-inference-bridge-functions"]);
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
  it.each([["data-science-proximal-causal-inference-bridge-functions", proximalCausalInferenceBridgeFunctionsSession] as const, ["data-science-parallel-trends-sensitivity-analysis", parallelTrendsSensitivityAnalysisSession] as const, ["data-science-local-false-discovery-rate", localFalseDiscoveryRateSession] as const, ["data-science-empirical-bayes-f-g-modeling", empiricalBayesFGModelingSession] as const, ["data-science-bayesian-optimal-experimental-design", bayesianOptimalExperimentalDesignSession] as const, ["data-science-birnbaum-likelihood-principle", birnbaumLikelihoodPrincipleSession] as const, ["data-science-dynamic-treatment-regime-sharp-bounds", dynamicTreatmentRegimeSharpBoundsSession] as const, ["data-science-markov-boundary-causal-discovery", markovBoundaryCausalDiscoverySession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
