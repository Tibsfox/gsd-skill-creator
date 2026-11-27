/**
 * agent-systems Department — July-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { semanticEditOperatorAlgebra, environmentIndexedConstrainedDecoding, effectTypedAgentPrograms, guardedBehaviorCompilationDeopt, ragMetamorphicMutationTesting, epistemicWorkingMemory, partialProgramCompilerFeedback, underspecificationSemanticCollapse, implicitSpecificationAcquisition, generatedTestOracleIndependence, fragmentCompletionSemantics, relayInformationBottleneck, roleWiseCapacityAllocation, conformalCascadeDeferral, moduleRoleDrift, staticAgentDependencyGraph, hintChannelPrivilegeSeparation, skillCompositionSafetyFuzzing, salienceInductionAttack, skillNameHallucinationSquatting, selfCorrectionGradingBias, anchoredMetricCoEvolution, actionGradedHarmSeverity, logitExpectationVerifierScoring, calibratedActionAbstention, unboundedFeedbackLoops, cueAnchoredMemoryDelivery, programmaticMemoryQuery, budgetConditionedConsolidation, providerSideToolMemory, partitionedMemoryOverwriteShielding } from './index.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [semanticEditOperatorAlgebra, environmentIndexedConstrainedDecoding, effectTypedAgentPrograms, guardedBehaviorCompilationDeopt, ragMetamorphicMutationTesting, epistemicWorkingMemory, partialProgramCompilerFeedback, underspecificationSemanticCollapse, implicitSpecificationAcquisition, generatedTestOracleIndependence, fragmentCompletionSemantics, relayInformationBottleneck, roleWiseCapacityAllocation, conformalCascadeDeferral, moduleRoleDrift, staticAgentDependencyGraph, hintChannelPrivilegeSeparation, skillCompositionSafetyFuzzing, salienceInductionAttack, skillNameHallucinationSquatting, selfCorrectionGradingBias, anchoredMetricCoEvolution, actionGradedHarmSeverity, logitExpectationVerifierScoring, calibratedActionAbstention, unboundedFeedbackLoops, cueAnchoredMemoryDelivery, programmaticMemoryQuery, budgetConditionedConsolidation, providerSideToolMemory, partitionedMemoryOverwriteShielding];
const names = ["semanticEditOperatorAlgebra","environmentIndexedConstrainedDecoding","effectTypedAgentPrograms","guardedBehaviorCompilationDeopt","ragMetamorphicMutationTesting","epistemicWorkingMemory","partialProgramCompilerFeedback","underspecificationSemanticCollapse","implicitSpecificationAcquisition","generatedTestOracleIndependence","fragmentCompletionSemantics","relayInformationBottleneck","roleWiseCapacityAllocation","conformalCascadeDeferral","moduleRoleDrift","staticAgentDependencyGraph","hintChannelPrivilegeSeparation","skillCompositionSafetyFuzzing","salienceInductionAttack","skillNameHallucinationSquatting","selfCorrectionGradingBias","anchoredMetricCoEvolution","actionGradedHarmSeverity","logitExpectationVerifierScoring","calibratedActionAbstention","unboundedFeedbackLoops","cueAnchoredMemoryDelivery","programmaticMemoryQuery","budgetConditionedConsolidation","providerSideToolMemory","partitionedMemoryOverwriteShielding"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('agent-systems Department — July-2026 arXiv concepts', () => {
  it('the cohort is exactly 31 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(31);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(31);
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
