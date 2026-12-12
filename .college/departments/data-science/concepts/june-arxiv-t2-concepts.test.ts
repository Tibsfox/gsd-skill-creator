/**
 * data-science Department -- June-2026 arXiv T2 concept tests.
 *
 * Heavy-convention T2 concepts (populated python/cpp/unison panels + try-sessions).
 * Assertions: valid fields + domain, complexPlanePosition, relationships >= 2,
 * three panels, id prefix data-science-, and dept-local targetId resolution
 * (cross-dept / foundational refs accepted).
 */

import { describe, it, expect } from 'vitest';
import {
  causalDensityRatio,
  epistemicAleatoricUncertainty,
  // existing barrel concepts as resolution targets
  dataAssimilation4dvar,
  aiWeatherPipeline,
  semanticDrift,
  knowledgeDrift,
  driftDetection,
  compressionSpectrum,
  conformalPrediction,
  predictionCalibration,
  predictionPoweredInference,
  sequentialTestingByBetting,
  dSeparation,
  densityEvolution,
} from './index.js';
import { causalDensityRatio } from './causal-density-ratio.js';
import { decisionInducedUncertaintyMeasures } from './decision-induced-uncertainty-measures.js';
import { invalidInstrumentPluralityIdentification } from './invalid-instrument-plurality-identification.js';
import { causalEstimandsUnstructuredData } from './causal-estimands-unstructured-data.js';
import { causalVarianceDecomposition } from './causal-variance-decomposition.js';
import { debiasedInferenceMultipleMeasurements } from './debiased-inference-multiple-measurements.js';
import { probabilitiesOfCausationBounds } from './probabilities-of-causation-bounds.js';
import { bayesianOptimalExperimentalDesign } from './bayesian-optimal-experimental-design.js';
import { dynamicTreatmentRegimeSharpBounds } from './dynamic-treatment-regime-sharp-bounds.js';
import { markovBoundaryCausalDiscovery } from './markov-boundary-causal-discovery.js';
import { parallelTrendsSensitivityAnalysis } from './parallel-trends-sensitivity-analysis.js';
import { proximalCausalInferenceBridgeFunctions } from './proximal-causal-inference-bridge-functions.js';
import { anytimeValidDistributionFunctionBands } from './anytime-valid-distribution-function-bands.js';
import { extremeValueCausalIdentification } from './extreme-value-causal-identification.js';
import { instrumentalVariablePredictiveInferenceLimits } from './instrumental-variable-predictive-inference-limits.js';
import { targetTrialEstimandSpecification } from './target-trial-estimand-specification.js';
import { causalGraphConfidenceRegions } from './causal-graph-confidence-regions.js';
import { causalTailCoefficientAncestry } from './causal-tail-coefficient-ancestry.js';
import { identificationMultiplicityTriangulation } from './identification-multiplicity-triangulation.js';
import { inducedDistributionEvaluationEstimands } from './induced-distribution-evaluation-estimands.js';
import { interferenceExposureMappingEstimands } from './interference-exposure-mapping-estimands.js';
import { interventionalMediationEffects } from './interventional-mediation-effects.js';
import { supportRestrictionJointOutcomeIdentification } from './support-restriction-joint-outcome-identification.js';
import { conformalSetSizeInformation } from './conformal-set-size-information.js';
import { inferenceUnderPerformativity } from './inference-under-performativity.js';
import { epistemicPotencyExperimentSelection } from './epistemic-potency-experiment-selection.js';
import { epistemicUncertaintyRegretEvaluation } from './epistemic-uncertainty-regret-evaluation.js';
import { forcedResponseEmulatorValidation } from './forced-response-emulator-validation.js';
import { generalizabilityTheoryBenchmarkReliability } from './generalizability-theory-benchmark-reliability.js';
import { partialRegressionCoefficientCausalCriterion } from './partial-regression-coefficient-causal-criterion.js';
import { transductiveConformalEfficiencyBound } from './transductive-conformal-efficiency-bound.js';
import { bestOfNTailCompetition } from './best-of-n-tail-competition.js';
import { blackBoxCorrectionPhaseTransition } from './black-box-correction-phase-transition.js';
import { calibrationGuaranteesNotBeliefStates } from './calibration-guarantees-not-belief-states.js';
import { causalSpecificityConfoundingTest } from './causal-specificity-confounding-test.js';
import { competingRisksKmOverestimation } from './competing-risks-km-overestimation.js';
import { conditionalMeanBarrier } from './conditional-mean-barrier.js';
import { doublyRobustJudgeEvaluation } from './doubly-robust-judge-evaluation.js';
import { epistemicTransferToolRemovalEstimands } from './epistemic-transfer-tool-removal-estimands.js';
import { fuzzyPredictionSetsEValues } from './fuzzy-prediction-sets-e-values.js';
import { guessGuidedTestOrdering } from './guess-guided-test-ordering.js';
import { imperfectDetectionOccurrenceModels } from './imperfect-detection-occurrence-models.js';
import { judgeAgreementMeasurementProtocol } from './judge-agreement-measurement-protocol.js';
import { multiverseDecisionImportance } from './multiverse-decision-importance.js';
import { overlapObstructionHypothesisTestability } from './overlap-obstruction-hypothesis-testability.js';
import { partialInformationDecompositionLimits } from './partial-information-decomposition-limits.js';
import { repeatedJudgmentIntraclassCorrelation } from './repeated-judgment-intraclass-correlation.js';
import { singlePredictorConformalCoverage } from './single-predictor-conformal-coverage.js';
import { specificationAgreementBand } from './specification-agreement-band.js';
import { subjectiveNoiseAgreementCeiling } from './subjective-noise-agreement-ceiling.js';
import { ternaryTestsPartialIdentification } from './ternary-tests-partial-identification.js';
import { textConfounderTreatmentLeakage } from './text-confounder-treatment-leakage.js';
import { variationalPosteriorTargetSeparation } from './variational-posterior-target-separation.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const t2Concepts: RosettaConcept[] = [
  causalDensityRatio,
  epistemicAleatoricUncertainty,
];
const t2ConceptNames = [
  'causalDensityRatio',
  'epistemicAleatoricUncertainty',
];
const allDeptConcepts: RosettaConcept[] = [
  ...t2Concepts,
  dataAssimilation4dvar,
  aiWeatherPipeline,
  semanticDrift,
  knowledgeDrift,
  driftDetection,
  compressionSpectrum,
  conformalPrediction,
  predictionCalibration,
  predictionPoweredInference,
  sequentialTestingByBetting,
  dSeparation,
  densityEvolution,
  causalDensityRatio,
  decisionInducedUncertaintyMeasures,
  invalidInstrumentPluralityIdentification,
  causalEstimandsUnstructuredData,
  causalVarianceDecomposition,
  debiasedInferenceMultipleMeasurements,
  probabilitiesOfCausationBounds,
  bayesianOptimalExperimentalDesign,
  dynamicTreatmentRegimeSharpBounds,
  markovBoundaryCausalDiscovery,
  parallelTrendsSensitivityAnalysis,
  proximalCausalInferenceBridgeFunctions,
  anytimeValidDistributionFunctionBands,
  extremeValueCausalIdentification,
  instrumentalVariablePredictiveInferenceLimits,
  targetTrialEstimandSpecification,
  causalGraphConfidenceRegions,
  causalTailCoefficientAncestry,
  identificationMultiplicityTriangulation,
  inducedDistributionEvaluationEstimands,
  interferenceExposureMappingEstimands,
  interventionalMediationEffects,
  supportRestrictionJointOutcomeIdentification,
  conformalSetSizeInformation,
  inferenceUnderPerformativity,
  epistemicPotencyExperimentSelection,
  epistemicUncertaintyRegretEvaluation,
  forcedResponseEmulatorValidation,
  generalizabilityTheoryBenchmarkReliability,
  partialRegressionCoefficientCausalCriterion,
  transductiveConformalEfficiencyBound,
  bestOfNTailCompetition,
  blackBoxCorrectionPhaseTransition,
  calibrationGuaranteesNotBeliefStates,
  causalSpecificityConfoundingTest,
  competingRisksKmOverestimation,
  conditionalMeanBarrier,
  doublyRobustJudgeEvaluation,
  epistemicTransferToolRemovalEstimands,
  fuzzyPredictionSetsEValues,
  guessGuidedTestOrdering,
  imperfectDetectionOccurrenceModels,
  judgeAgreementMeasurementProtocol,
  multiverseDecisionImportance,
  overlapObstructionHypothesisTestability,
  partialInformationDecompositionLimits,
  repeatedJudgmentIntraclassCorrelation,
  singlePredictorConformalCoverage,
  specificationAgreementBand,
  subjectiveNoiseAgreementCeiling,
  ternaryTestsPartialIdentification,
  textConfounderTreatmentLeakage,
  variationalPosteriorTargetSeparation,
];

