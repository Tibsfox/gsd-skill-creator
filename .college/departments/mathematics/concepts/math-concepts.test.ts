/**
 * Mathematics Department concept tests -- validates all 12 concepts have
 * required fields, valid complexPlanePosition, cross-references, and
 * correct wing assignments. Phase 679 extends to the 5 new concepts with
 * a stricter D-09 assertion set (panels.size >= 3 + dept-local targetId
 * resolution + relationships.length >= 2).
 *
 * Covers: MATH-01, MATH-03, NLF-01
 */

import { describe, it, expect } from 'vitest';
import {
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
  // Phase 744 additions (used to resolve dept-local cross-references)
  coherentFunctor,
  ollivierRicciCurvature,
  hourglassPersistence,
  tonnetzLattice,
  // June-2026 arXiv math-department pass (T1 shortlist)
  optimalTransport,
  perronFrobeniusCentrality,
  aperiodicWangTiles,
  bakryEmeryCurvatureDimension,
  informationGeometry,
  dualSpaceInterpolation,
  transformUncertaintyPrinciple,
} from './index.js';
import { geometricGraphManifoldRecovery } from './geometric-graph-manifold-recovery.js';
import { cayleyGraphFourierEmbedding } from './cayley-graph-fourier-embedding.js';
import { bregmanProjection } from './bregman-projection.js';
import { contractingTransportMaps } from './contracting-transport-maps.js';
import { perronFrobeniusFlowSemigroup } from './perron-frobenius-flow-semigroup.js';
import { polynomialSpectralProjectors } from './polynomial-spectral-projectors.js';
import { riemannianActiveSubspaces } from './riemannian-active-subspaces.js';
import { ultradiscretisationCellularAutomata } from './ultradiscretisation-cellular-automata.js';
import { complexStepHarmonicReconstruction } from './complex-step-harmonic-reconstruction.js';
import { discreteConvexAnalysis } from './discrete-convex-analysis.js';
import { equivariantHopfWaveSelection } from './equivariant-hopf-wave-selection.js';
import { gromovWassersteinSubmetryChain } from './gromov-wasserstein-submetry-chain.js';
import { sylvesterProductSpectrumReduction } from './sylvester-product-spectrum-reduction.js';
import { chordalDistanceMatrixCompletion } from './chordal-distance-matrix-completion.js';
import { deloneSetBoundedDisplacementEquivalence } from './delone-set-bounded-displacement-equivalence.js';
import { finslerDirectedDataEmbedding } from './finsler-directed-data-embedding.js';
import { kemenyConstant } from './kemeny-constant.js';
import { mappedBasisApproximation } from './mapped-basis-approximation.js';
import { marchenkoPasturLaw } from './marchenko-pastur-law.js';
import { thermodynamicFormalismBirkhoffSpectrum } from './thermodynamic-formalism-birkhoff-spectrum.js';
import { trickleDownSpectralGap } from './trickle-down-spectral-gap.js';
import { kurdykaLojasiewiczConvergenceAnalysis } from './kurdyka-lojasiewicz-convergence-analysis.js';
import { markovChainTreeTheorem } from './markov-chain-tree-theorem.js';
import { resolventMoreauAlgorithmDuality } from './resolvent-moreau-algorithm-duality.js';
import { shrinkingTargetRecurrenceDimension } from './shrinking-target-recurrence-dimension.js';
import { stoneDualityRelationalExtension } from './stone-duality-relational-extension.js';
import { brownMeasureFreeProbability } from './brown-measure-free-probability.js';
import { poincareLogSobolevFunctionalInequalities } from './poincare-log-sobolev-functional-inequalities.js';
import { smoothedAnalysisContinuousOptimization } from './smoothed-analysis-continuous-optimization.js';
import { walshSystemDyadicHarmonicAnalysis } from './walsh-system-dyadic-harmonic-analysis.js';
import { yaglomLimitsOpenDynamicalSystems } from './yaglom-limits-open-dynamical-systems.js';
import { multipleTimeScalesMethod } from './multiple-time-scales-method.js';
import { gaussianComparisonExtremeEigenvalues } from './gaussian-comparison-extreme-eigenvalues.js';
import { hellingerKantorovichConeLift } from './hellinger-kantorovich-cone-lift.js';
import { matrixVectorQueryComplexity } from './matrix-vector-query-complexity.js';
import { proximalRegretCorrelatedEquilibria } from './proximal-regret-correlated-equilibria.js';
import { smoothingCoverageOptimalityTradeOff } from './smoothing-coverage-optimality-trade-off.js';
import { superconcentrationChaosEquivalence } from './superconcentration-chaos-equivalence.js';
import { variationalConvexity } from './variational-convexity.js';
import { zTransformConvergenceRateAsymptotics } from './z-transform-convergence-rate-asymptotics.js';
import { biorthogonalDirectedGraphFourier } from './biorthogonal-directed-graph-fourier.js';
import { discGameLatentEmbedding } from './disc-game-latent-embedding.js';
import { essentialConvergenceRate } from './essential-convergence-rate.js';
import type { RosettaConcept } from '../../../rosetta-core/types.js';

