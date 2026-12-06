/**
 * data-science Department — November-2026 arXiv concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { inducedDistributionEvaluationEstimands, interferenceExposureMappingEstimands, identificationMultiplicityTriangulation, supportRestrictionJointOutcomeIdentification, selectiveInferencePvalueFission, confidenceDistributionLikelihoodCombination, amortizedInferenceLearnedBayesRules, causalGraphConfidenceRegions, generalizedHamiltonianMonteCarlo, interventionalMediationEffects, causalTailCoefficientAncestry } from './index.js';
import { inducedDistributionEvaluationEstimandsSession } from '../try-sessions/induced-distribution-evaluation-estimands.js';
import { interferenceExposureMappingEstimandsSession } from '../try-sessions/interference-exposure-mapping-estimands.js';
import { identificationMultiplicityTriangulationSession } from '../try-sessions/identification-multiplicity-triangulation.js';
import { supportRestrictionJointOutcomeIdentificationSession } from '../try-sessions/support-restriction-joint-outcome-identification.js';
import { selectiveInferencePvalueFissionSession } from '../try-sessions/selective-inference-pvalue-fission.js';
import { confidenceDistributionLikelihoodCombinationSession } from '../try-sessions/confidence-distribution-likelihood-combination.js';
import { amortizedInferenceLearnedBayesRulesSession } from '../try-sessions/amortized-inference-learned-bayes-rules.js';
import { causalGraphConfidenceRegionsSession } from '../try-sessions/causal-graph-confidence-regions.js';
import { generalizedHamiltonianMonteCarloSession } from '../try-sessions/generalized-hamiltonian-monte-carlo.js';
import { interventionalMediationEffectsSession } from '../try-sessions/interventional-mediation-effects.js';
import { causalTailCoefficientAncestrySession } from '../try-sessions/causal-tail-coefficient-ancestry.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [inducedDistributionEvaluationEstimands, interferenceExposureMappingEstimands, identificationMultiplicityTriangulation, supportRestrictionJointOutcomeIdentification, selectiveInferencePvalueFission, confidenceDistributionLikelihoodCombination, amortizedInferenceLearnedBayesRules, causalGraphConfidenceRegions, generalizedHamiltonianMonteCarlo, interventionalMediationEffects, causalTailCoefficientAncestry];
const names = ["inducedDistributionEvaluationEstimands","interferenceExposureMappingEstimands","identificationMultiplicityTriangulation","supportRestrictionJointOutcomeIdentification","selectiveInferencePvalueFission","confidenceDistributionLikelihoodCombination","amortizedInferenceLearnedBayesRules","causalGraphConfidenceRegions","generalizedHamiltonianMonteCarlo","interventionalMediationEffects","causalTailCoefficientAncestry"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('data-science Department — November-2026 arXiv concepts', () => {
  it('the cohort is exactly 11 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(11);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(11);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["data-science-amortized-inference-learned-bayes-rules","data-science-causal-graph-confidence-regions","data-science-causal-tail-coefficient-ancestry","data-science-confidence-distribution-likelihood-combination","data-science-generalized-hamiltonian-monte-carlo","data-science-identification-multiplicity-triangulation","data-science-induced-distribution-evaluation-estimands","data-science-interference-exposure-mapping-estimands","data-science-interventional-mediation-effects","data-science-selective-inference-pvalue-fission","data-science-support-restriction-joint-outcome-identification"]);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s valid fields', (_n, c) => {
    expect(c.id).toBeTruthy();
    expect(c.name).toBeTruthy();
    expect(c.domain).toBe('data-science');
    expect(c.description.length).toBeGreaterThan(10);
  });
  it.each(concepts.map((c, i) => [names[i], c] as const))('%s id prefix', (_n, c) => {
    expect(c.id.startsWith('data-science-')).toBe(true);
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
      if (rel.targetId.startsWith('data-science-')) expect(localIds.has(rel.targetId)).toBe(true);
    }
  });
  it.each([["data-science-induced-distribution-evaluation-estimands", inducedDistributionEvaluationEstimandsSession] as const, ["data-science-interference-exposure-mapping-estimands", interferenceExposureMappingEstimandsSession] as const, ["data-science-identification-multiplicity-triangulation", identificationMultiplicityTriangulationSession] as const, ["data-science-support-restriction-joint-outcome-identification", supportRestrictionJointOutcomeIdentificationSession] as const, ["data-science-selective-inference-pvalue-fission", selectiveInferencePvalueFissionSession] as const, ["data-science-confidence-distribution-likelihood-combination", confidenceDistributionLikelihoodCombinationSession] as const, ["data-science-amortized-inference-learned-bayes-rules", amortizedInferenceLearnedBayesRulesSession] as const, ["data-science-causal-graph-confidence-regions", causalGraphConfidenceRegionsSession] as const, ["data-science-generalized-hamiltonian-monte-carlo", generalizedHamiltonianMonteCarloSession] as const, ["data-science-interventional-mediation-effects", interventionalMediationEffectsSession] as const, ["data-science-causal-tail-coefficient-ancestry", causalTailCoefficientAncestrySession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
