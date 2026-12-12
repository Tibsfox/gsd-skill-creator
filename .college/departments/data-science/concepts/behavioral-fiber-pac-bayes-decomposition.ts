/**
 * Behavioral Fiber PAC-Bayes Decomposition -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2608.11465 (2026).
 *
 * @module departments/data-science/concepts/behavioral-fiber-pac-bayes-decomposition
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 104 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const behavioralFiberPacBayesDecomposition: RosettaConcept = {
  id: "data-science-behavioral-fiber-pac-bayes-decomposition",
  name: "Behavioral Fiber PAC-Bayes Decomposition",
  domain: 'data-science',
  description:
    "A PAC-Bayes bound controls the risk of a randomized predictor, a posterior Q over hypotheses, by its empirical risk plus a penalty that grows with KL(Q||P), the divergence from a prior P fixed before the data. Risk depends only on the predictive behavior a configuration induces, and in over-parameterized models many configurations share one behavior. Grouping configurations into fibers of a behavior map, sets that share one behavior, the KL chain rule splits KL(Q||P) into the divergence between the behavior distributions plus the expected divergence within fibers, so the behavior part never exceeds the whole. Honavar et al. (arXiv 2608.11465, 2026) show this yields an exact decomposition of the classical PAC-Bayes KL divergence into a behavior-selection term and a realization-level term, define Z-information as the negative of this realization-level contribution, and show the behavior-selection term is the minimum KL divergence among all posteriors inducing the same distribution over predictive behaviors, attained by a canonical fiber-symmetrized representative. Distinct from PAC-Bayes controller learning, which certifies a posterior with a KL charged on its chosen representation, this concept splits that charge and bills only the behavior part as complexity.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python with NumPy, store prior and posterior as arrays over configurations and the behavior map as an integer label array. np.bincount(labels, weights=q) gives the behavior marginals, scipy.special.rel_entr summed gives each KL, and the within-fiber term is the mass-weighted KL of renormalized slices; an assert checks the parts add to the full KL to rounding.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, a std::vector<double> for prior and posterior and a std::vector<int> of behavior labels suffice. One loop accumulates fiber masses in a std::unordered_map, a second sums q*std::log(q/p) overall and per fiber while skipping zero-mass entries, and an assert checks that behavior KL plus mass-weighted within-fiber KL equals the total to rounding.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison, a configuration space is a List of records holding a configuration, its behavior label, prior mass and posterior mass, and the behavior map is a pure function. A fold groups mass by behavior into a Map, a kl function folds over paired masses, and a unit test asserts the chain-rule identity, so the decomposition is a checked, content-addressed property of the code.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "adaptive-systems-pac-bayes-controller-learning",
      description: "Builds on the PAC-Bayes certificate used for controllers, which charges KL(Q||P) on the controller representation; the fiber decomposition splits that same penalty into a behavior-selection part and a within-fiber realization part.",
    },
    {
      type: "dependency",
      targetId: "data-science-disintegration-measure-zero-conditioning",
      description: "Disintegration supplies the conditional distribution within each behavioral fiber; in a continuous parameter space a fiber usually has probability zero, so the within-fiber KL term is defined only through a disintegration.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-predictively-oriented-posterior",
      description: "Both move the object of inference from parameters to predictions: a predictively oriented posterior grounds parameter uncertainty in predictive ability, and the fiber decomposition charges generalization complexity for predictive behavior instead of internal configuration.",
    },
    {
      type: "analogy",
      targetId: "logic-without-loss-generality-equivariant-extension",
      description: "Both quotient by an equivalence: without-loss-of-generality reasoning treats one canonical representative per symmetry class, and the behavior-selection term prices a posterior by a canonical representative that differs from it only within fibers.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