// ─── All 12 Concepts ───────────────────────────────────────────────────────

const allConcepts: RosettaConcept[] = [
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
];

const conceptNames = [
  'exponentialDecay',
  'trigFunctions',
  'complexNumbers',
  'eulerFormula',
  'ratiosProportions',
  'logarithmicScales',
  'fractalGeometry',
  'solitons',
  'blowUpDynamics',
  'scaleCriticalEquations',
  'erdosProblemIndex',
  'millenniumProblemCatalogue',
];

// ─── Tests ──────────────────────────────────────────────────────────────────

describe('Mathematics Department Concepts', () => {

  describe('MATH-01: All 12 concepts have valid RosettaConcept fields', () => {
    it.each(allConcepts.map((c, i) => [conceptNames[i], c] as const))(
      '%s has non-empty id, name, domain=mathematics, and description',
      (_name, concept) => {
        expect(concept.id).toBeTruthy();
        expect(concept.name).toBeTruthy();
        expect(concept.domain).toBe('mathematics');
        expect(concept.description.length).toBeGreaterThan(10);
      }
    );
  });

  describe('MATH-03: complexPlanePosition validation', () => {
    it.each(allConcepts.map((c, i) => [conceptNames[i], c] as const))(
      '%s has valid complexPlanePosition with magnitude and angle',
      (_name, concept) => {
        expect(concept.complexPlanePosition).toBeDefined();
        const pos = concept.complexPlanePosition!;

        // Must have all four fields
        expect(typeof pos.real).toBe('number');
        expect(typeof pos.imaginary).toBe('number');
        expect(typeof pos.magnitude).toBe('number');
        expect(typeof pos.angle).toBe('number');

        // Magnitude must equal sqrt(real^2 + imaginary^2)
        const expectedMag = Math.sqrt(pos.real * pos.real + pos.imaginary * pos.imaginary);
        expect(pos.magnitude).toBeCloseTo(expectedMag, 5);

        // Angle must equal atan2(imaginary, real)
        const expectedAngle = Math.atan2(pos.imaginary, pos.real);
        expect(pos.angle).toBeCloseTo(expectedAngle, 5);
      }
    );

    it('concrete concepts have smaller theta than abstract ones', () => {
      // ratios (pi/12) should be more concrete than euler (pi/2)
      const ratiosAngle = ratiosProportions.complexPlanePosition!.angle;
      const eulerAngle = eulerFormula.complexPlanePosition!.angle;
      expect(ratiosAngle).toBeLessThan(eulerAngle);
    });
  });

  describe('Cross-references and relationships', () => {
    it.each(allConcepts.map((c, i) => [conceptNames[i], c] as const))(
      '%s has at least one relationship',
      (_name, concept) => {
        expect(concept.relationships.length).toBeGreaterThanOrEqual(1);
      }
    );

    it('at least one concept has a cross-reference to culinary arts', () => {
      const hasCulinaryRef = allConcepts.some(c =>
        c.relationships.some(r =>
          r.type === 'cross-reference' && r.targetId.includes('culinary')
        )
      );
      expect(hasCulinaryRef).toBe(true);
    });
  });

  describe('Wing coverage', () => {
    it('concepts cover all 4 wings: Algebra, Geometry, Calculus, Complex Analysis', () => {
      // ratios and logarithmic -> Algebra
      // trig -> Geometry
      // exponential decay -> Calculus
      // complex numbers, euler, fractal -> Complex Analysis
      const ids = allConcepts.map(c => c.id);
      expect(ids).toContain('math-ratios');
      expect(ids).toContain('math-logarithmic-scales');
      expect(ids).toContain('math-trig-functions');
      expect(ids).toContain('math-exponential-decay');
      expect(ids).toContain('math-complex-numbers');
      expect(ids).toContain('math-euler-formula');
      expect(ids).toContain('math-fractal-geometry');
      // Phase 679 additions
      expect(ids).toContain('math-solitons');
      expect(ids).toContain('math-blow-up-dynamics');
      expect(ids).toContain('math-scale-critical-equations');
      expect(ids).toContain('math-erdos-problem-index');
      expect(ids).toContain('math-millennium-problem-catalogue');
    });
  });

  describe('panels Map', () => {
    it.each(allConcepts.map((c, i) => [conceptNames[i], c] as const))(
      '%s has an initialized panels Map',
      (_name, concept) => {
        expect(concept.panels).toBeInstanceOf(Map);
      }
    );
  });

  describe('barrel export', () => {
    it('index.ts re-exports all 12 concepts', () => {
      expect(allConcepts).toHaveLength(12);
      // Each concept is defined (not undefined)
      for (const concept of allConcepts) {
        expect(concept).toBeDefined();
        expect(concept.id).toBeTruthy();
      }
    });
  });
});

