/**
 * Graded Information Processing Capacity -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2612.16542 (2026).
 *
 * @module departments/adaptive-systems/concepts/graded-information-processing-capacity
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 56 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const gradedInformationProcessingCapacity: RosettaConcept = {
  id: "adaptive-systems-graded-information-processing-capacity",
  name: "Graded Information Processing Capacity",
  domain: 'adaptive-systems',
  description:
    "A driven system computes by letting its state depend on its input history; a linear readout of that state reproduces some functions of that history and not others. The information processing capacity for a target function is the fraction of its variance that the best linear readout recovers, and its sum over an orthogonal basis of input-history functions is at most the number of readouts. Jeanfavre, Marković and Haack (arXiv 2612.16542, 2026) introduce gradings, partitions of that function space into orthogonal sectors sharing a property such as how far into the past a reservoir reaches, how many input times it combines or how nonlinear it is, so one total becomes a profile. For state-affine systems driven by independent inputs they show that capacities and their graded profiles are determined by covariance matrices satisfying Lyapunov equations, to all orders in the input and at all delays, without generating trajectories. Applied to dissipative quantum reservoirs, the framework distinguishes computational regimes invisible to the total capacity, reveals symmetry-imposed limits and quantifies the impact of restricted observables and shot noise. Distinct from the internal model principle, which says a tracker or predictor must contain a copy of the signal's generator; this concept profiles what a readout can compute.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python computes capacities two ways. Empirically: drive x[t] = a*x[t-1] + u[t] with rng.choice([-1, 1]), build targets such as u[t-k] or u[t]*u[t-1], and take the squared correlation after np.linalg.lstsq on the readouts. Exactly: scipy.linalg.solve_discrete_lyapunov returns the stationary state covariance with no trajectory. Summing capacities by delay or by degree gives the graded profile.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the centred readouts as an Eigen::MatrixXd with one row per time step and each target as an Eigen::VectorXd. A target's capacity is the squared norm of its projection onto the column space, from one ColPivHouseholderQR, divided by the target's squared norm. A std::map<int, double> keyed by delay or by number of input times accumulates capacities into a profile whose entries sum to the total.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a basis function of the input history is a list of delays, so (0 1) names the product of the current and previous input and its length is its degree. A grading is any key function on such lists: #'length grades by number of input times, (lambda (d) (reduce #'max d)) by memory depth. (group-by key capacities) sums an association list of (delays . capacity) into that grading's profile.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-internal-model-principle-observers",
      description: "The internal model principle says a system that tracks or predicts a signal must contain a copy of its generator; graded capacity instead measures, sector by sector, which functions of the input history a driven system's readout can reproduce.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-koopman-generator-edmd-approximation",
      description: "Both replace a nonlinear question about a dynamical system with linear algebra on a space of functions: the Koopman generator acts on observables of the state, while capacity projects functions of the input history onto readouts.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-stochastic-controllability-kalman-rank-test",
      description: "The Kalman rank test settles controllability by a finite algebraic computation instead of searching over controls; the Lyapunov-equation route settles what a driven system computes from covariance matrices instead of long simulated trajectories.",
    },
    {
      type: "dependency",
      targetId: "math-walsh-system-dyadic-harmonic-analysis",
      description: "For independent inputs taking the values +1 and -1, products of inputs at distinct times form an orthonormal basis of the same kind as the Walsh system, and gradings are groupings of those basis functions.",
    },
    {
      type: "cross-reference",
      targetId: "logic-computation-as-system-machine-map",
      description: "Graded information processing capacity partitions input-history functions into orthogonal sectors, turning one capacity total into a profile; computation as system-machine map asks which abstract machine a system implements, via a decoding that must commute with the machine step on every state.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
