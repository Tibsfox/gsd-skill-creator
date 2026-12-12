/**
 * PAC-Bayes Controller Learning -- adaptive-systems concept (November-2026 arXiv, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2611.36742 (2026).
 *
 * @module departments/adaptive-systems/concepts/pac-bayes-controller-learning
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 23 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const pacBayesControllerLearning: RosettaConcept = {
  id: "adaptive-systems-pac-bayes-controller-learning",
  name: "PAC-Bayes Controller Learning",
  domain: 'adaptive-systems',
  description:
    "A PAC-Bayes bound certifies a randomized controller, one drawn from a distribution over a controller class. Fix a prior distribution over a class of controllers before seeing data; after observing trajectories, pick any posterior over the same class. With high probability over the data, the expected cost of a controller drawn from the posterior is at most its average empirical cost plus a penalty that grows with the Kullback-Leibler divergence from prior to posterior and shrinks as trajectories accumulate. Because the bound holds for every posterior at once, it can be minimized, and that minimization is the learning rule. The paper (arXiv 2611.36742, 2026) establishes a high-probability PAC-Bayes performance bound on the expected finite-horizon quadratic cost for a finite class of possibly time-varying nonlinear controllers when system parameters and disturbances are drawn from unknown distributions; under explicit polynomial-growth and moment conditions it accommodates potentially unbounded quadratic costs, and the learning algorithm needs no explicit identification of the dynamics. Distinct from stochastic behavioral predictive control, which predicts by Gaussian conditioning on trajectory data with a finite-sample confidence bound, this concept certifies a posterior over controllers and makes the certificate itself the training objective.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python holds the empirical costs as a NumPy array J of shape (K,), one entry per candidate controller, each the mean quadratic cost over the recorded trajectories. With a prior vector p, scipy.special.softmax(np.log(p) - lam * J) returns the Gibbs posterior rho and scipy.special.rel_entr(rho, p).sum() its KL divergence; a short script prints rho @ J plus KL/lam and checks that random points on the simplex never score lower.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the candidates as a std::vector of std::function<double(double, int)>, mapping state and time to an input, and rolls each one out over the recorded disturbance sequences, accumulating quadratic cost in a double. Posterior weights go in a std::vector<double> computed with the log-sum-exp trick so large costs do not underflow in std::exp, and std::inner_product returns the posterior-averaged empirical cost.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a controller is a closure, so the class is a list of lambdas and the posterior is an association list pairing each closure with a weight. (mapcar #'rollout-cost controllers) gives the empirical costs, a reduce over exp of the scaled negative costs normalizes the Gibbs weights, and drawing a controller is a walk down the alist against (random 1.0): the randomized policy the bound certifies is an ordinary data structure.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-stochastic-behavioral-predictive-control",
      description: "Both work from recorded trajectories without first fitting a state-space model; behavioral predictive control conditions its predictions on trajectory data, while PAC-Bayes learning scores whole controllers by empirical cost and certifies a posterior over them.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-two-gate-guardrail",
      description: "The two-gate guardrail keeps distribution-free PAC learnability while an agent modifies its own policy; PAC-Bayes controller learning gives a PAC-style guarantee too, with complexity measured by the divergence from a prior to the learned posterior.",
    },
    {
      type: "analogy",
      targetId: "data-science-robust-bayes-contamination-inference",
      description: "Robust generalised Bayes forms a posterior from a prior times an exponentiated fit term; the posterior minimizing a linear PAC-Bayes objective has the same Gibbs form, with empirical control cost in the exponent.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dual-control-hyperstate-belief-propagation",
      description: "Both keep a distribution where certainty equivalence keeps a point estimate: dual control propagates a belief about the dynamics through its plan, while PAC-Bayes learning holds a posterior over controllers and plans over no belief updates.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-system-level-closed-loop-parametrization",
      description: "PAC-Bayes controller learning minimizes its bound over posteriors on a finite controller class without explicit identification of the dynamics, whereas system-level closed-loop parametrization designs closed-loop responses directly, which for a linear plant satisfy a linear equation from the plant model.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-behavioral-fiber-pac-bayes-decomposition",
      description: "PAC-Bayes controller learning makes its bound, penalized by the Kullback-Leibler divergence from prior to posterior, the training objective; behavioral fiber PAC-Bayes decomposition identifies that divergence's behavior-selection part as the minimum KL among posteriors inducing the same behavior distribution.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
