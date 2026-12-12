/**
 * logic Department — arXiv 18-month scan 3 2025-2026 concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { monotonicityCoordinationCriterion, projectibilityInferenceChainAudit, formalizationProofTransferGap, gradedKnowledgeOfStrategies, infinitesimalTimestepTemporalVerification, aggregateLogicConcentrationMetaTheorem, abstentionCoverageInseparabilityTradeoff, normalizedKernelNonAssociativity, universalTotalLanguageRecognizabilityLimit, linearRegimeIntensionalSemantics, vagueKnowledgeNontransitiveIndistinguishability, computationAsSystemMachineMap, beliefVersusReasoningDepth } from './index.js';
import { monotonicityCoordinationCriterionSession } from '../try-sessions/monotonicity-coordination-criterion.js';
import { projectibilityInferenceChainAuditSession } from '../try-sessions/projectibility-inference-chain-audit.js';
import { formalizationProofTransferGapSession } from '../try-sessions/formalization-proof-transfer-gap.js';
import { gradedKnowledgeOfStrategiesSession } from '../try-sessions/graded-knowledge-of-strategies.js';
import { infinitesimalTimestepTemporalVerificationSession } from '../try-sessions/infinitesimal-timestep-temporal-verification.js';
import { aggregateLogicConcentrationMetaTheoremSession } from '../try-sessions/aggregate-logic-concentration-meta-theorem.js';
import { abstentionCoverageInseparabilityTradeoffSession } from '../try-sessions/abstention-coverage-inseparability-tradeoff.js';
import { normalizedKernelNonAssociativitySession } from '../try-sessions/normalized-kernel-non-associativity.js';
import { universalTotalLanguageRecognizabilityLimitSession } from '../try-sessions/universal-total-language-recognizability-limit.js';
import { linearRegimeIntensionalSemanticsSession } from '../try-sessions/linear-regime-intensional-semantics.js';
import { vagueKnowledgeNontransitiveIndistinguishabilitySession } from '../try-sessions/vague-knowledge-nontransitive-indistinguishability.js';
import { computationAsSystemMachineMapSession } from '../try-sessions/computation-as-system-machine-map.js';
import { beliefVersusReasoningDepthSession } from '../try-sessions/belief-versus-reasoning-depth.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [monotonicityCoordinationCriterion, projectibilityInferenceChainAudit, formalizationProofTransferGap, gradedKnowledgeOfStrategies, infinitesimalTimestepTemporalVerification, aggregateLogicConcentrationMetaTheorem, abstentionCoverageInseparabilityTradeoff, normalizedKernelNonAssociativity, universalTotalLanguageRecognizabilityLimit, linearRegimeIntensionalSemantics, vagueKnowledgeNontransitiveIndistinguishability, computationAsSystemMachineMap, beliefVersusReasoningDepth];
const names = ["monotonicityCoordinationCriterion","projectibilityInferenceChainAudit","formalizationProofTransferGap","gradedKnowledgeOfStrategies","infinitesimalTimestepTemporalVerification","aggregateLogicConcentrationMetaTheorem","abstentionCoverageInseparabilityTradeoff","normalizedKernelNonAssociativity","universalTotalLanguageRecognizabilityLimit","linearRegimeIntensionalSemantics","vagueKnowledgeNontransitiveIndistinguishability","computationAsSystemMachineMap","beliefVersusReasoningDepth"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('logic Department — arXiv 18-month scan 3 2025-2026 concepts', () => {
  it('the cohort is exactly 13 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(13);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(13);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["logic-abstention-coverage-inseparability-tradeoff","logic-aggregate-logic-concentration-meta-theorem","logic-belief-versus-reasoning-depth","logic-computation-as-system-machine-map","logic-formalization-proof-transfer-gap","logic-graded-knowledge-of-strategies","logic-infinitesimal-timestep-temporal-verification","logic-linear-regime-intensional-semantics","logic-monotonicity-coordination-criterion","logic-normalized-kernel-non-associativity","logic-projectibility-inference-chain-audit","logic-universal-total-language-recognizability-limit","logic-vague-knowledge-nontransitive-indistinguishability"]);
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
  it.each([["logic-monotonicity-coordination-criterion", monotonicityCoordinationCriterionSession] as const, ["logic-projectibility-inference-chain-audit", projectibilityInferenceChainAuditSession] as const, ["logic-formalization-proof-transfer-gap", formalizationProofTransferGapSession] as const, ["logic-graded-knowledge-of-strategies", gradedKnowledgeOfStrategiesSession] as const, ["logic-infinitesimal-timestep-temporal-verification", infinitesimalTimestepTemporalVerificationSession] as const, ["logic-aggregate-logic-concentration-meta-theorem", aggregateLogicConcentrationMetaTheoremSession] as const, ["logic-abstention-coverage-inseparability-tradeoff", abstentionCoverageInseparabilityTradeoffSession] as const, ["logic-normalized-kernel-non-associativity", normalizedKernelNonAssociativitySession] as const, ["logic-universal-total-language-recognizability-limit", universalTotalLanguageRecognizabilityLimitSession] as const, ["logic-linear-regime-intensional-semantics", linearRegimeIntensionalSemanticsSession] as const, ["logic-vague-knowledge-nontransitive-indistinguishability", vagueKnowledgeNontransitiveIndistinguishabilitySession] as const, ["logic-computation-as-system-machine-map", computationAsSystemMachineMapSession] as const, ["logic-belief-versus-reasoning-depth", beliefVersusReasoningDepthSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
