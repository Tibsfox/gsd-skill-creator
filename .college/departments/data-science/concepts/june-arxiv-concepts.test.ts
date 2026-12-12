/**
 * Data-Science Department -- June-2026 arXiv concept tests.
 *
 * The 6 T1 concepts from DATA-SCIENCE-CONCEPT-SHORTLIST.md (modern inference &
 * uncertainty). Full DS-0x assertion set (fields, complexPlanePosition,
 * relationships >= 2, python+cpp+unison panels, data-science- id prefix, and
 * dept-local targetId resolution against the full barrel).
 */

import { describe, it, expect } from 'vitest';
import {
  // June-2026 arXiv cohort
  conformalPrediction,
  predictionCalibration,
  predictionPoweredInference,
  sequentialTestingByBetting,
  dSeparation,
  densityEvolution,
  // existing data-science concepts (resolution target set for data-science- refs)
  dataAssimilation4dvar,
  aiWeatherPipeline,
  semanticDrift,
  knowledgeDrift,
  driftDetection,
  compressionSpectrum,
} from './index.js';
import { causalDensityRatio } from './causal-density-ratio.js';
import { causalSdeSigmaSeparation } from './causal-sde-sigma-separation.js';
import { martingalePosteriorPredictiveResampling } from './martingale-posterior-predictive-resampling.js';
import { monteCarloTestValidity } from './monte-carlo-test-validity.js';
import { bipartiteGraphicalCausalModels } from './bipartite-graphical-causal-models.js';
import { causalEstimandsUnstructuredData } from './causal-estimands-unstructured-data.js';
import { debiasedInferenceMultipleMeasurements } from './debiased-inference-multiple-measurements.js';
import { plasmodeBenchmarkValidityLimits } from './plasmode-benchmark-validity-limits.js';
import { empiricalBayesFGModeling } from './empirical-bayes-f-g-modeling.js';
import { markovBoundaryCausalDiscovery } from './markov-boundary-causal-discovery.js';
import { anytimeValidDistributionFunctionBands } from './anytime-valid-distribution-function-bands.js';
import { instrumentalVariablePredictiveInferenceLimits } from './instrumental-variable-predictive-inference-limits.js';
import { targetTrialEstimandSpecification } from './target-trial-estimand-specification.js';
import { amortizedInferenceLearnedBayesRules } from './amortized-inference-learned-bayes-rules.js';
import { causalGraphConfidenceRegions } from './causal-graph-confidence-regions.js';
import { identificationMultiplicityTriangulation } from './identification-multiplicity-triangulation.js';
import { inducedDistributionEvaluationEstimands } from './induced-distribution-evaluation-estimands.js';
import { interferenceExposureMappingEstimands } from './interference-exposure-mapping-estimands.js';
import { conformalSetSizeInformation } from './conformal-set-size-information.js';
import { inferenceUnderPerformativity } from './inference-under-performativity.js';
import { benchmarkConvergentDiscriminantValidity } from './benchmark-convergent-discriminant-validity.js';
import { forcedResponseEmulatorValidation } from './forced-response-emulator-validation.js';
import { partialRegressionCoefficientCausalCriterion } from './partial-regression-coefficient-causal-criterion.js';
import { transductiveConformalEfficiencyBound } from './transductive-conformal-efficiency-bound.js';
import { aggregateTreatmentInterventionAmbiguity } from './aggregate-treatment-intervention-ambiguity.js';
import { blackBoxCorrectionPhaseTransition } from './black-box-correction-phase-transition.js';
import { calibrationGuaranteesNotBeliefStates } from './calibration-guarantees-not-belief-states.js';
import { competingRisksKmOverestimation } from './competing-risks-km-overestimation.js';
import { doublyRobustJudgeEvaluation } from './doubly-robust-judge-evaluation.js';
import { epistemicTransferToolRemovalEstimands } from './epistemic-transfer-tool-removal-estimands.js';
import { excursionScalingDiffusionTest } from './excursion-scaling-diffusion-test.js';
import { forgettingAsPredictiveInconsistency } from './forgetting-as-predictive-inconsistency.js';
import { fuzzyPredictionSetsEValues } from './fuzzy-prediction-sets-e-values.js';
import { guessGuidedTestOrdering } from './guess-guided-test-ordering.js';
import { imperfectDetectionOccurrenceModels } from './imperfect-detection-occurrence-models.js';
import { multiverseDecisionImportance } from './multiverse-decision-importance.js';
import { repeatedJudgmentIntraclassCorrelation } from './repeated-judgment-intraclass-correlation.js';
import { singlePredictorConformalCoverage } from './single-predictor-conformal-coverage.js';
import { specificationAgreementBand } from './specification-agreement-band.js';
import { textConfounderTreatmentLeakage } from './text-confounder-treatment-leakage.js';
import { variationalPosteriorTargetSeparation } from './variational-posterior-target-separation.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const juneConcepts: RosettaConcept[] = [
  conformalPrediction,
  predictionCalibration,
  predictionPoweredInference,
  sequentialTestingByBetting,
  dSeparation,
  densityEvolution,
];

const juneConceptNames = [
  'conformalPrediction',
  'predictionCalibration',
  'predictionPoweredInference',
  'sequentialTestingByBetting',
  'dSeparation',
  'densityEvolution',
];

