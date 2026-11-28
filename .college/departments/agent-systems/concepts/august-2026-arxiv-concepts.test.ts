/**
 * agent-systems Department — August-2026 arXiv scan concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { memoryAuthorityCollapse, strategyLockIn, intraSkillShapleyValuation, correlatedFailureReliabilityComposition, judgePanelRoleAllocation, traceCorpusBehaviorAutomaton, geometricHorizonReliabilityDecay, canaryToolProbes, incentiveCompatibleTaskMarket, modelHandoffTax, behavioralSkillReconstruction, skillResourceAmplificationAttack, taintTriggeredCapabilityConfinement, actionChannelModelIdentityAudit, harnessInstructionPrivilegeEscalation, revokedSkillResurrection, coverageConstrainedSkillFactoring, silentSkillStaleness, skillLineageContamination, skillSelectionCreditStarvation, instructionFileCatastrophicRemembering } from './index.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [memoryAuthorityCollapse, strategyLockIn, intraSkillShapleyValuation, correlatedFailureReliabilityComposition, judgePanelRoleAllocation, traceCorpusBehaviorAutomaton, geometricHorizonReliabilityDecay, canaryToolProbes, incentiveCompatibleTaskMarket, modelHandoffTax, behavioralSkillReconstruction, skillResourceAmplificationAttack, taintTriggeredCapabilityConfinement, actionChannelModelIdentityAudit, harnessInstructionPrivilegeEscalation, revokedSkillResurrection, coverageConstrainedSkillFactoring, silentSkillStaleness, skillLineageContamination, skillSelectionCreditStarvation, instructionFileCatastrophicRemembering];
const names = ["memoryAuthorityCollapse","strategyLockIn","intraSkillShapleyValuation","correlatedFailureReliabilityComposition","judgePanelRoleAllocation","traceCorpusBehaviorAutomaton","geometricHorizonReliabilityDecay","canaryToolProbes","incentiveCompatibleTaskMarket","modelHandoffTax","behavioralSkillReconstruction","skillResourceAmplificationAttack","taintTriggeredCapabilityConfinement","actionChannelModelIdentityAudit","harnessInstructionPrivilegeEscalation","revokedSkillResurrection","coverageConstrainedSkillFactoring","silentSkillStaleness","skillLineageContamination","skillSelectionCreditStarvation","instructionFileCatastrophicRemembering"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('agent-systems Department — August-2026 arXiv scan concepts', () => {
  it('the cohort is exactly 21 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(21);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(21);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["agent-action-channel-model-identity-audit","agent-behavioral-skill-reconstruction","agent-canary-tool-probes","agent-correlated-failure-reliability-composition","agent-coverage-constrained-skill-factoring","agent-geometric-horizon-reliability-decay","agent-harness-instruction-privilege-escalation","agent-incentive-compatible-task-market","agent-instruction-file-catastrophic-remembering","agent-intra-skill-shapley-valuation","agent-judge-panel-role-allocation","agent-memory-authority-collapse","agent-model-handoff-tax","agent-revoked-skill-resurrection","agent-silent-skill-staleness","agent-skill-lineage-contamination","agent-skill-resource-amplification-attack","agent-skill-selection-credit-starvation","agent-strategy-lock-in","agent-taint-triggered-capability-confinement","agent-trace-corpus-behavior-automaton"]);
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
