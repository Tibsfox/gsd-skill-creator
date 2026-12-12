/**
 * Time-Varying Complexity Stability Bound -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2603.28464 (2026).
 *
 * @module departments/adaptive-systems/concepts/time-varying-complexity-stability-bound
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 91 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const timeVaryingComplexityStabilityBound: RosettaConcept = {
  id: "adaptive-systems-time-varying-complexity-stability-bound",
  name: "Time-Varying Complexity Stability Bound",
  domain: 'adaptive-systems',
  description:
    "A large system of interacting units, linearized around an operating state, is stable when every eigenvalue of its Jacobian has negative real part. May's argument fills that Jacobian with random interactions and finds stability lost once complexity, sigma*sqrt(S*C) for S units with connectance C and interaction strength sigma, crosses a threshold set by self-regulation; the argument assumes the interactions are fixed. Ferraro, Grilletta, Maritan, Suweis and Azaele linearize a general non-autonomous dynamics around a reference operating state and model the resulting parameters as stochastic processes, the minimal extension of static random interactions to time-varying ones (arXiv 2603.28464, 2026). They derive exact stability bounds that generalize complexity-stability theory to dynamically varying systems and find that temporal variability allows systems to remain stable even when their instantaneous Jacobian would predict instability; in the generalized Lotka-Volterra equations they numerically find that time-varying interactions systematically postpone the onset of replica-symmetry breaking. Distinct from community stability regime inference, which reads a community's stability regime from abundance time series under random interactions and environmental noise, this concept lets the interactions themselves vary in time and shows that a frozen snapshot of the Jacobian does not decide stability.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy.random.default_rng fills an S by S matrix with off-diagonal entries of standard deviation sigma and a diagonal of -1, and np.linalg.eigvals shows the eigenvalues filling a disk of radius sigma*sqrt(S) about -1, so stability fails near sigma*sqrt(S) = 1. Redrawing or modulating the matrix over time and integrating dx/dt = A(t)x with scipy.integrate.solve_ivp compares the growth of |x| with the frozen prediction.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ with Eigen holds the Jacobian as an Eigen::MatrixXd filled from std::normal_distribution, and Eigen::EigenSolver returns its spectrum, so a loop can record the largest real part as sigma*sqrt(S) crosses 1. For the time-varying case a fixed-step integrator updates the entries as Ornstein-Uhlenbeck processes and tracks log of the state norm over elapsed time, an estimate of the top Lyapunov exponent.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a time-varying Jacobian is a function of time returning a matrix as a 2D array, so a closure (lambda (tt) ...) can return a frozen, switching or randomly redrawn interaction matrix. An Euler stepper advances dx/dt = A(t)x, and comparing (log (norm x)) divided by elapsed time after many steps with the largest real eigenvalue of each frozen matrix tests whether variation has rescued stability.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-community-stability-regime-inference",
      description: "Community stability regime inference reads a community's stability regime from abundance time series through a mean-field reduction of random interactions under environmental noise; this concept keeps the random-interaction picture but lets the interactions themselves evolve as stochastic processes, which moves the complexity-stability bound.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-periodic-forcing-community-stability",
      description: "Both drop the frozen-interaction assumption: under slow periodic forcing local stability follows the time average of the instantaneous spectral edge, while here stochastically varying interactions give exact bounds that can certify stability despite an unstable instantaneous Jacobian.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-gain-bounded-online-controller-updates",
      description: "It is the converse case: switching among controllers that each stabilize when frozen can destabilize a loop, while here variation can stabilize a system whose frozen Jacobian is unstable, so frozen spectra settle neither direction.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-non-normal-route-to-chaos",
      description: "Both show instantaneous eigenvalues misjudging a system: a map can be chaotic although its Jacobian eigenvalues stay inside the unit disk, and a time-varying system can stay stable although its instantaneous Jacobian has unstable eigenvalues.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
