/**
 * logic Department — arXiv 18-month scan 2025-2026 concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { strategicAbilityDynamicActionGrants, multiAgentAgmBeliefRevision, simplicialModelsDistributedKnowledge, imperfectInformationAsHyperproperty, gradedModalTypesErasure, typeSystemPolynomialTimeCharacterization, primitiveRecursionTimeBoundCharacterization, computableInductiveLogicLimits, sharedHistoryUltrametricWorldSimilarity, temporalDeonticStitLogic } from './index.js';
import { strategicAbilityDynamicActionGrantsSession } from '../try-sessions/strategic-ability-dynamic-action-grants.js';
import { multiAgentAgmBeliefRevisionSession } from '../try-sessions/multi-agent-agm-belief-revision.js';
import { simplicialModelsDistributedKnowledgeSession } from '../try-sessions/simplicial-models-distributed-knowledge.js';
import { imperfectInformationAsHyperpropertySession } from '../try-sessions/imperfect-information-as-hyperproperty.js';
import { gradedModalTypesErasureSession } from '../try-sessions/graded-modal-types-erasure.js';
import { typeSystemPolynomialTimeCharacterizationSession } from '../try-sessions/type-system-polynomial-time-characterization.js';
import { primitiveRecursionTimeBoundCharacterizationSession } from '../try-sessions/primitive-recursion-time-bound-characterization.js';
import { computableInductiveLogicLimitsSession } from '../try-sessions/computable-inductive-logic-limits.js';
import { sharedHistoryUltrametricWorldSimilaritySession } from '../try-sessions/shared-history-ultrametric-world-similarity.js';
import { temporalDeonticStitLogicSession } from '../try-sessions/temporal-deontic-stit-logic.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [strategicAbilityDynamicActionGrants, multiAgentAgmBeliefRevision, simplicialModelsDistributedKnowledge, imperfectInformationAsHyperproperty, gradedModalTypesErasure, typeSystemPolynomialTimeCharacterization, primitiveRecursionTimeBoundCharacterization, computableInductiveLogicLimits, sharedHistoryUltrametricWorldSimilarity, temporalDeonticStitLogic];
const names = ["strategicAbilityDynamicActionGrants","multiAgentAgmBeliefRevision","simplicialModelsDistributedKnowledge","imperfectInformationAsHyperproperty","gradedModalTypesErasure","typeSystemPolynomialTimeCharacterization","primitiveRecursionTimeBoundCharacterization","computableInductiveLogicLimits","sharedHistoryUltrametricWorldSimilarity","temporalDeonticStitLogic"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('logic Department — arXiv 18-month scan 2025-2026 concepts', () => {
  it('the cohort is exactly 10 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(10);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(10);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["logic-computable-inductive-logic-limits","logic-graded-modal-types-erasure","logic-imperfect-information-as-hyperproperty","logic-multi-agent-agm-belief-revision","logic-primitive-recursion-time-bound-characterization","logic-shared-history-ultrametric-world-similarity","logic-simplicial-models-distributed-knowledge","logic-strategic-ability-dynamic-action-grants","logic-temporal-deontic-stit-logic","logic-type-system-polynomial-time-characterization"]);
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
  it.each([["logic-strategic-ability-dynamic-action-grants", strategicAbilityDynamicActionGrantsSession] as const, ["logic-multi-agent-agm-belief-revision", multiAgentAgmBeliefRevisionSession] as const, ["logic-simplicial-models-distributed-knowledge", simplicialModelsDistributedKnowledgeSession] as const, ["logic-imperfect-information-as-hyperproperty", imperfectInformationAsHyperpropertySession] as const, ["logic-graded-modal-types-erasure", gradedModalTypesErasureSession] as const, ["logic-type-system-polynomial-time-characterization", typeSystemPolynomialTimeCharacterizationSession] as const, ["logic-primitive-recursion-time-bound-characterization", primitiveRecursionTimeBoundCharacterizationSession] as const, ["logic-computable-inductive-logic-limits", computableInductiveLogicLimitsSession] as const, ["logic-shared-history-ultrametric-world-similarity", sharedHistoryUltrametricWorldSimilaritySession] as const, ["logic-temporal-deontic-stit-logic", temporalDeonticStitLogicSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
