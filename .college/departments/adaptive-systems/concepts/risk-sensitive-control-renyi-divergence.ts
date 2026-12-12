/**
 * Risk-Sensitive Control Rényi Divergence -- adaptive-systems concept (September-2026 arXiv, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2609.07045 (2026).
 *
 * @module departments/adaptive-systems/concepts/risk-sensitive-control-renyi-divergence
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 14 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const riskSensitiveControlRenyiDivergence: RosettaConcept = {
  id: "adaptive-systems-risk-sensitive-control-renyi-divergence",
  name: "Risk-Sensitive Control Rényi Divergence",
  domain: 'adaptive-systems',
  description:
    "Risk-sensitive control replaces the expected cost of a stochastic control problem with an exponential criterion, (1/theta) log E[exp(theta C)], so a single parameter sets the controller's attitude to rare outcomes: positive theta penalizes cost variance and bad tails (risk-averse), negative theta favors lucky tails (risk-seeking), and theta near zero recovers the expected cost. Control as inference recasts control as choosing the trajectory distribution closest to a cost-weighted target, and with Kullback-Leibler divergence that choice is risk-neutral. The paper shows that a continuous-time risk-sensitive control problem is equivalent to a Rényi divergence minimization problem over trajectory path measures (arXiv 2609.07045, 2026): based on the Girsanov theorem it maps the risk sensitivity to the Rényi divergence order and derives a noise-dependent control penalty scaled by risk preference, interpolating between zero-forcing for risk-averse policies and mass-covering for risk-seeking policies. Distinct from stochastic behavioral predictive control, which predicts by Gaussian conditioning on trajectory data and optimizes an expected cost; this concept adds the inference equivalence in which risk attitude becomes the divergence order.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python checks the idea on samples: numpy rolls out N noise paths by Euler-Maruyama and stores each path cost in an array C; scipy.special.logsumexp(theta * C) minus log N, divided by theta, is the exponential criterion without overflow. A helper renyi(p, q, alpha) returns np.log(np.sum(p**alpha * q**(1 - alpha))) / (alpha - 1); sweeping alpha recovers the Kullback-Leibler value near alpha = 1 and shifts the tail weighting around it.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps the path costs in an Eigen::ArrayXd and computes the exponential criterion with the log-sum-exp idiom: subtract the largest exponent before calling exp so a large risk parameter cannot overflow a double. A function renyi(p, q, alpha) on two probability arrays returns std::log((p.pow(alpha) * q.pow(1.0 - alpha)).sum()) / (alpha - 1.0), with a branch near alpha = 1 for the Kullback-Leibler sum (p * (p / q).log()).sum().",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a discrete path measure is an association list of (trajectory . probability) pairs and the order lives in a closure: (make-renyi alpha) returns a function of two measures, so a risk attitude is a value passed around like data. The body is (/ (log (reduce #'+ terms)) (- alpha 1)), each term being (* (expt p alpha) (expt q (- 1 alpha))); with integer orders, rational probabilities such as 1/2 stay exact until the final log.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-stochastic-behavioral-predictive-control",
      description: "Stochastic behavioral predictive control works with trajectory statistics and optimizes an expected cost, the risk-neutral attitude; the Rényi equivalence keeps the trajectory-distribution view and lets the divergence order express risk-averse or risk-seeking attitudes.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-consistent-model-chasing",
      description: "Consistent model chasing designs adaptive control against adversarial disturbances; the exponential criterion instead weights random outcomes by their cost, and increasing risk aversion moves it from the average toward that worst-case stance.",
    },
    {
      type: "dependency",
      targetId: "math-information-geometry",
      description: "The equivalence compares probability distributions by divergence, the setting of information geometry; Kullback-Leibler divergence, which standard risk-neutral KL control minimizes, is the limit of the Rényi family as the order tends to one.",
    },
    {
      type: "cross-reference",
      targetId: "stat-expected-value-risk",
      description: "Expected value ranks choices by their probability-weighted average outcome; the exponential criterion of risk-sensitive control adds one parameter that also charges for, or rewards, the spread of outcomes around that average.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-planning-as-relaxation-dynamics",
      description: "Risk-sensitive control maps risk attitude to Rényi divergence order, Kullback-Leibler control as inference being risk-neutral; planning as relaxation dynamics proves a hippocampal network's goal-locked field is the desirability field of a KL-regularized, linearly-solvable decision process.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