// ─── Phase 679 — new concept assertions ────────────────────────────────────

const newConcepts: RosettaConcept[] = [
  solitons,
  blowUpDynamics,
  scaleCriticalEquations,
  erdosProblemIndex,
  millenniumProblemCatalogue,
];

const newConceptNames = [
  'solitons',
  'blowUpDynamics',
  'scaleCriticalEquations',
  'erdosProblemIndex',
  'millenniumProblemCatalogue',
];

describe('Phase 679 — new concept assertions', () => {

  describe('D-09: stricter relationship count (>= 2) on the 5 new concepts', () => {
    it.each(newConcepts.map((c, i) => [newConceptNames[i], c] as const))(
      '%s has at least 2 relationships',
      (_name, concept) => {
        expect(concept.relationships.length).toBeGreaterThanOrEqual(2);
      }
    );
  });

  describe('D-09: panels Map populated with python + cpp + lisp', () => {
    it.each(newConcepts.map((c, i) => [newConceptNames[i], c] as const))(
      '%s has panels.size >= 3 with python, cpp, lisp keys',
      (_name, concept) => {
        expect(concept.panels.size).toBeGreaterThanOrEqual(3);
        expect(concept.panels.has('python')).toBe(true);
        expect(concept.panels.has('cpp')).toBe(true);
        expect(concept.panels.has('lisp')).toBe(true);
      }
    );
  });

  describe('D-09: Dept-local targetId resolution', () => {
    const deptPrefix = 'math-';
    // July-2026 back-link target outside the original 12 (resolution only).
    const localIds = new Set([...allConcepts, ultradiscretisationCellularAutomata, complexStepHarmonicReconstruction, discreteConvexAnalysis, equivariantHopfWaveSelection, gromovWassersteinSubmetryChain, sylvesterProductSpectrumReduction, chordalDistanceMatrixCompletion, deloneSetBoundedDisplacementEquivalence, finslerDirectedDataEmbedding, kemenyConstant, mappedBasisApproximation, marchenkoPasturLaw, thermodynamicFormalismBirkhoffSpectrum, trickleDownSpectralGap, kurdykaLojasiewiczConvergenceAnalysis, markovChainTreeTheorem, resolventMoreauAlgorithmDuality, shrinkingTargetRecurrenceDimension, stoneDualityRelationalExtension, brownMeasureFreeProbability, poincareLogSobolevFunctionalInequalities, smoothedAnalysisContinuousOptimization, walshSystemDyadicHarmonicAnalysis, yaglomLimitsOpenDynamicalSystems, multipleTimeScalesMethod, gaussianComparisonExtremeEigenvalues, hellingerKantorovichConeLift, matrixVectorQueryComplexity, proximalRegretCorrelatedEquilibria, smoothingCoverageOptimalityTradeOff, superconcentrationChaosEquivalence, variationalConvexity, zTransformConvergenceRateAsymptotics, biorthogonalDirectedGraphFourier, discGameLatentEmbedding, essentialConvergenceRate].map((c) => c.id));

    it.each(newConcepts.map((c, i) => [newConceptNames[i], c] as const))(
      '%s dept-local targetIds resolve within the dept',
      (_name, concept) => {
        for (const rel of concept.relationships) {
          if (rel.targetId.startsWith(deptPrefix)) {
            expect(localIds.has(rel.targetId)).toBe(true);
          }
          // external refs (culinary-*, cross-dept refs) accepted per D-13
        }
      }
    );
  });
});

// ─── June-2026 arXiv math-department pass — new concept assertions ──────────
//
// The two T1 concepts from MATHEMATICS-CONCEPT-SHORTLIST.md. Same D-09
// assertion set as Phase 679, but dept-local resolution is checked against the
// FULL concept set (the dept mixes `math-*` and `mathematics-*` id prefixes, so
// a `math`-prefixed targetId may point at either).

const juneConcepts: RosettaConcept[] = [
  optimalTransport,
  perronFrobeniusCentrality,
  aperiodicWangTiles,
  bakryEmeryCurvatureDimension,
  informationGeometry,
  dualSpaceInterpolation,
  transformUncertaintyPrinciple,
];

const juneConceptNames = [
  'optimalTransport',
  'perronFrobeniusCentrality',
  'aperiodicWangTiles',
  'bakryEmeryCurvatureDimension',
  'informationGeometry',
  'dualSpaceInterpolation',
  'transformUncertaintyPrinciple',
];

