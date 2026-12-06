/**
 * adaptive-systems Department — November-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { pacBayesControllerLearning, dualControlHyperstateBeliefPropagation, selfConsistentAdaptiveEquilibrium, costControllabilityPredictiveControl, chainRecurrenceCompleteLyapunovFunctions } from './index.js';
import { pacBayesControllerLearningSession } from '../try-sessions/pac-bayes-controller-learning.js';
import { dualControlHyperstateBeliefPropagationSession } from '../try-sessions/dual-control-hyperstate-belief-propagation.js';
import { selfConsistentAdaptiveEquilibriumSession } from '../try-sessions/self-consistent-adaptive-equilibrium.js';
import { costControllabilityPredictiveControlSession } from '../try-sessions/cost-controllability-predictive-control.js';
import { chainRecurrenceCompleteLyapunovFunctionsSession } from '../try-sessions/chain-recurrence-complete-lyapunov-functions.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [pacBayesControllerLearning, dualControlHyperstateBeliefPropagation, selfConsistentAdaptiveEquilibrium, costControllabilityPredictiveControl, chainRecurrenceCompleteLyapunovFunctions];
const names = ["pacBayesControllerLearning","dualControlHyperstateBeliefPropagation","selfConsistentAdaptiveEquilibrium","costControllabilityPredictiveControl","chainRecurrenceCompleteLyapunovFunctions"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('adaptive-systems Department — November-2026 arXiv concepts', () => {
  it('the cohort is exactly 5 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(5);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(5);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["adaptive-systems-chain-recurrence-complete-lyapunov-functions","adaptive-systems-cost-controllability-predictive-control","adaptive-systems-dual-control-hyperstate-belief-propagation","adaptive-systems-pac-bayes-controller-learning","adaptive-systems-self-consistent-adaptive-equilibrium"]);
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
  it.each([["adaptive-systems-pac-bayes-controller-learning", pacBayesControllerLearningSession] as const, ["adaptive-systems-dual-control-hyperstate-belief-propagation", dualControlHyperstateBeliefPropagationSession] as const, ["adaptive-systems-self-consistent-adaptive-equilibrium", selfConsistentAdaptiveEquilibriumSession] as const, ["adaptive-systems-cost-controllability-predictive-control", costControllabilityPredictiveControlSession] as const, ["adaptive-systems-chain-recurrence-complete-lyapunov-functions", chainRecurrenceCompleteLyapunovFunctionsSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
