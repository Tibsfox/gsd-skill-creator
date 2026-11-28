/**
 * logic Department — August-2026 arXiv scan concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { stochasticWorkflowSubstitutionEquivalence, ltlFiniteInfiniteTraceSemantics, probabilisticCircuitsTractableInference, decidableFirstOrderFragments, evidentialArgumentationLabellingSemantics, localVerificationCohomologicalObstruction, selectionFunctionConditionals, nonstandardModelsHoareLogic, pessimisticMetaInduction, intuitionisticModalLogic } from './index.js';
import { stochasticWorkflowSubstitutionEquivalenceSession } from '../try-sessions/stochastic-workflow-substitution-equivalence.js';
import { ltlFiniteInfiniteTraceSemanticsSession } from '../try-sessions/ltl-finite-infinite-trace-semantics.js';
import { probabilisticCircuitsTractableInferenceSession } from '../try-sessions/probabilistic-circuits-tractable-inference.js';
import { decidableFirstOrderFragmentsSession } from '../try-sessions/decidable-first-order-fragments.js';
import { evidentialArgumentationLabellingSemanticsSession } from '../try-sessions/evidential-argumentation-labelling-semantics.js';
import { localVerificationCohomologicalObstructionSession } from '../try-sessions/local-verification-cohomological-obstruction.js';
import { selectionFunctionConditionalsSession } from '../try-sessions/selection-function-conditionals.js';
import { nonstandardModelsHoareLogicSession } from '../try-sessions/nonstandard-models-hoare-logic.js';
import { pessimisticMetaInductionSession } from '../try-sessions/pessimistic-meta-induction.js';
import { intuitionisticModalLogicSession } from '../try-sessions/intuitionistic-modal-logic.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [stochasticWorkflowSubstitutionEquivalence, ltlFiniteInfiniteTraceSemantics, probabilisticCircuitsTractableInference, decidableFirstOrderFragments, evidentialArgumentationLabellingSemantics, localVerificationCohomologicalObstruction, selectionFunctionConditionals, nonstandardModelsHoareLogic, pessimisticMetaInduction, intuitionisticModalLogic];
const names = ["stochasticWorkflowSubstitutionEquivalence","ltlFiniteInfiniteTraceSemantics","probabilisticCircuitsTractableInference","decidableFirstOrderFragments","evidentialArgumentationLabellingSemantics","localVerificationCohomologicalObstruction","selectionFunctionConditionals","nonstandardModelsHoareLogic","pessimisticMetaInduction","intuitionisticModalLogic"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('logic Department — August-2026 arXiv scan concepts', () => {
  it('the cohort is exactly 10 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(10);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(10);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["logic-decidable-first-order-fragments","logic-evidential-argumentation-labelling-semantics","logic-intuitionistic-modal-logic","logic-local-verification-cohomological-obstruction","logic-ltl-finite-infinite-trace-semantics","logic-nonstandard-models-hoare-logic","logic-pessimistic-meta-induction","logic-probabilistic-circuits-tractable-inference","logic-selection-function-conditionals","logic-stochastic-workflow-substitution-equivalence"]);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s valid fields', (_n, c) => {
    expect(c.id).toBeTruthy();
    expect(c.name).toBeTruthy();
    expect(c.domain).toBe('logic');
    expect(c.description.length).toBeGreaterThan(10);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s id prefix', (_n, c) => {
    expect(c.id.startsWith('logic-')).toBe(true);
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
      if (rel.targetId.startsWith('logic-')) expect(localIds.has(rel.targetId)).toBe(true);
    }
  });
  it.each([["logic-stochastic-workflow-substitution-equivalence", stochasticWorkflowSubstitutionEquivalenceSession] as const, ["logic-ltl-finite-infinite-trace-semantics", ltlFiniteInfiniteTraceSemanticsSession] as const, ["logic-probabilistic-circuits-tractable-inference", probabilisticCircuitsTractableInferenceSession] as const, ["logic-decidable-first-order-fragments", decidableFirstOrderFragmentsSession] as const, ["logic-evidential-argumentation-labelling-semantics", evidentialArgumentationLabellingSemanticsSession] as const, ["logic-local-verification-cohomological-obstruction", localVerificationCohomologicalObstructionSession] as const, ["logic-selection-function-conditionals", selectionFunctionConditionalsSession] as const, ["logic-nonstandard-models-hoare-logic", nonstandardModelsHoareLogicSession] as const, ["logic-pessimistic-meta-induction", pessimisticMetaInductionSession] as const, ["logic-intuitionistic-modal-logic", intuitionisticModalLogicSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
