/**
 * System-Level Closed-Loop Parametrization -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2612.12216 (2026).
 *
 * @module departments/adaptive-systems/concepts/system-level-closed-loop-parametrization
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 47 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const systemLevelClosedLoopParametrization: RosettaConcept = {
  id: "adaptive-systems-system-level-closed-loop-parametrization",
  name: "System-Level Closed-Loop Parametrization",
  domain: 'adaptive-systems',
  description:
    "A feedback controller is usually designed by adjusting its own parameters, such as a gain, yet the requirement concerns the closed loop: how disturbances move the state and the control input. A system-level parametrization takes those closed-loop responses themselves as the design variables. For a linear plant the responses that some controller can produce are exactly those satisfying a linear equation built from the plant model, so stability and structural requirements (finite settling time, sparsity, delay) become constraints on the design variables, and any policy optimized, learned or adapted inside them is stabilizing by construction. The failure mode avoided is a parameter search that steps outside the stabilizing set. The tutorial by Furieri and co-authors (arXiv 2612.12216, 2026) identifies the common principle behind system-level parametrizations for linear and nonlinear systems, separates design variables, controller realizations and closed-loop behavior, surveys applications from adaptation in time-varying networks to the design of convergent optimization algorithms, and extends parametrizations of nonlinear stabilizing controllers to continuous-time systems. Distinct from PAC-Bayes controller learning, which certifies a randomized controller with a statistical bound after seeing data; this concept adds a choice of coordinates in which every candidate is stabilizing beforehand.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the design variables are two cvxpy Variables holding the closed-loop responses from disturbance to state and to input. The plant enters as one linear equality per lag (next state response equals A times the state response plus B times the input response), a finite horizon is one more equality, and cp.Problem minimizes cp.sum_squares of both. A numpy loop then simulates the realized controller on an impulse to check the match.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the responses live in two Eigen::MatrixXd blocks, one per lag, and the achievability equations form a single sparse linear system. Eliminating the forced entries leaves the free ones, so a least-squares solve with Eigen::ColPivHouseholderQR returns the optimal responses. A small struct holding a ring buffer of reconstructed disturbances realizes the controller, and a loop asserts the simulated state is zero after the horizon.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a design is a pair of lists, (phi-x phi-u), and achievable-p walks both with loop, checking that each next state response equals (+ (* a x) (* b u)) and that the list ends in zero. make-controller closes over phi-u and a list of reconstructed disturbances and returns a function from the measured state to the next input. mapcar over candidate values of the free entry shows that every one passes achievable-p.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-pac-bayes-controller-learning",
      description: "PAC-Bayes controller learning certifies a randomized controller drawn from a distribution over a controller class with a bound computed after data, whereas a closed-loop parametrization restricts the search space so that every member is stabilizing beforehand.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-optimization-algorithms-as-feedback-systems",
      description: "Treating a first-order optimization method as a feedback loop makes it an object that closed-loop design variables can describe, and the cited tutorial lists the design of convergent optimization algorithms among its applications.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-gain-bounded-online-controller-updates",
      description: "Both address changing a controller during operation without losing stability: gain-bounded updates give conditions on swapping one stabilizing controller for another, while system-level coordinates keep every adapted policy inside a stabilizing set.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-stochastic-behavioral-predictive-control",
      description: "Behavioral systems theory describes a system by the trajectories it can produce instead of a state-space model; a closed-loop parametrization likewise describes a controller by the closed-loop responses it achieves instead of its gains.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
