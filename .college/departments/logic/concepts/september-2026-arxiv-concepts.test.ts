/**
 * logic Department — September-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { dynamicEpistemicLogic, descriptiveComplexity, cyclicProofsInfiniteDescent, gaifmanLocalityNormalForm, guardedRecursion, godelModalEmbeddingIntuitionisticLogic, weakNormalizationOfProofs } from './index.js';
import { dynamicEpistemicLogicSession } from '../try-sessions/dynamic-epistemic-logic.js';
import { descriptiveComplexitySession } from '../try-sessions/descriptive-complexity.js';
import { cyclicProofsInfiniteDescentSession } from '../try-sessions/cyclic-proofs-infinite-descent.js';
import { gaifmanLocalityNormalFormSession } from '../try-sessions/gaifman-locality-normal-form.js';
import { guardedRecursionSession } from '../try-sessions/guarded-recursion.js';
import { godelModalEmbeddingIntuitionisticLogicSession } from '../try-sessions/godel-modal-embedding-intuitionistic-logic.js';
import { weakNormalizationOfProofsSession } from '../try-sessions/weak-normalization-of-proofs.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [dynamicEpistemicLogic, descriptiveComplexity, cyclicProofsInfiniteDescent, gaifmanLocalityNormalForm, guardedRecursion, godelModalEmbeddingIntuitionisticLogic, weakNormalizationOfProofs];
const names = ["dynamicEpistemicLogic","descriptiveComplexity","cyclicProofsInfiniteDescent","gaifmanLocalityNormalForm","guardedRecursion","godelModalEmbeddingIntuitionisticLogic","weakNormalizationOfProofs"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('logic Department — September-2026 arXiv concepts', () => {
  it('the cohort is exactly 7 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(7);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(7);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["logic-cyclic-proofs-infinite-descent","logic-descriptive-complexity","logic-dynamic-epistemic-logic","logic-gaifman-locality-normal-form","logic-godel-modal-embedding-intuitionistic-logic","logic-guarded-recursion","logic-weak-normalization-of-proofs"]);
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
  it.each([["logic-dynamic-epistemic-logic", dynamicEpistemicLogicSession] as const, ["logic-descriptive-complexity", descriptiveComplexitySession] as const, ["logic-cyclic-proofs-infinite-descent", cyclicProofsInfiniteDescentSession] as const, ["logic-gaifman-locality-normal-form", gaifmanLocalityNormalFormSession] as const, ["logic-guarded-recursion", guardedRecursionSession] as const, ["logic-godel-modal-embedding-intuitionistic-logic", godelModalEmbeddingIntuitionisticLogicSession] as const, ["logic-weak-normalization-of-proofs", weakNormalizationOfProofsSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
