/**
 * mathematics Department -- June-2026 arXiv T2 concept tests.
 *
 * Heavy-convention T2 concepts (populated python/cpp/lisp panels + try-sessions).
 * Assertions: valid fields + domain, complexPlanePosition, relationships >= 2,
 * three panels, id prefix math-, and dept-local targetId resolution
 * (cross-dept / foundational refs accepted).
 */

import { describe, it, expect } from 'vitest';
import {
  bregmanProjection,
  cayleyGraphFourierEmbedding,
  chipFiringGraphRiemannRoch,
  discreteNodalDomains,
  equilateralDimension,
  functorialDynamicsSemantics,
  geometricGraphManifoldRecovery,
  measureQuantization,
  tailIntegralMomentRepresentation,
  wassersteinGradientFlowLangevin,
  // existing barrel concepts as resolution targets
  exponentialDecay,
  trigFunctions,
  complexNumbers,
  eulerFormula,
  ratiosProportions,
  logarithmicScales,
  fractalGeometry,
  solitons,
  blowUpDynamics,
  scaleCriticalEquations,
  erdosProblemIndex,
  millenniumProblemCatalogue,
  coherentFunctor,
  ollivierRicciCurvature,
  hourglassPersistence,
  tonnetzLattice,
  optimalTransport,
  perronFrobeniusCentrality,
  aperiodicWangTiles,
  bakryEmeryCurvatureDimension,
  informationGeometry,
  dualSpaceInterpolation,
  transformUncertaintyPrinciple,
} from './index.js';
import { geometricGraphManifoldRecovery } from './geometric-graph-manifold-recovery.js';
import { bregmanProjection } from './bregman-projection.js';
import { cayleyGraphFourierEmbedding } from './cayley-graph-fourier-embedding.js';
import { combinatorialDiscrepancy } from './combinatorial-discrepancy.js';
import { bernsteinFunctionsHausdorffSequences } from './bernstein-functions-hausdorff-sequences.js';
import { complexStepHarmonicReconstruction } from './complex-step-harmonic-reconstruction.js';
import { discreteConvexAnalysis } from './discrete-convex-analysis.js';
import { equivariantHopfWaveSelection } from './equivariant-hopf-wave-selection.js';
import { gromovWassersteinSubmetryChain } from './gromov-wasserstein-submetry-chain.js';
import { metricDimensionEntropyBound } from './metric-dimension-entropy-bound.js';
import { chordalDistanceMatrixCompletion } from './chordal-distance-matrix-completion.js';
import { deloneSetBoundedDisplacementEquivalence } from './delone-set-bounded-displacement-equivalence.js';
import { effectiveResistanceLaplacian } from './effective-resistance-laplacian.js';
import { finslerDirectedDataEmbedding } from './finsler-directed-data-embedding.js';
import { friezeKannanSpectralRegularity } from './frieze-kannan-spectral-regularity.js';
import { genericChainingMajorizingMeasures } from './generic-chaining-majorizing-measures.js';
import { kemenyConstant } from './kemeny-constant.js';
import { mappedBasisApproximation } from './mapped-basis-approximation.js';
import { marchenkoPasturLaw } from './marchenko-pastur-law.js';
import { perfectColoringsEquitablePartitions } from './perfect-colorings-equitable-partitions.js';
import { trickleDownSpectralGap } from './trickle-down-spectral-gap.js';
import { frechetBarycentersCatKappaSpaces } from './frechet-barycenters-cat-kappa-spaces.js';
import { generalizedSpectrumGraphDetermination } from './generalized-spectrum-graph-determination.js';
import { hamiltonianLargeDeviationsQuasipotential } from './hamiltonian-large-deviations-quasipotential.js';
import { kurdykaLojasiewiczConvergenceAnalysis } from './kurdyka-lojasiewicz-convergence-analysis.js';
import { markovChainTreeTheorem } from './markov-chain-tree-theorem.js';
import { quantitativeGammaConvergence } from './quantitative-gamma-convergence.js';
import { resolventMoreauAlgorithmDuality } from './resolvent-moreau-algorithm-duality.js';
import { stoneDualityRelationalExtension } from './stone-duality-relational-extension.js';
import { brownMeasureFreeProbability } from './brown-measure-free-probability.js';
import { gaussianSmallBallProbabilities } from './gaussian-small-ball-probabilities.js';
import { permutonsPermutationLimits } from './permutons-permutation-limits.js';
import { poincareLogSobolevFunctionalInequalities } from './poincare-log-sobolev-functional-inequalities.js';
import { smoothedAnalysisContinuousOptimization } from './smoothed-analysis-continuous-optimization.js';
import { walshSystemDyadicHarmonicAnalysis } from './walsh-system-dyadic-harmonic-analysis.js';
import { multipleTimeScalesMethod } from './multiple-time-scales-method.js';
import { monotoneAllocationCriticalPayment } from './monotone-allocation-critical-payment.js';
import { gaussianComparisonExtremeEigenvalues } from './gaussian-comparison-extreme-eigenvalues.js';
import { hellingerKantorovichConeLift } from './hellinger-kantorovich-cone-lift.js';
import { laplacianModeNodeLocalization } from './laplacian-mode-node-localization.js';
import { matrixVectorQueryComplexity } from './matrix-vector-query-complexity.js';
import { paretoNashEquilibriumScalarization } from './pareto-nash-equilibrium-scalarization.js';
import { proximalRegretCorrelatedEquilibria } from './proximal-regret-correlated-equilibria.js';
import { signedGraphStructuralBalance } from './signed-graph-structural-balance.js';
import { smoothingCoverageOptimalityTradeOff } from './smoothing-coverage-optimality-trade-off.js';
import { superconcentrationChaosEquivalence } from './superconcentration-chaos-equivalence.js';
import { variationalConvexity } from './variational-convexity.js';
import { zTransformConvergenceRateAsymptotics } from './z-transform-convergence-rate-asymptotics.js';
import { biorthogonalDirectedGraphFourier } from './biorthogonal-directed-graph-fourier.js';
import { discGameLatentEmbedding } from './disc-game-latent-embedding.js';
import { essentialConvergenceRate } from './essential-convergence-rate.js';
import { sharpPropagationOfChaos } from './sharp-propagation-of-chaos.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

