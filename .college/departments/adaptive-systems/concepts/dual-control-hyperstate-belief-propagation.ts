/**
 * Dual Control Hyperstate Belief Propagation -- adaptive-systems concept (November-2026 arXiv, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2611.11088 (2026).
 *
 * @module departments/adaptive-systems/concepts/dual-control-hyperstate-belief-propagation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 24 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const dualControlHyperstateBeliefPropagation: RosettaConcept = {
  id: "adaptive-systems-dual-control-hyperstate-belief-propagation",
  name: "Dual Control Hyperstate Belief Propagation",
  domain: 'adaptive-systems',
  description:
    "Dual control treats a controller that does not know its plant as steering two things at once: the physical state and its own belief about the uncertain dynamics. The pair is the hyperstate, and every input has a dual effect, since it both regulates the state and sets how informative the next observation will be. A certainty-equivalent controller ignores the second effect and never probes on purpose; an optimal one plans over how the belief will evolve, so learning is bought only where it lowers future cost. The exact dynamic program over beliefs is rarely tractable. The paper (arXiv 2611.11088, 2026) approximates the hyperstate's evolution over the prediction horizon by sampling uncertain dynamics and process noise, optimizes parameterized feedback policies so that future decisions adapt to anticipated observations and belief updates, and establishes almost-sure uniform convergence of the sample-average objective to the finite-horizon expected objective over a compact policy class. Distinct from the self-tuning regulator, which applies the control that would be optimal were the current estimate exact, this concept puts the belief inside the planned state, so the value of information enters the objective without an explicit exploration incentive.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python carries the hyperstate as a tuple (x, m, P): the state plus the posterior mean and variance of the unknown gain. numpy.random.default_rng draws the gain and the noise, a loop applies a feedback policy and updates (m, P) by the scalar Bayesian regression formulas, and the mean cost over draws is the sample-average objective; scipy.optimize.minimize_scalar over the first input then returns a nonzero probe.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ packs the hyperstate in a struct Hyper { double x, m, P; } and advances a std::vector<Hyper> of sampled futures in place. std::mt19937 with std::normal_distribution draws each gain and noise sequence once and reuses them for every candidate policy (common random numbers), so the sample-average cost varies smoothly with the policy parameters and a golden-section search finds the first input that balances regulation against probing.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the policy is a closure over its parameters that maps a hyperstate (list x m p) to an input, and belief propagation is a pure function (propagate hyper u theta w) returning the next list. Scoring a policy is a fold, (reduce #'+ (mapcar (lambda (s) (rollout policy hyper0 s)) samples)), and because the closure reads m and p at every stage, the same few lines price information with no bonus term in the cost.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-self-tuning-regulator",
      description: "The self-tuning regulator re-estimates coefficients and applies the control that would be optimal if the estimate were exact; dual control instead plans over the belief, so an input's effect on later estimates enters the objective.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-controller-identifiability-regret",
      description: "Controller identifiability regret measures the extra cost an adaptive linear-quadratic regulator accumulates while learning its unknown parameter; dual control confronts the same learning cost in advance by optimizing feedback policies over the propagated belief.",
    },
    {
      type: "analogy",
      targetId: "data-science-bayesian-optimal-experimental-design",
      description: "Bayesian optimal experimental design picks, before data arrive, the experiment expected to teach the most about a parameter; in dual control the experiment is the control input, and its information is valued only through future control cost.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-pac-bayes-controller-learning",
      description: "PAC-Bayes controller learning certifies a posterior over controllers from recorded trajectories and plans over no future belief updates; dual control makes those anticipated updates part of the state it plans over.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
