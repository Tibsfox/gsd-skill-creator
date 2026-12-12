/**
 * agent-systems Department — arXiv 18-month scan 3 2025-2026 concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { retrievalLevelPositivityViolation, rereadRevertAmbiguity, memoryBudgetHysteresis, reasoningContractionChangeDetection, actionOutcomeBindingGap, productLevelWorldModel, searchProvenanceHypergraph, causePreservingFailureReplication, artifactSourceOriginAsymmetry, renderMatchedMemoryEvaluation, reproductionPathUnderspecification, pressureFieldStigmergicCoordination, verificationDiscountTrustMeasure, integrationBottleneckCoordinationCascades, causalAbstractionCollectiveAgency, workDivisionAsMessage, teamSizeBandwidthExpressivityBounds, kantianEquilibriumUniversalization, institutionalGovernanceGraph, additiveProvenancePenaltyDilemma } from './index.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [retrievalLevelPositivityViolation, rereadRevertAmbiguity, memoryBudgetHysteresis, reasoningContractionChangeDetection, actionOutcomeBindingGap, productLevelWorldModel, searchProvenanceHypergraph, causePreservingFailureReplication, artifactSourceOriginAsymmetry, renderMatchedMemoryEvaluation, reproductionPathUnderspecification, pressureFieldStigmergicCoordination, verificationDiscountTrustMeasure, integrationBottleneckCoordinationCascades, causalAbstractionCollectiveAgency, workDivisionAsMessage, teamSizeBandwidthExpressivityBounds, kantianEquilibriumUniversalization, institutionalGovernanceGraph, additiveProvenancePenaltyDilemma];
const names = ["retrievalLevelPositivityViolation","rereadRevertAmbiguity","memoryBudgetHysteresis","reasoningContractionChangeDetection","actionOutcomeBindingGap","productLevelWorldModel","searchProvenanceHypergraph","causePreservingFailureReplication","artifactSourceOriginAsymmetry","renderMatchedMemoryEvaluation","reproductionPathUnderspecification","pressureFieldStigmergicCoordination","verificationDiscountTrustMeasure","integrationBottleneckCoordinationCascades","causalAbstractionCollectiveAgency","workDivisionAsMessage","teamSizeBandwidthExpressivityBounds","kantianEquilibriumUniversalization","institutionalGovernanceGraph","additiveProvenancePenaltyDilemma"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('agent-systems Department — arXiv 18-month scan 3 2025-2026 concepts', () => {
  it('the cohort is exactly 20 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(20);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(20);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["agent-action-outcome-binding-gap","agent-additive-provenance-penalty-dilemma","agent-artifact-source-origin-asymmetry","agent-causal-abstraction-collective-agency","agent-cause-preserving-failure-replication","agent-institutional-governance-graph","agent-integration-bottleneck-coordination-cascades","agent-kantian-equilibrium-universalization","agent-memory-budget-hysteresis","agent-pressure-field-stigmergic-coordination","agent-product-level-world-model","agent-reasoning-contraction-change-detection","agent-render-matched-memory-evaluation","agent-reproduction-path-underspecification","agent-reread-revert-ambiguity","agent-retrieval-level-positivity-violation","agent-search-provenance-hypergraph","agent-team-size-bandwidth-expressivity-bounds","agent-verification-discount-trust-measure","agent-work-division-as-message"]);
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