describe('data-science Department -- June-2026 arXiv T2 concepts', () => {
  describe('T2-01: Valid fields + domain', () => {
    it.each(t2Concepts.map((c, i) => [t2ConceptNames[i], c] as const))(
      '%s has id, name, domain=data-science, description', (_n, c) => {
        expect(c.id).toBeTruthy();
        expect(c.name).toBeTruthy();
        expect(c.domain).toBe('data-science');
        expect(c.description.length).toBeGreaterThan(10);
      });
  });
  describe('T2-02: complexPlanePosition', () => {
    it.each(t2Concepts.map((c, i) => [t2ConceptNames[i], c] as const))(
      '%s magnitude and angle agree', (_n, c) => {
        const p = c.complexPlanePosition!;
        expect(p.magnitude).toBeCloseTo(Math.sqrt(p.real * p.real + p.imaginary * p.imaginary), 5);
        expect(p.angle).toBeCloseTo(Math.atan2(p.imaginary, p.real), 5);
      });
  });
  describe('T2-03: relationships (>= 2)', () => {
    it.each(t2Concepts.map((c, i) => [t2ConceptNames[i], c] as const))(
      '%s has >= 2 relationships', (_n, c) => {
        expect(c.relationships.length).toBeGreaterThanOrEqual(2);
      });
  });
  describe('T2-04: panels python + cpp + unison', () => {
    it.each(t2Concepts.map((c, i) => [t2ConceptNames[i], c] as const))(
      '%s panels.size >= 3 with python, cpp, unison', (_n, c) => {
        expect(c.panels.size).toBeGreaterThanOrEqual(3);
        expect(c.panels.has('python')).toBe(true);
        expect(c.panels.has('cpp')).toBe(true);
        expect(c.panels.has('unison')).toBe(true);
      });
  });
  describe('T2-05: id prefix data-science-', () => {
    it.each(t2Concepts.map((c, i) => [t2ConceptNames[i], c] as const))(
      '%s id starts with data-science-', (_n, c) => {
        expect(c.id.startsWith('data-science-')).toBe(true);
      });
  });
  describe('T2-06: Dept-local targetId resolution', () => {
    const deptPrefix = 'data-science-';
    const localIds = new Set(allDeptConcepts.map((c) => c.id));
    it.each(t2Concepts.map((c, i) => [t2ConceptNames[i], c] as const))(
      '%s data-science- targetIds resolve', (_n, c) => {
        for (const rel of c.relationships) {
          if (rel.targetId.startsWith(deptPrefix)) {
            expect(localIds.has(rel.targetId)).toBe(true);
          }
        }
      });
  });
});