// Every data-science- concept in the barrel -- the resolution target set.
const allDeptConcepts: RosettaConcept[] = [
  ...juneConcepts,
  dataAssimilation4dvar,
  aiWeatherPipeline,
  semanticDrift,
  knowledgeDrift,
  driftDetection,
  compressionSpectrum,
  causalDensityRatio,
  conformalPrediction,
  causalSdeSigmaSeparation,
  martingalePosteriorPredictiveResampling,
  monteCarloTestValidity,
  bipartiteGraphicalCausalModels,
  causalEstimandsUnstructuredData,
  debiasedInferenceMultipleMeasurements,
  plasmodeBenchmarkValidityLimits,
  empiricalBayesFGModeling,
  markovBoundaryCausalDiscovery,
  anytimeValidDistributionFunctionBands,
  instrumentalVariablePredictiveInferenceLimits,
  targetTrialEstimandSpecification,
  amortizedInferenceLearnedBayesRules,
  causalGraphConfidenceRegions,
  identificationMultiplicityTriangulation,
  inducedDistributionEvaluationEstimands,
  interferenceExposureMappingEstimands,
  conformalSetSizeInformation,
  inferenceUnderPerformativity,
  benchmarkConvergentDiscriminantValidity,
  forcedResponseEmulatorValidation,
  partialRegressionCoefficientCausalCriterion,
  transductiveConformalEfficiencyBound,
  aggregateTreatmentInterventionAmbiguity,
  blackBoxCorrectionPhaseTransition,
  calibrationGuaranteesNotBeliefStates,
  competingRisksKmOverestimation,
  doublyRobustJudgeEvaluation,
  epistemicTransferToolRemovalEstimands,
  excursionScalingDiffusionTest,
  forgettingAsPredictiveInconsistency,
  fuzzyPredictionSetsEValues,
  guessGuidedTestOrdering,
  imperfectDetectionOccurrenceModels,
  multiverseDecisionImportance,
  repeatedJudgmentIntraclassCorrelation,
  singlePredictorConformalCoverage,
  specificationAgreementBand,
  textConfounderTreatmentLeakage,
  variationalPosteriorTargetSeparation,
];

describe('Data-Science Department -- June-2026 arXiv concepts', () => {

  describe('DS-J-01: Valid RosettaConcept fields', () => {
    it.each(juneConcepts.map((c, i) => [juneConceptNames[i], c] as const))(
      '%s has non-empty id, name, domain=data-science, and description',
      (_n, c) => {
        expect(c.id).toBeTruthy();
        expect(c.name).toBeTruthy();
        expect(c.domain).toBe('data-science');
        expect(c.description.length).toBeGreaterThan(10);
      }
    );
  });

  describe('DS-J-02: complexPlanePosition validation', () => {
    it.each(juneConcepts.map((c, i) => [juneConceptNames[i], c] as const))(
      '%s complexPlanePosition magnitude and angle agree with real/imaginary',
      (_n, c) => {
        const pos = c.complexPlanePosition!;
        expect(pos).toBeDefined();
        const expectedMag = Math.sqrt(pos.real * pos.real + pos.imaginary * pos.imaginary);
        expect(pos.magnitude).toBeCloseTo(expectedMag, 5);
        const expectedAngle = Math.atan2(pos.imaginary, pos.real);
        expect(pos.angle).toBeCloseTo(expectedAngle, 5);
      }
    );
  });

  describe('DS-J-03: relationships (>= 2)', () => {
    it.each(juneConcepts.map((c, i) => [juneConceptNames[i], c] as const))(
      '%s has >= 2 relationships',
      (_n, c) => {
        expect(c.relationships.length).toBeGreaterThanOrEqual(2);
      }
    );
  });

  describe('DS-J-04: panels python + cpp + unison', () => {
    it.each(juneConcepts.map((c, i) => [juneConceptNames[i], c] as const))(
      '%s has panels.size >= 3 with python, cpp, unison',
      (_n, c) => {
        expect(c.panels.size).toBeGreaterThanOrEqual(3);
        expect(c.panels.has('python')).toBe(true);
        expect(c.panels.has('cpp')).toBe(true);
        expect(c.panels.has('unison')).toBe(true);
      }
    );
  });

  describe('DS-J-05: id prefix data-science-', () => {
    it.each(juneConcepts.map((c, i) => [juneConceptNames[i], c] as const))(
      '%s id starts with data-science-',
      (_n, c) => {
        expect(c.id.startsWith('data-science-')).toBe(true);
      }
    );
  });

  describe('DS-J-06: Dept-local targetId resolution (data-science- against full barrel)', () => {
    const deptPrefix = 'data-science-';
    const localIds = new Set(allDeptConcepts.map((c) => c.id));

    it.each(juneConcepts.map((c, i) => [juneConceptNames[i], c] as const))(
      '%s data-science- targetIds resolve within the dept',
      (_n, c) => {
        for (const rel of c.relationships) {
          if (rel.targetId.startsWith(deptPrefix)) {
            expect(localIds.has(rel.targetId)).toBe(true);
          }
          // external refs (data-*, math-*, etc.) accepted per D-13
        }
      }
    );
  });
});
