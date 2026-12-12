/**
 * Smoothed Analysis of Continuous Optimization -- mathematics concept (November-2026 arXiv, Calculus wing).
 *
 * Source: arXiv:2611.14282 (2026).
 *
 * @module departments/mathematics/concepts/smoothed-analysis-continuous-optimization
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 70 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const smoothedAnalysisContinuousOptimization: RosettaConcept = {
  id: "math-smoothed-analysis-continuous-optimization",
  name: "Smoothed Analysis of Continuous Optimization",
  domain: 'mathematics',
  description:
    "Smoothed analysis measures an algorithm's cost on a randomised version of an arbitrary input. Fix any instance, add a random perturbation of size sigma, take the expected cost over the perturbation, then take the worst case over instances. As sigma shrinks to zero this is worst-case complexity; as the noise swamps the instance it becomes average-case complexity. It explains why an algorithm whose bad inputs are rare and fragile is fast in practice, as with the simplex method. In continuous optimization the worst-case rates are set by degenerate functions, such as minima where the Hessian is singular, while non-degenerate functions admit faster rates. Daniel Cortild and Coralia Cartis develop a smoothed-analysis framework for classical continuous optimization algorithms on random perturbations of arbitrary functions (arXiv 2611.14282, 2026): methods suited to non-degenerate functions are applied to perturbations of degenerate ones, recovering the faster best-known rates for the non-degenerate class. Smoothed complexity guarantees follow for (Accelerated) Gradient Descent, Conjugate Gradient and Newton-type methods, in settings including nonconvex ones, and can substantially improve upon the worst-case guarantees. Distinct from Kurdyka-Lojasiewicz convergence analysis, which proves that one descent sequence converges from a potential-function property; this adds a complexity measure taken over random perturbations of an arbitrary objective.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In NumPy a smoothed-complexity experiment is a loop over noise draws. Fix a degenerate objective such as f(x) = sum(x**4)/4, add a random linear term g @ x with g = sigma * rng.standard_normal(d), run gradient descent to a tolerance and record the iteration count. The mean count over draws, maximised over base objectives and plotted against sigma, estimates the smoothed complexity; sigma = 0 gives back the worst case.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ writes the experiment as a template over an objective functor: a struct holding the base function and a perturbation vector drawn from std::normal_distribution with a std::mt19937_64 engine. An Eigen::VectorXd iterate is updated in place by gradient or conjugate-gradient steps, and a std::vector of iteration counts, one per draw, is averaged. Seeding each trial separately makes the runs reproducible and safe to parallelise.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the perturbation is a higher-order function: (perturb f g) returns a closure that adds (dot g x) to (funcall f x), so the solver never knows it runs on a smoothed instance. (smoothed-cost solver f sigma trials) maps the solver over a list of perturbed closures and averages the returned step counts with reduce; the maximum of that value over a list of base functions is the smoothed-complexity estimate.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-kurdyka-lojasiewicz-convergence-analysis",
      description: "Kurdyka-Lojasiewicz analysis proves that a single descent sequence converges to one critical point without convexity; smoothed analysis instead bounds the expected cost of a method over random perturbations of any objective.",
    },
    {
      type: "dependency",
      targetId: "math-exponential-decay",
      description: "At a non-degenerate minimum gradient descent shrinks the error by a fixed factor per step, which is exponential decay in the iteration count and the fast rate that a smoothed bound is measured against.",
    },
    {
      type: "cross-reference",
      targetId: "math-computer-assisted-proof-newton-kantorovich",
      description: "The Newton-Kantorovich argument needs an injective approximate inverse of the derivative at the approximate zero; smoothed analysis of Newton-type methods asks how a random perturbation of the function affects that kind of non-degeneracy.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-optimization-algorithms-as-feedback-systems",
      description: "The feedback-system view studies a first-order method over a whole class of objectives, a worst-case stance; smoothed analysis keeps the same methods and averages the cost over random perturbations of each objective before taking the worst case.",
    },
    {
      type: "cross-reference",
      targetId: "math-matrix-vector-query-complexity",
      description: "Smoothed analysis gives Conjugate Gradient guarantees averaged over random perturbations of arbitrary functions; matrix-vector query complexity proves a lower bound on products, valid for every randomized algorithm that queries a matrix and its transpose, matching conjugate gradient's upper bound on the normal equations.",
    },
    {
      type: "cross-reference",
      targetId: "math-smoothing-coverage-optimality-trade-off",
      description: "Smoothed analysis moves from worst-case complexity as the perturbation size sigma shrinks to average-case as noise swamps the instance; in the smoothing coverage-optimality trade-off, Gaussian smoothing enlarges the locally convex region around the global minimizer but introduces an optimality gap.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
