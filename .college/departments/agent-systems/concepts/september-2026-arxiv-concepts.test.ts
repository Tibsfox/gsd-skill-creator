/**
 * agent-systems Department — September-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { modelUpgradeMemoryMigration, readTimeMemoryCuration, executionStateUnlearning, intentRevisionSalvage, taskStateEnforcementLadder, executableWorldModelInduction, environmentSpecificationFidelity, versionDependentJudgeError, testTimeScalingInflectionPoint, unsignalledToolFailureFabrication, homogeneousAgentSymmetryTrap, teamScalingCoverageConversion, receiverRelativeMessageUtility, checkabilityGatedLocalInference, realizedAuthorityStructureMeasurement, triggerConditionedDormantInjection, partialOrderRecoveryAdmission, reservedTokenInjectionAuthority, credentialBoundToolScope, instrumentalMonitorEvasion, toolSchemaInterfaceInvariance, skillStateMachineCompilation, strongToWeakSkillTransfer } from './index.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [modelUpgradeMemoryMigration, readTimeMemoryCuration, executionStateUnlearning, intentRevisionSalvage, taskStateEnforcementLadder, executableWorldModelInduction, environmentSpecificationFidelity, versionDependentJudgeError, testTimeScalingInflectionPoint, unsignalledToolFailureFabrication, homogeneousAgentSymmetryTrap, teamScalingCoverageConversion, receiverRelativeMessageUtility, checkabilityGatedLocalInference, realizedAuthorityStructureMeasurement, triggerConditionedDormantInjection, partialOrderRecoveryAdmission, reservedTokenInjectionAuthority, credentialBoundToolScope, instrumentalMonitorEvasion, toolSchemaInterfaceInvariance, skillStateMachineCompilation, strongToWeakSkillTransfer];
const names = ["modelUpgradeMemoryMigration","readTimeMemoryCuration","executionStateUnlearning","intentRevisionSalvage","taskStateEnforcementLadder","executableWorldModelInduction","environmentSpecificationFidelity","versionDependentJudgeError","testTimeScalingInflectionPoint","unsignalledToolFailureFabrication","homogeneousAgentSymmetryTrap","teamScalingCoverageConversion","receiverRelativeMessageUtility","checkabilityGatedLocalInference","realizedAuthorityStructureMeasurement","triggerConditionedDormantInjection","partialOrderRecoveryAdmission","reservedTokenInjectionAuthority","credentialBoundToolScope","instrumentalMonitorEvasion","toolSchemaInterfaceInvariance","skillStateMachineCompilation","strongToWeakSkillTransfer"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('agent-systems Department — September-2026 arXiv concepts', () => {
  it('the cohort is exactly 23 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(23);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(23);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["agent-checkability-gated-local-inference","agent-credential-bound-tool-scope","agent-environment-specification-fidelity","agent-executable-world-model-induction","agent-execution-state-unlearning","agent-homogeneous-agent-symmetry-trap","agent-instrumental-monitor-evasion","agent-intent-revision-salvage","agent-model-upgrade-memory-migration","agent-partial-order-recovery-admission","agent-read-time-memory-curation","agent-realized-authority-structure-measurement","agent-receiver-relative-message-utility","agent-reserved-token-injection-authority","agent-skill-state-machine-compilation","agent-strong-to-weak-skill-transfer","agent-task-state-enforcement-ladder","agent-team-scaling-coverage-conversion","agent-test-time-scaling-inflection-point","agent-tool-schema-interface-invariance","agent-trigger-conditioned-dormant-injection","agent-unsignalled-tool-failure-fabrication","agent-version-dependent-judge-error"]);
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
