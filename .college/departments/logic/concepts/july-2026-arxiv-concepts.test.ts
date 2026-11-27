/**
 * logic Department — July-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { localCompletenessAbstractInterpretation, justificationLogic, algorithmicInformationConservation } from './index.js';
import { localCompletenessAbstractInterpretationSession } from '../try-sessions/local-completeness-abstract-interpretation.js';
import { justificationLogicSession } from '../try-sessions/justification-logic.js';
import { algorithmicInformationConservationSession } from '../try-sessions/algorithmic-information-conservation.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [localCompletenessAbstractInterpretation, justificationLogic, algorithmicInformationConservation];
const names = ["localCompletenessAbstractInterpretation","justificationLogic","algorithmicInformationConservation"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('logic Department — July-2026 arXiv concepts', () => {
  it('the cohort is exactly 3 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(3);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(3);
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
  it.each([["logic-local-completeness-abstract-interpretation", localCompletenessAbstractInterpretationSession] as const, ["logic-justification-logic", justificationLogicSession] as const, ["logic-algorithmic-information-conservation", algorithmicInformationConservationSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