const t2Concepts: RosettaConcept[] = [
  bregmanProjection,
  cayleyGraphFourierEmbedding,
  chipFiringGraphRiemannRoch,
  discreteNodalDomains,
  equilateralDimension,
  functorialDynamicsSemantics,
  geometricGraphManifoldRecovery,
  measureQuantization,
  tailIntegralMomentRepresentation,
  wassersteinGradientFlowLangevin,
];
const t2ConceptNames = [
  'bregmanProjection',
  'cayleyGraphFourierEmbedding',
  'chipFiringGraphRiemannRoch',
  'discreteNodalDomains',
  'equilateralDimension',
  'functorialDynamicsSemantics',
  'geometricGraphManifoldRecovery',
  'measureQuantization',
  'tailIntegralMomentRepresentation',
  'wassersteinGradientFlowLangevin',
];
const allDeptConcepts: RosettaConcept[] = [
  ...t2Concepts,
  exponentialDecay,
  trigFunctions,
  complexNumbers,
  eulerFormula,
  ratiosProportions,
  logarithmicScales,
  fractalGeometry,
  solitons,
  blowUpDynamics,
  scaleCriticalEquations,
  erdosProblemIndex,
  millenniumProblemCatalogue,
  coherentFunctor,
  ollivierRicciCurvature,
  hourglassPersistence,
  tonnetzLattice,
  optimalTransport,
  perronFrobeniusCentrality,
  aperiodicWangTiles,
  bakryEmeryCurvatureDimension,
  informationGeometry,
  dualSpaceInterpolation,
  transformUncertaintyPrinciple,
  geometricGraphManifoldRecovery,
  bregmanProjection,
  cayleyGraphFourierEmbedding,
  combinatorialDiscrepancy,
  bernsteinFunctionsHausdorffSequences,
  complexStepHarmonicReconstruction,
  discreteConvexAnalysis,
  equivariantHopfWaveSelection,
  gromovWassersteinSubmetryChain,
  metricDimensionEntropyBound,
  chordalDistanceMatrixCompletion,
  deloneSetBoundedDisplacementEquivalence,
  effectiveResistanceLaplacian,
  finslerDirectedDataEmbedding,
  friezeKannanSpectralRegularity,
  genericChainingMajorizingMeasures,
  kemenyConstant,
  mappedBasisApproximation,
  marchenkoPasturLaw,
  perfectColoringsEquitablePartitions,
  trickleDownSpectralGap,
  frechetBarycentersCatKappaSpaces,
  generalizedSpectrumGraphDetermination,
  hamiltonianLargeDeviationsQuasipotential,
  kurdykaLojasiewiczConvergenceAnalysis,
  markovChainTreeTheorem,
  quantitativeGammaConvergence,
  resolventMoreauAlgorithmDuality,
  stoneDualityRelationalExtension,
  brownMeasureFreeProbability,
  gaussianSmallBallProbabilities,
  permutonsPermutationLimits,
  poincareLogSobolevFunctionalInequalities,
  smoothedAnalysisContinuousOptimization,
  walshSystemDyadicHarmonicAnalysis,
  multipleTimeScalesMethod,
  monotoneAllocationCriticalPayment,
  gaussianComparisonExtremeEigenvalues,
  hellingerKantorovichConeLift,
  laplacianModeNodeLocalization,
  matrixVectorQueryComplexity,
  paretoNashEquilibriumScalarization,
  proximalRegretCorrelatedEquilibria,
  signedGraphStructuralBalance,
  smoothingCoverageOptimalityTradeOff,
  superconcentrationChaosEquivalence,
  variationalConvexity,
  zTransformConvergenceRateAsymptotics,
  biorthogonalDirectedGraphFourier,
  discGameLatentEmbedding,
  essentialConvergenceRate,
  sharpPropagationOfChaos,
];

