/**
 * Superconcentration-Chaos Equivalence -- mathematics concept (arXiv 18-month scan 2025-2026, Calculus wing).
 *
 * Source: arXiv:2603.23053 (2026).
 *
 * @module departments/mathematics/concepts/superconcentration-chaos-equivalence
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 84 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const superconcentrationChaosEquivalence: RosettaConcept = {
  id: "math-superconcentration-chaos-equivalence",
  name: "Superconcentration-Chaos Equivalence",
  domain: 'mathematics',
  description:
    "The Poincare inequality bounds the variance of a function of independent random inputs by the mean squared size of its gradient: for a standard Gaussian vector X, Var f(X) is at most E|grad f(X)|^2, and on Poisson space the gradient is replaced by the add-one cost, the change in the functional when one point is added. A functional is superconcentrated when its variance is of smaller order than this bound. It is chaotic when a small resampling of the input by the Ornstein-Uhlenbeck semigroup, which refreshes a little of the randomness, already decorrelates the functional or the configuration attaining it. For Gaussian inputs Chatterjee showed the two are equivalent: the maximum of n independent Gaussians has variance of order 1/log n against a bound of 1, with an unstable maximising index. The paper (arXiv 2603.23053, 2026) establishes an equivalence between superconcentration and chaotic behaviour for square-integrable functionals of Poisson point processes, develops variance identities and bounds, and applies them to box-crossing indicators in certain critical continuum percolations and to random geometric graphs in the dense regime. Distinct from the Poincare and log-Sobolev inequalities concept, which states the bound: this covers the regime where it is far from sharp.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy draw X = rng.standard_normal((trials, n)) and an independent copy Xp, form the Ornstein-Uhlenbeck perturbation Xt = rho*X + np.sqrt(1 - rho**2)*Xp, and compare X.max(axis=1).var() with the Poincare bound 1. The chaos side is np.mean(X.argmax(axis=1) == Xt.argmax(axis=1)) as a function of rho; averaging that curve over rho in [0, 1] reproduces the variance of the maximum.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ fills two std::vector<double> buffers from std::normal_distribution, blends them in place as rho*x + std::sqrt(1 - rho*rho)*xp, and uses std::max_element on each to get the value and index of the maximum. Running sums of the maximum and its square give the variance, and a counter of trials where the two indices agree gives the stability probability, both in one pass with no allocation inside the trial loop.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the perturbation is a function returning a function: (ou rho) yields a closure that maps a sample list x and a fresh list xp to (mapcar (lambda (a b) (+ (* rho a) (* (sqrt (- 1 (* rho rho))) b))) x xp). The experiment is then (mean (lambda () (if (= (argmax x) (argmax (funcall (ou rho) x xp))) 1 0))) mapped over a list of rho values, a table of stability probabilities built by composition.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-poincare-log-sobolev-functional-inequalities",
      description: "The Poincare inequality supplies the variance bound against which superconcentration is measured; this concept studies functionals whose variance is of smaller order than that bound and why.",
    },
    {
      type: "cross-reference",
      targetId: "math-generic-chaining-majorizing-measures",
      description: "Generic chaining bounds the expected supremum of a process by the geometry of its index set, sharply up to a universal constant for Gaussian processes; superconcentration asks the next question, how small the fluctuations of such a supremum are.",
    },
    {
      type: "cross-reference",
      targetId: "math-geometric-graph-manifold-recovery",
      description: "Random geometric graphs join sampled points within a radius; the cited paper proves superconcentration and chaotic behaviour for counts in random geometric graphs in the dense regime, built on a Poisson point process.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-lorenz-predictability-limit",
      description: "Lorenz's chaos is sensitivity of a deterministic trajectory to its initial state, while chaos here is sensitivity of a random functional's optimiser to a small resampling of its random input.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
