/**
 * Nonlinear Filter Stability Duality -- adaptive-systems concept (October-2026 arXiv, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2610.15085 (2026).
 *
 * @module departments/adaptive-systems/concepts/nonlinear-filter-stability-duality
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 18 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const nonlinearFilterStabilityDuality: RosettaConcept = {
  id: "adaptive-systems-nonlinear-filter-stability-duality",
  name: "Nonlinear Filter Stability Duality",
  domain: 'adaptive-systems',
  description:
    "Filter stability asks whether a Bayesian filter for a hidden Markov model forgets its initial prior: two copies of the filter, fed the same observations but started from different priors, should merge. The durable idea is that this estimation question is settled by a control problem. Estimation and control are dual: the minimum mean squared error of optimal filtering equals the value of a dual optimal control problem, and observability or detectability of the model mirrors controllability or stabilizability of the dual system. For a discrete-time model with finite state and observation spaces, the paper takes the dual system to be a backward stochastic difference equation; the dual problem's value function, a variance, is the Lyapunov function, and the optimal running cost accumulated over the horizon is the dissipation (arXiv 2610.15085, 2026). The main result is an invariance principle: under any one of ergodicity of the Markov matrix, observability or detectability, zero dissipation over a finite horizon forces the Lyapunov function to vanish. Detectability is necessary; the principle yields filter stability in chi-squared divergence, and a Poincare constant gives convergence rates. Distinct from the linear-Gaussian Kalman-regulator duality, a transpose of Riccati equations, this concept certifies stability of a nonlinear filter.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python holds the model as two NumPy arrays, a row-stochastic Markov matrix A and an emission matrix C, and the filter as a probability vector. One step is pi = (pi @ A) * C[:, z] followed by pi /= pi.sum(). A program runs two priors through one observation sequence and prints the chi-squared divergence np.sum((p - q)**2 / q) per step; np.linalg.eigvals(A) and the rows of C show whether mixing or informative data does the forgetting.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores A and C as Eigen::MatrixXd and each filter as an Eigen::VectorXd. The update is p = (A.transpose() * p).cwiseProduct(C.col(z)) followed by p /= p.sum(), inside a loop over a std::vector of observed symbols. Running two priors side by side and logging (p - q).cwiseAbs2().cwiseQuotient(q).sum() gives the chi-squared gap per step; passing an identity A with a flat C to the same loop shows a gap that never moves.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the filter is a fold: (reduce #'filter-step observations :initial-value prior), where filter-step takes a list of probabilities and one observation and returns the normalized posterior list. A backward recursion from a terminal condition, the shape of the dual equation, is the same reduce with :from-end t. Comparing two priors is two folds over one observation list, and mapcar over their results gives the gap at the final time.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "adaptive-systems-recurrent-lyapunov-functions",
      description: "Lyapunov's direct method certifies stability with a function that never increases along trajectories; filter stability uses the same kind of certificate, with the function, a variance, supplied by a dual optimal control problem.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-stochastic-controllability-kalman-rank-test",
      description: "Controllability asks whether controls can steer a state to a target; in the duality, controllability and stabilizability of the dual control system are the mirror images of observability and detectability of the hidden Markov model.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-turnpike-property-strict-dissipativity",
      description: "Both read long-run behaviour off an optimal control problem through dissipation: there optimal trajectories stay near a reference solution most of the time, here the dual problem's running cost is the dissipation paired with a variance Lyapunov function.",
    },
    {
      type: "analogy",
      targetId: "data-science-data-assimilation-4dvar",
      description: "Variational data assimilation estimates a state by minimizing a cost that combines observations with a background forecast; the filter duality likewise turns estimation into optimization, with the dual problem's value equal to the minimum mean squared error.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-tempered-bayes-filter",
      description: "Nonlinear filter stability duality settles whether a Bayesian filter forgets its initial prior by a dual optimal control problem; the tempered Bayes filter instead raises likelihood or posterior to a power, a region of its tempering space interpolating between Bayes and MAP filters.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
