/**
 * adaptive-systems Department — October-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { nonlinearFilterStabilityDuality, internalModelPrincipleObservers, koopmanGeneratorEdmdApproximation, optimizationAlgorithmsAsFeedbackSystems, stochasticControllabilityKalmanRankTest } from './index.js';
import { nonlinearFilterStabilityDualitySession } from '../try-sessions/nonlinear-filter-stability-duality.js';
import { internalModelPrincipleObserversSession } from '../try-sessions/internal-model-principle-observers.js';
import { koopmanGeneratorEdmdApproximationSession } from '../try-sessions/koopman-generator-edmd-approximation.js';
import { optimizationAlgorithmsAsFeedbackSystemsSession } from '../try-sessions/optimization-algorithms-as-feedback-systems.js';
import { stochasticControllabilityKalmanRankTestSession } from '../try-sessions/stochastic-controllability-kalman-rank-test.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [nonlinearFilterStabilityDuality, internalModelPrincipleObservers, koopmanGeneratorEdmdApproximation, optimizationAlgorithmsAsFeedbackSystems, stochasticControllabilityKalmanRankTest];
const names = ["nonlinearFilterStabilityDuality","internalModelPrincipleObservers","koopmanGeneratorEdmdApproximation","optimizationAlgorithmsAsFeedbackSystems","stochasticControllabilityKalmanRankTest"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('adaptive-systems Department — October-2026 arXiv concepts', () => {
  it('the cohort is exactly 5 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(5);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(5);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["adaptive-systems-internal-model-principle-observers","adaptive-systems-koopman-generator-edmd-approximation","adaptive-systems-nonlinear-filter-stability-duality","adaptive-systems-optimization-algorithms-as-feedback-systems","adaptive-systems-stochastic-controllability-kalman-rank-test"]);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s valid fields', (_n, c) => {
    expect(c.id).toBeTruthy();
    expect(c.name).toBeTruthy();
    expect(c.domain).toBe('adaptive-systems');
    expect(c.description.length).toBeGreaterThan(10);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s id prefix', (_n, c) => {
    expect(c.id.startsWith('adaptive-systems-')).toBe(true);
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
      if (rel.targetId.startsWith('adaptive-systems-')) expect(localIds.has(rel.targetId)).toBe(true);
    }
  });
  it.each([["adaptive-systems-nonlinear-filter-stability-duality", nonlinearFilterStabilityDualitySession] as const, ["adaptive-systems-internal-model-principle-observers", internalModelPrincipleObserversSession] as const, ["adaptive-systems-koopman-generator-edmd-approximation", koopmanGeneratorEdmdApproximationSession] as const, ["adaptive-systems-optimization-algorithms-as-feedback-systems", optimizationAlgorithmsAsFeedbackSystemsSession] as const, ["adaptive-systems-stochastic-controllability-kalman-rank-test", stochasticControllabilityKalmanRankTestSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
