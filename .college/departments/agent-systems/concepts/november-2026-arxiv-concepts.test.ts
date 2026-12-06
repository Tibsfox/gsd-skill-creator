/**
 * agent-systems Department — November-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { sufficientStateMemoryFilter, verifiedMemoryRelease, failureHistoryContextCost, deliveredMemoryUseAudit, specificationSatisficing, inFlightCodeMetricFeedback, integrateNotSelectSelfImprovement, toolCallReturnAssumption, toolAblationOperationalPerceptualSplit, crossApiConversationPreservation, modelScaffoldVariancePartition, refutationOrientedActionVerification, knownOrderingBenchmarkAnchors, localErrorResponsePropagation, userSimulatorFidelityConfound, experienceMemoryReferenceLeakage, faultEpisodeControlReach, roleGatedFeedbackStarvation, teamSafetyResponsibilityDiffusion, referenceRelativeInjectionSecurity, refusalMessageDisclosureChannel, failureRecoverySecurityDowngrade, priorPullSkillErosion, harnessKnowledgeWeightReliabilitySplit, removedSkillReferenceLeakage, replayedCheckSkillMaintenance } from './index.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [sufficientStateMemoryFilter, verifiedMemoryRelease, failureHistoryContextCost, deliveredMemoryUseAudit, specificationSatisficing, inFlightCodeMetricFeedback, integrateNotSelectSelfImprovement, toolCallReturnAssumption, toolAblationOperationalPerceptualSplit, crossApiConversationPreservation, modelScaffoldVariancePartition, refutationOrientedActionVerification, knownOrderingBenchmarkAnchors, localErrorResponsePropagation, userSimulatorFidelityConfound, experienceMemoryReferenceLeakage, faultEpisodeControlReach, roleGatedFeedbackStarvation, teamSafetyResponsibilityDiffusion, referenceRelativeInjectionSecurity, refusalMessageDisclosureChannel, failureRecoverySecurityDowngrade, priorPullSkillErosion, harnessKnowledgeWeightReliabilitySplit, removedSkillReferenceLeakage, replayedCheckSkillMaintenance];
const names = ["sufficientStateMemoryFilter","verifiedMemoryRelease","failureHistoryContextCost","deliveredMemoryUseAudit","specificationSatisficing","inFlightCodeMetricFeedback","integrateNotSelectSelfImprovement","toolCallReturnAssumption","toolAblationOperationalPerceptualSplit","crossApiConversationPreservation","modelScaffoldVariancePartition","refutationOrientedActionVerification","knownOrderingBenchmarkAnchors","localErrorResponsePropagation","userSimulatorFidelityConfound","experienceMemoryReferenceLeakage","faultEpisodeControlReach","roleGatedFeedbackStarvation","teamSafetyResponsibilityDiffusion","referenceRelativeInjectionSecurity","refusalMessageDisclosureChannel","failureRecoverySecurityDowngrade","priorPullSkillErosion","harnessKnowledgeWeightReliabilitySplit","removedSkillReferenceLeakage","replayedCheckSkillMaintenance"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('agent-systems Department — November-2026 arXiv concepts', () => {
  it('the cohort is exactly 26 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(26);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(26);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["agent-cross-api-conversation-preservation","agent-delivered-memory-use-audit","agent-experience-memory-reference-leakage","agent-failure-history-context-cost","agent-failure-recovery-security-downgrade","agent-fault-episode-control-reach","agent-harness-knowledge-weight-reliability-split","agent-in-flight-code-metric-feedback","agent-integrate-not-select-self-improvement","agent-known-ordering-benchmark-anchors","agent-local-error-response-propagation","agent-model-scaffold-variance-partition","agent-prior-pull-skill-erosion","agent-reference-relative-injection-security","agent-refusal-message-disclosure-channel","agent-refutation-oriented-action-verification","agent-removed-skill-reference-leakage","agent-replayed-check-skill-maintenance","agent-role-gated-feedback-starvation","agent-specification-satisficing","agent-sufficient-state-memory-filter","agent-team-safety-responsibility-diffusion","agent-tool-ablation-operational-perceptual-split","agent-tool-call-return-assumption","agent-user-simulator-fidelity-confound","agent-verified-memory-release"]);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s valid fields', (_n, c) => {
    expect(c.id).toBeTruthy();
    expect(c.name).toBeTruthy();
    expect(c.domain).toBe('agent-systems');
    expect(c.description.length).toBeGreaterThan(10);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s id prefix', (_n, c) => {
    expect(c.id.startsWith('agent-')).toBe(true);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s complexPlanePosition', (_n, c) => {
    const p = c.complexPlanePosition!;
    expect(p.magnitude).toBeCloseTo(Math.sqrt(p.real * p.real + p.imaginary * p.imaginary), 5);
    expect(p.angle).toBeCloseTo(Math.atan2(p.imaginary, p.real), 5);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s relationships >= 2', (_n, c) => {
    expect(c.relationships.length).toBeGreaterThanOrEqual(2);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s panels is Map', (_n, c) => {
    expect(c.panels).toBeInstanceOf(Map);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s dept-local targetIds resolve', (_n, c) => {
    for (const rel of c.relationships) {
      if (rel.targetId.startsWith('agent-')) expect(localIds.has(rel.targetId)).toBe(true);
    }
  });
});
