/**
 * Self-Tuning Regulator -- adaptive-systems concept (September-2026 arXiv, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2609.11831 (2026).
 *
 * @module departments/adaptive-systems/concepts/self-tuning-regulator
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 16 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const selfTuningRegulator: RosettaConcept = {
  id: "adaptive-systems-self-tuning-regulator",
  name: "Self-Tuning Regulator",
  domain: 'adaptive-systems',
  description:
    "A self-tuning regulator controls a plant with unknown coefficients by repeating two moves every step: re-estimate the coefficients by least squares, then apply the control that would be optimal were the estimate exact (certainty equivalence). Control and identification then diverge: the feedback law may need only ratios of coefficients to the input gain, which closed-loop data fix quickly while the gain itself is learned slowly, and a zero gain estimate leaves the law undefined. For the Åström-Wittenmark regulator with unknown input gain, under its plant and martingale noise assumptions, the paper (arXiv 2609.11831, 2026) establishes almost sure stability and optimal tracking for every bounded reference, provided that the gain estimates remain nonzero. For at least two estimated parameters and every bounded reference, the squared error is almost surely O(log log n/n) for the estimated ratios and O(log log log n/log n) for the full parameter estimate, the latter sharp under zero reference. Distinct from consistent model chasing, which keeps the set of models consistent with the observations under adversarial disturbances: this concept feeds one least-squares estimate into the control law, and its rates separate tracking from full identification.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "NumPy keeps the regressor rows phi_t = (y_t, u_t) and re-solves np.linalg.lstsq each step, or updates the inverse information matrix P by a rank-one formula. A loop simulates y[t+1] = a*y[t] + b*u[t] + w, sets u[t] = (r - a_hat*y[t]) / b_hat, and logs a_hat/b_hat - a/b beside the full error norm. With r = 0, np.linalg.eigvalsh of the summed outer products shows one eigenvalue growing like n and the other nearly stalled.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ carries the estimate in an Eigen::Vector2d theta and the inverse information matrix in an Eigen::Matrix2d P, so one recursive least-squares step allocates nothing: k = P*phi / (1 + phi.dot(P*phi)); theta += k * (y_next - phi.dot(theta)); P -= k * phi.transpose() * P. The control line divides by theta(1), so a guard on std::abs(theta(1)) < eps turns the nonzero-gain condition into an explicit branch.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the regulator is a closure: (make-regulator theta p) returns a function that takes the newest output and reference, updates theta and p by one least-squares step, and returns the next input, so a run alternates (funcall plant u) and (funcall reg y r) in one loop. The condition system suits the caveat: a zero gain estimate signals gain-estimate-zero, and a use-value restart lets the caller supply a fallback gain and continue.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-consistent-model-chasing",
      description: "Both close the loop by acting as if a model drawn from the data were true; model chasing picks from a set consistent with adversarial disturbances, while the self-tuning regulator uses one stochastic least-squares estimate.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-controller-identifiability-regret",
      description: "Both separate the parameter directions the controller needs from the rest: that concept ties attainable regret to whether invisible directions change the optimal gain, and here the feedback ratios converge faster than the full vector.",
    },
    {
      type: "dependency",
      targetId: "stat-regression",
      description: "The regulator's estimator is linear regression by least squares, refit at every step on regressors the loop itself generates, so the fitting rule is the familiar one but its inputs are no longer independently chosen.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-functional-identifiability",
      description: "Identifiability asks which unknowns the observations can distinguish at all; the self-tuning regulator shows a graded version, where closed-loop data inform the coefficient ratios quickly and the input gain only slowly.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-internal-model-principle-observers",
      description: "A self-tuning regulator tracks a bounded reference by applying the control that would be optimal were its least-squares estimate exact; internal model principle observers instead state a structural requirement, that a system tracking a signal contain a copy of the dynamics generating it.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dual-control-hyperstate-belief-propagation",
      description: "The self-tuning regulator feeds one least-squares estimate into its control law by certainty equivalence, and dual control over a hyperstate describes what that omits: a certainty-equivalent controller ignores how informative each input makes the next observation and never probes on purpose.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-excitation-gramian-as-information-curvature",
      description: "The self-tuning regulator's closed-loop data fix its coefficient ratios quickly and its input gain only slowly, while the excitation Gramian as information curvature reads persistent, finite and partial excitation of a linearly parameterized estimator as uniform, finite-horizon and restricted temporal curvature.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
