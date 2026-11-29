/**
 * agent-systems Department — October-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { compactionSummarySourceGrounding, kvCacheLevelContextControl, harnessResourceTheory, llmCallSiteContract, dualLanguageSpecEquivalenceValidation, solvedMdpDecisionController, toolOutputTruncationFieldAttrition, observationRequirementDecisionFusion, mentionedAsInEffectConfusion, toolResultContextMisbinding, inheritedWorkAcceptanceBias, prefixDeterminedOutcomeShare, typedClaimAssuranceLedger, pausedClockEvaluationBias, memoryAblationIdentifiabilityConditions, multiToolRetrievalCompleteness, leastIntrusiveSupervisoryControl, instructionDeliveryPrecedenceFactors, skillOversightLooseningDirectives, conditionStrippedExperienceSkillPoisoning, guardSurfaceFormInvariance, crossSkillConflictReconciliation, implicitSkillRoutingCollapse, failureDerivedExperienceTransferGap } from './index.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [compactionSummarySourceGrounding, kvCacheLevelContextControl, harnessResourceTheory, llmCallSiteContract, dualLanguageSpecEquivalenceValidation, solvedMdpDecisionController, toolOutputTruncationFieldAttrition, observationRequirementDecisionFusion, mentionedAsInEffectConfusion, toolResultContextMisbinding, inheritedWorkAcceptanceBias, prefixDeterminedOutcomeShare, typedClaimAssuranceLedger, pausedClockEvaluationBias, memoryAblationIdentifiabilityConditions, multiToolRetrievalCompleteness, leastIntrusiveSupervisoryControl, instructionDeliveryPrecedenceFactors, skillOversightLooseningDirectives, conditionStrippedExperienceSkillPoisoning, guardSurfaceFormInvariance, crossSkillConflictReconciliation, implicitSkillRoutingCollapse, failureDerivedExperienceTransferGap];
const names = ["compactionSummarySourceGrounding","kvCacheLevelContextControl","harnessResourceTheory","llmCallSiteContract","dualLanguageSpecEquivalenceValidation","solvedMdpDecisionController","toolOutputTruncationFieldAttrition","observationRequirementDecisionFusion","mentionedAsInEffectConfusion","toolResultContextMisbinding","inheritedWorkAcceptanceBias","prefixDeterminedOutcomeShare","typedClaimAssuranceLedger","pausedClockEvaluationBias","memoryAblationIdentifiabilityConditions","multiToolRetrievalCompleteness","leastIntrusiveSupervisoryControl","instructionDeliveryPrecedenceFactors","skillOversightLooseningDirectives","conditionStrippedExperienceSkillPoisoning","guardSurfaceFormInvariance","crossSkillConflictReconciliation","implicitSkillRoutingCollapse","failureDerivedExperienceTransferGap"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('agent-systems Department — October-2026 arXiv concepts', () => {
  it('the cohort is exactly 24 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(24);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(24);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["agent-compaction-summary-source-grounding","agent-condition-stripped-experience-skill-poisoning","agent-cross-skill-conflict-reconciliation","agent-dual-language-spec-equivalence-validation","agent-failure-derived-experience-transfer-gap","agent-guard-surface-form-invariance","agent-harness-resource-theory","agent-implicit-skill-routing-collapse","agent-inherited-work-acceptance-bias","agent-instruction-delivery-precedence-factors","agent-kv-cache-level-context-control","agent-least-intrusive-supervisory-control","agent-llm-call-site-contract","agent-memory-ablation-identifiability-conditions","agent-mentioned-as-in-effect-confusion","agent-multi-tool-retrieval-completeness","agent-observation-requirement-decision-fusion","agent-paused-clock-evaluation-bias","agent-prefix-determined-outcome-share","agent-skill-oversight-loosening-directives","agent-solved-mdp-decision-controller","agent-tool-output-truncation-field-attrition","agent-tool-result-context-misbinding","agent-typed-claim-assurance-ledger"]);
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