// Every concept exported from the barrel — the resolution target set.
const allDeptConcepts: RosettaConcept[] = [
  ...allConcepts,
  coherentFunctor,
  ollivierRicciCurvature,
  hourglassPersistence,
  tonnetzLattice,
  ...juneConcepts,
  optimalTransport,
  exponentialDecay,
  geometricGraphManifoldRecovery,
  trigFunctions,
  eulerFormula,
  transformUncertaintyPrinciple,
  cayleyGraphFourierEmbedding,
  bregmanProjection,
  contractingTransportMaps,
  perronFrobeniusFlowSemigroup,
  polynomialSpectralProjectors,
  riemannianActiveSubspaces,
  complexStepHarmonicReconstruction,
  discreteConvexAnalysis,
  equivariantHopfWaveSelection,
  gromovWassersteinSubmetryChain,
  sylvesterProductSpectrumReduction,
  chordalDistanceMatrixCompletion,
  deloneSetBoundedDisplacementEquivalence,
  finslerDirectedDataEmbedding,
  kemenyConstant,
  mappedBasisApproximation,
  marchenkoPasturLaw,
  thermodynamicFormalismBirkhoffSpectrum,
  trickleDownSpectralGap,
  kurdykaLojasiewiczConvergenceAnalysis,
  markovChainTreeTheorem,
  resolventMoreauAlgorithmDuality,
  shrinkingTargetRecurrenceDimension,
  stoneDualityRelationalExtension,
  brownMeasureFreeProbability,
  poincareLogSobolevFunctionalInequalities,
  smoothedAnalysisContinuousOptimization,
  walshSystemDyadicHarmonicAnalysis,
  yaglomLimitsOpenDynamicalSystems,
  multipleTimeScalesMethod,
  gaussianComparisonExtremeEigenvalues,
  hellingerKantorovichConeLift,
  matrixVectorQueryComplexity,
  proximalRegretCorrelatedEquilibria,
  smoothingCoverageOptimalityTradeOff,
  superconcentrationChaosEquivalence,
  variationalConvexity,
  zTransformConvergenceRateAsymptotics,
  biorthogonalDirectedGraphFourier,
  discGameLatentEmbedding,
  essentialConvergenceRate,
];

describe('June-2026 arXiv pass — new concept assertions', () => {

  describe('valid RosettaConcept fields', () => {
    it.each(juneConcepts.map((c, i) => [juneConceptNames[i], c] as const))(
      '%s has non-empty id, name, domain=mathematics, and description',
      (_name, concept) => {
        expect(concept.id).toBeTruthy();
        expect(concept.name).toBeTruthy();
        expect(concept.domain).toBe('mathematics');
        expect(concept.description.length).toBeGreaterThan(10);
      }
    );
  });

  describe('complexPlanePosition well-formed', () => {
    it.each(juneConcepts.map((c, i) => [juneConceptNames[i], c] as const))(
      '%s complexPlanePosition magnitude and angle agree with real/imaginary',
      (_name, concept) => {
        const pos = concept.complexPlanePosition!;
        expect(pos).toBeDefined();
        const expectedMag = Math.sqrt(pos.real * pos.real + pos.imaginary * pos.imaginary);
        expect(pos.magnitude).toBeCloseTo(expectedMag, 5);
        const expectedAngle = Math.atan2(pos.imaginary, pos.real);
        expect(pos.angle).toBeCloseTo(expectedAngle, 5);
      }
    );
  });

  describe('relationship count (>= 2)', () => {
    it.each(juneConcepts.map((c, i) => [juneConceptNames[i], c] as const))(
      '%s has at least 2 relationships',
      (_name, concept) => {
        expect(concept.relationships.length).toBeGreaterThanOrEqual(2);
      }
    );
  });

  describe('panels Map populated with python + cpp + lisp', () => {
    it.each(juneConcepts.map((c, i) => [juneConceptNames[i], c] as const))(
      '%s has panels.size >= 3 with python, cpp, lisp keys',
      (_name, concept) => {
        expect(concept.panels.size).toBeGreaterThanOrEqual(3);
        expect(concept.panels.has('python')).toBe(true);
        expect(concept.panels.has('cpp')).toBe(true);
        expect(concept.panels.has('lisp')).toBe(true);
      }
    );
  });

  describe('dept-local targetId resolution (against full barrel)', () => {
    const localIds = new Set(allDeptConcepts.map((c) => c.id));

    it.each(juneConcepts.map((c, i) => [juneConceptNames[i], c] as const))(
      '%s dept-local (math*) targetIds resolve within the dept',
      (_name, concept) => {
        for (const rel of concept.relationships) {
          if (rel.targetId.startsWith('math')) {
            expect(localIds.has(rel.targetId)).toBe(true);
          }
        }
      }
    );
  });
});
