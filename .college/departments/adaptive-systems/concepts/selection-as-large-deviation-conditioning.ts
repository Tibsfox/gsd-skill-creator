/**
 * Selection As Large Deviation Conditioning -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2601.04325 (2026).
 *
 * @module departments/adaptive-systems/concepts/selection-as-large-deviation-conditioning
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 52 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const selectionAsLargeDeviationConditioning: RosettaConcept = {
  id: "adaptive-systems-selection-as-large-deviation-conditioning",
  name: "Selection As Large Deviation Conditioning",
  domain: 'adaptive-systems',
  description:
    "A population that mutates, reproduces and is selected can be read as a biased ensemble of the mutation-only process. Each lineage random-walks on the genome landscape; selection multiplies a lineage's weight by the fitness it accumulates along its path, so the surviving population is that walk reweighted toward histories of unusually high fitness. In textbook form this is a Feynman-Kac statement: the frequency of each genotype is proportional to the walk's expectation of exponentiated time-integrated fitness over paths ending there, a tilted ensemble whose generator's top eigenvalue is the long-run growth rate. The cited paper (arXiv 2601.04325, 2026) studies variants of the Moran model and shows that, in the large population size limit, the impact of reproduction and selection amounts to realizing a large-deviation dynamics for the non-interacting random walk; the mapping holds at all times, recasts transitions in the population genome distribution as dynamical phase transitions, and extends beyond the class of Moran models. Distinct from the existing large-deviations concept, which covers rate functions, the quasipotential and tilted generators for rare events of a given process: this one adds that selection is itself the mechanism that realizes the tilt.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python builds the mutation walk as a NumPy rate matrix M and fitness as a vector f, then forms the tilted matrix M + np.diag(f). scipy.linalg.expm applied to a start vector and renormalised gives the selected population at any time; np.linalg.eig returns the top eigenvalue (long-run mean fitness) and its eigenvector (the stationary genotype mix). A Monte Carlo check weights simulated mutation-only paths by exp of summed fitness.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the tilted generator as an Eigen::MatrixXd and finds the dominant eigenpair by power iteration on I + dt*(M + diag(f)), renormalising a std::vector<double> of genotype frequencies each step. A cloning simulation keeps a std::vector of walkers, mutates each with std::mt19937, then resamples with std::discrete_distribution weighted by 1 + dt*fitness; the walker histogram should match the eigenvector.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a lineage is a list of genotypes and selection is a higher-order reweighting: (path-weight path) multiplies the mutation probability of each step by the fitness of the genotype it reaches, reducing #'* over the path, and (select paths) normalises those weights. Enumerating all short paths with a recursive (extend path) and summing weights by final genotype reproduces the generation-by-generation recursion exactly in rationals, so 14/19 comes out as an exact ratio.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-hamiltonian-large-deviations-quasipotential",
      description: "The large-deviations concept supplies rate functions and tilted generators for rare events of a given process; this concept identifies selection acting on a mutating population as a physical realization of such a tilt.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-two-time-scale-population-selection",
      description: "Both describe populations under selection and mutation: the two-time-scale concept reduces learners to a replicator-mutator equation, and this concept reads such selection-mutation dynamics as the mutation walk reweighted by accumulated fitness.",
    },
    {
      type: "analogy",
      targetId: "math-yaglom-limits-open-dynamical-systems",
      description: "A Yaglom limit conditions a process on not yet having fallen into a hole, and selection conditions a mutation walk on high accumulated fitness; in both, the surviving distribution is the process seen under a conditioning.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-selection-mutation-self-organized-criticality",
      description: "Both treat replacement of the less fit as a dynamical mechanism with a transition: that concept places a population of learners at the edge of ergodicity breaking, this one recasts genome-distribution shifts as dynamical phase transitions.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-ecological-feedback-fixation-suppression",
      description: "Selection as large-deviation conditioning recasts transitions in a population's genome distribution as dynamical phase transitions of a fitness-tilted mutation walk; ecological feedback fixation suppression brings in community interactions whose negative frequency-dependent selection keeps moderately beneficial mutants coexisting with parents instead of fixing.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-growth-extinction-hedging-tradeoff",
      description: "Selection as large-deviation conditioning holds in the large-population limit, where selection realizes a tilt of the mutation walk; growth extinction hedging tradeoff finds that in a randomly switching environment large populations converge to the growth-maximizing strategy, smaller ones to more resilient strategies.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
