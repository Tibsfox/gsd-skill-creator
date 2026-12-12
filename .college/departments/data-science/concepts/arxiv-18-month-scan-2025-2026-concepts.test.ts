/**
 * data-science Department — arXiv 18-month scan 2025-2026 concept tests.
 */
import { describe, it, expect } from 'vitest';
import * as barrel from './index.js';
import { generalizabilityTheoryBenchmarkReliability, benchmarkConvergentDiscriminantValidity, learnerConfidenceAxioms, epistemicPotencyExperimentSelection, epistemicUncertaintyRegretEvaluation, transductiveConformalEfficiencyBound, eClosurePrinciple, severityProbativeTestCapacity, partialRegressionCoefficientCausalCriterion, forcedResponseEmulatorValidation, diversityMetricAxiomAudit, maximumCaliberTrajectoryInference } from './index.js';
import { generalizabilityTheoryBenchmarkReliabilitySession } from '../try-sessions/generalizability-theory-benchmark-reliability.js';
import { benchmarkConvergentDiscriminantValiditySession } from '../try-sessions/benchmark-convergent-discriminant-validity.js';
import { learnerConfidenceAxiomsSession } from '../try-sessions/learner-confidence-axioms.js';
import { epistemicPotencyExperimentSelectionSession } from '../try-sessions/epistemic-potency-experiment-selection.js';
import { epistemicUncertaintyRegretEvaluationSession } from '../try-sessions/epistemic-uncertainty-regret-evaluation.js';
import { transductiveConformalEfficiencyBoundSession } from '../try-sessions/transductive-conformal-efficiency-bound.js';
import { eClosurePrincipleSession } from '../try-sessions/e-closure-principle.js';
import { severityProbativeTestCapacitySession } from '../try-sessions/severity-probative-test-capacity.js';
import { partialRegressionCoefficientCausalCriterionSession } from '../try-sessions/partial-regression-coefficient-causal-criterion.js';
import { forcedResponseEmulatorValidationSession } from '../try-sessions/forced-response-emulator-validation.js';
import { diversityMetricAxiomAuditSession } from '../try-sessions/diversity-metric-axiom-audit.js';
import { maximumCaliberTrajectoryInferenceSession } from '../try-sessions/maximum-caliber-trajectory-inference.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const concepts: RosettaConcept[] = [generalizabilityTheoryBenchmarkReliability, benchmarkConvergentDiscriminantValidity, learnerConfidenceAxioms, epistemicPotencyExperimentSelection, epistemicUncertaintyRegretEvaluation, transductiveConformalEfficiencyBound, eClosurePrinciple, severityProbativeTestCapacity, partialRegressionCoefficientCausalCriterion, forcedResponseEmulatorValidation, diversityMetricAxiomAudit, maximumCaliberTrajectoryInference];
const names = ["generalizabilityTheoryBenchmarkReliability","benchmarkConvergentDiscriminantValidity","learnerConfidenceAxioms","epistemicPotencyExperimentSelection","epistemicUncertaintyRegretEvaluation","transductiveConformalEfficiencyBound","eClosurePrinciple","severityProbativeTestCapacity","partialRegressionCoefficientCausalCriterion","forcedResponseEmulatorValidation","diversityMetricAxiomAudit","maximumCaliberTrajectoryInference"];
const localIds = new Set(Object.values(barrel as Record<string, RosettaConcept>).map((c) => c.id));

describe('data-science Department — arXiv 18-month scan 2025-2026 concepts', () => {
  it('the cohort is exactly 12 concepts with distinct ids', () => {
    expect(concepts).toHaveLength(12);
    expect(new Set(concepts.map((c) => c.id)).size).toBe(12);
  });
  it('the cohort ids are pinned', () => {
    expect(concepts.map((c) => c.id).sort()).toEqual(["data-science-benchmark-convergent-discriminant-validity","data-science-diversity-metric-axiom-audit","data-science-e-closure-principle","data-science-epistemic-potency-experiment-selection","data-science-epistemic-uncertainty-regret-evaluation","data-science-forced-response-emulator-validation","data-science-generalizability-theory-benchmark-reliability","data-science-learner-confidence-axioms","data-science-maximum-caliber-trajectory-inference","data-science-partial-regression-coefficient-causal-criterion","data-science-severity-probative-test-capacity","data-science-transductive-conformal-efficiency-bound"]);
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
  it.each([["data-science-generalizability-theory-benchmark-reliability", generalizabilityTheoryBenchmarkReliabilitySession] as const, ["data-science-benchmark-convergent-discriminant-validity", benchmarkConvergentDiscriminantValiditySession] as const, ["data-science-learner-confidence-axioms", learnerConfidenceAxiomsSession] as const, ["data-science-epistemic-potency-experiment-selection", epistemicPotencyExperimentSelectionSession] as const, ["data-science-epistemic-uncertainty-regret-evaluation", epistemicUncertaintyRegretEvaluationSession] as const, ["data-science-transductive-conformal-efficiency-bound", transductiveConformalEfficiencyBoundSession] as const, ["data-science-e-closure-principle", eClosurePrincipleSession] as const, ["data-science-severity-probative-test-capacity", severityProbativeTestCapacitySession] as const, ["data-science-partial-regression-coefficient-causal-criterion", partialRegressionCoefficientCausalCriterionSession] as const, ["data-science-forced-response-emulator-validation", forcedResponseEmulatorValidationSession] as const, ["data-science-diversity-metric-axiom-audit", diversityMetricAxiomAuditSession] as const, ["data-science-maximum-caliber-trajectory-inference", maximumCaliberTrajectoryInferenceSession] as const])('%s try-session shape', (id, session) => {
    expect(session.id).toBe(id + '-first-steps');
    expect(session.steps.length).toBeGreaterThanOrEqual(5);
    expect(session.steps.length).toBeLessThanOrEqual(8);
    expect(session.estimatedMinutes).toBeGreaterThanOrEqual(15);
    expect(session.estimatedMinutes).toBeLessThanOrEqual(25);
    for (const step of session.steps) expect(step.conceptsExplored).toContain(id);
  });
});