describe('mathematics Department -- June-2026 arXiv T2 concepts', () => {
  describe('T2-01: Valid fields + domain', () => {
    it.each(t2Concepts.map((c, i) => [t2ConceptNames[i], c] as const))(
      '%s has id, name, domain=mathematics, description', (_n, c) => {
        expect(c.id).toBeTruthy();
        expect(c.name).toBeTruthy();
        expect(c.domain).toBe('mathematics');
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
  describe('T2-04: panels python + cpp + lisp', () => {
    it.each(t2Concepts.map((c, i) => [t2ConceptNames[i], c] as const))(
      '%s panels.size >= 3 with python, cpp, lisp', (_n, c) => {
        expect(c.panels.size).toBeGreaterThanOrEqual(3);
        expect(c.panels.has('python')).toBe(true);
        expect(c.panels.has('cpp')).toBe(true);
        expect(c.panels.has('lisp')).toBe(true);
      });
  });
  describe('T2-05: id prefix math-', () => {
    it.each(t2Concepts.map((c, i) => [t2ConceptNames[i], c] as const))(
      '%s id starts with math-', (_n, c) => {
        expect(c.id.startsWith('math-')).toBe(true);
      });
  });
  describe('T2-06: Dept-local targetId resolution', () => {
    const deptPrefix = 'math-';
    const localIds = new Set(allDeptConcepts.map((c) => c.id));
    it.each(t2Concepts.map((c, i) => [t2ConceptNames[i], c] as const))(
      '%s math- targetIds resolve', (_n, c) => {
        for (const rel of c.relationships) {
          if (rel.targetId.startsWith(deptPrefix)) {
            expect(localIds.has(rel.targetId)).toBe(true);
          }
        }
      });
  });
});
