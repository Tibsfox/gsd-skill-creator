/**
 * logic Department — November-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { relevantLogicVariableSharing, propositionalDynamicLogicProgramCosts, withoutLossGeneralityEquivariantExtension, canonicalProofNetsLinearLogic, formulaSizeGamesSuccinctness, omittingTypesTheorem, provabilityLogicArithmeticalCompleteness, positiveDisquotationalTruthTheory } from './index.js';
import { relevantLogicVariableSharingSession } from '../try-sessions/relevant-logic-variable-sharing.js';
import { propositionalDynamicLogicProgramCostsSession } from '../try-sessions/propositional-dynamic-logic-program-costs.js';
import { withoutLossGeneralityEquivariantExtensionSession } from '../try-sessions/without-loss-generality-equivariant-extension.js';
import { canonicalProofNetsLinearLogicSession } from '../try-sessions/canonical-proof-nets-linear-logic.js';
import { formulaSizeGamesSuccinctnessSession } from '../try-sessions/formula-size-games-succinctness.js';
import { omittingTypesTheoremSession } from '../try-sessions/omitting-types-theorem.js';
import { provabilityLogicArithmeticalCompletenessSession } from '../try-sessions/provability-logic-arithmetical-completeness.js';
import { positiveDisquotationalTruthTheorySession } from '../try-sessions/positive-disquotational-truth-theory.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [relevantLogicVariableSharing, propositionalDynamicLogicProgramCosts, withoutLossGeneralityEquivariantExtension, canonicalProofNetsLinearLogic, formulaSizeGamesSuccinctness, omittingTypesTheorem, provabilityLogicArithmeticalCompleteness, positiveDisquotationalTruthTheory];
const names = ["relevantLogicVariableSharing","propositionalDynamicLogicProgramCosts","withoutLossGeneralityEquivariantExtension","canonicalProofNetsLinearLogic","formulaSizeGamesSuccinctness","omittingTypesTheorem","provabilityLogicArithmeticalCompleteness","positiveDisquotationalTruthTheory"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('logic Department — November-2026 arXiv concepts', () => {
  it('the cohort is exactly 8 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(8);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(8);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["logic-canonical-proof-nets-linear-logic","logic-formula-size-games-succinctness","logic-omitting-types-theorem","logic-positive-disquotational-truth-theory","logic-propositional-dynamic-logic-program-costs","logic-provability-logic-arithmetical-completeness","logic-relevant-logic-variable-sharing","logic-without-loss-generality-equivariant-extension"]);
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
  it.each([["logic-relevant-logic-variable-sharing", relevantLogicVariableSharingSession] as const, ["logic-propositional-dynamic-logic-program-costs", propositionalDynamicLogicProgramCostsSession] as const, ["logic-without-loss-generality-equivariant-extension", withoutLossGeneralityEquivariantExtensionSession] as const, ["logic-canonical-proof-nets-linear-logic", canonicalProofNetsLinearLogicSession] as const, ["logic-formula-size-games-succinctness", formulaSizeGamesSuccinctnessSession] as const, ["logic-omitting-types-theorem", omittingTypesTheoremSession] as const, ["logic-provability-logic-arithmetical-completeness", provabilityLogicArithmeticalCompletenessSession] as const, ["logic-positive-disquotational-truth-theory", positiveDisquotationalTruthTheorySession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
