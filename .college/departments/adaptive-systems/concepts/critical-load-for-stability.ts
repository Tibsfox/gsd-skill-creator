/**
 * Critical Load for Stability -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2507.10383 (2025).
 *
 * @module departments/adaptive-systems/concepts/critical-load-for-stability
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 117 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const criticalLoadForStability: RosettaConcept = {
  id: "adaptive-systems-critical-load-for-stability",
  name: "Critical Load for Stability",
  domain: 'adaptive-systems',
  description:
    "An attractor memory stores each pattern as a fixed point of recurrent dynamics, and recall from a noisy cue works only if that fixed point is dynamically stable, which for continuous-time rate dynamics holds when every eigenvalue of the Jacobian there has negative real part. A fixed point can exist without being stable, so a memory network has two capacities: how many fixed points it can hold and how many stay stable. Uri Cohen and Máté Lengyel develop a theory of the local stability of discrete fixed points in a broad class of networks with graded neural activities and noise, using random matrix theory on the bulk and outliers of the Jacobian spectra (arXiv 2507.10383, 2025). They show that either all fixed points are stable or all are unstable, depending on whether their number is below a critical load for stability, distinct from the classical critical capacity that measures the maximal number of achievable fixed points regardless of their stability. Their analysis highlights the computational benefits of sparse-like patterns and threshold-linear activation functions. Distinct from the bounded-synapse memory horizon, which bounds couplings so that new patterns overwrite the oldest, this concept separates a stability threshold from the count of fixed points that can exist.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python a short NumPy script forms the Jacobian J = -np.eye(N) + W @ np.diag(gain) at each stored fixed point, where gain holds the activation slopes there, calls np.linalg.eigvals and keeps the largest real part. Sweeping the number of stored patterns and recording that maximum for every pattern shows where it crosses zero, and a histogram of all eigenvalues separates the random-matrix bulk from the few outliers.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the couplings live in an Eigen::MatrixXd and the slopes in an Eigen::VectorXd, so J = W * gain.asDiagonal() minus the identity is one expression per fixed point. Eigen::EigenSolver returns complex eigenvalues; a loop over stored patterns stores each maximum real part in a std::vector<double>, and std::all_of or std::none_of reports whether every fixed point is stable at the current load or none is.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Common Lisp the couplings are a 2-D array and the slopes a vector; a function builds J with entry (a, b) equal to the coupling times the slope of unit b, minus 1 on the diagonal. For a 2-by-2 block the eigenvalues follow from the quadratic formula, and (every #'stable-p points) against (notany #'stable-p points) tests whether stability holds for all stored fixed points, for none, or for a mix.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "adaptive-systems-bounded-synapse-memory-horizon",
      description: "Bounded synapse memory horizon starts from the Hopfield store that falls into total confusion beyond a critical number of patterns and bounds the couplings so that the oldest patterns are overwritten instead; the critical load adds a separate threshold, below which all stored fixed points are stable and above which all are unstable.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-attractor-bifurcation-memory-formation",
      description: "Attractor bifurcation memory formation follows memories as attractors created and destroyed while learning moves the weights, whereas the critical load for stability asks, at a fixed number of stored patterns, whether every stored fixed point is linearly stable.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-time-varying-complexity-stability-bound",
      description: "Both locate a sharp stability threshold in the random-matrix spectrum of a linearization: May's complexity-stability bound, which that concept extends to time-varying interactions, does it for communities, and the critical load does it for stored memory patterns.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-eigenphase-decoherence-dynamical-memory-capacity",
      description: "Both read memory capacity from spectra: the critical load for stability uses Jacobian eigenvalues at stored fixed points, while eigenphase decoherence sets the capacity of networks storing limit cycles and chaotic orbits by the eigenphase spread of their couplings.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
