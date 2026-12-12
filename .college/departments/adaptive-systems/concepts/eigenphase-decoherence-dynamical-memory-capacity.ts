/**
 * Eigenphase Decoherence Dynamical Memory Capacity -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2609.07341 (2026).
 *
 * @module departments/adaptive-systems/concepts/eigenphase-decoherence-dynamical-memory-capacity
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 118 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const eigenphaseDecoherenceDynamicalMemoryCapacity: RosettaConcept = {
  id: "adaptive-systems-eigenphase-decoherence-dynamical-memory-capacity",
  name: "Eigenphase Decoherence Dynamical Memory Capacity",
  domain: 'adaptive-systems',
  description:
    "An associative network can store memories that move: with nonreciprocal couplings that map each state of a stored sequence onto the next, retrieval follows a limit cycle or a chaotic orbit instead of settling at a fixed point. Asymmetric coupling matrices generally have complex eigenvalues, and the angles of those eigenvalues, the eigenphases, govern how the network's delayed echo of its own past and the noise from other stored memories combine. Miguel Aguilera and Daniele De Martino derive a dynamical mean-field theory, through a path integral under quenched disorder, for nonreciprocal networks storing an extensive number of dynamical attractors (arXiv 2609.07341, 2026). With coherently aligned eigenvalues, retarded self-interactions and quenched noise feed back destructively: zero eigenphase (fixed points) recovers the classical equilibrium capacity bound, while for limit cycles retrieval collapses far below it. For uniformly distributed eigenphases these self-interactions and much of the noise cancel, reducing the dynamics to an effective single-spin process and amplifying capacity substantially; simulations of limit-cycle and chaotic attractors validate this. Distinct from attractor bifurcation memory formation, which treats memories as point attractors that learning creates and destroys, this concept stores cycles and chaotic orbits whose capacity is set by eigenphase spread.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python NumPy builds a cycle store J = sum over mu of np.outer(xi[mu + 1], xi[mu]) / N from mutually orthogonal ±1 patterns taken as rows of scipy.linalg.hadamard(N), and np.linalg.eigvals returns its spectrum while np.angle gives the eigenphases. Comparing abs(np.exp(1j * tau * phases).sum()) for aligned and for evenly spread phases over several lags tau shows the delayed echo adding up or cancelling.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the patterns are columns of an Eigen::MatrixXd and the nonreciprocal store J is accumulated as a sum of outer products xi_next * xi.transpose() / N. Eigen::EigenSolver yields std::complex<double> eigenvalues whose std::arg is the eigenphase, and summing std::pow(lambda, tau) over the spectrum gives the trace of J to the power tau, the delayed self-echo at lag tau, checkable by repeated multiplication.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "Common Lisp has complex numbers built in: (cis theta) is e to the i theta and (phase z) returns an eigenvalue's angle. A list of L-th roots of unity is (loop for k below L collect (cis (/ (* 2 pi k) L))), and summing (expt z tau) over that list with reduce gives L when tau is a multiple of L and zero, up to rounding, otherwise: the cancellation behind decoherence.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "adaptive-systems-attractor-bifurcation-memory-formation",
      description: "Attractor bifurcation memory formation treats each memory as a point attractor that learning creates or destroys; eigenphase decoherence extends memory to limit cycles and chaotic orbits, whose storage capacity depends on the eigenphase spread of the couplings.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-critical-load-for-stability",
      description: "The critical load for stability separates how many fixed points can exist from how many stay stable, while eigenphase decoherence recovers the classical equilibrium capacity bound at zero eigenphase, the fixed-point case of coherently aligned eigenvalues.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-multi-timescale-energy-sequence-memory",
      description: "Both store sequences rather than static patterns: multi-timescale energy sequence memory shifts an energy landscape with a slow, asymmetrically interacting modulatory population, while eigenphase decoherence uses nonreciprocal couplings whose eigenphase spread sets how many dynamical attractors fit.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-cue-driven-synchronization-recall",
      description: "Both treat memories that are dynamical rather than static: cue-driven synchronization recall makes retrieval from a riddled basin reliable by driving the system with a temporal cue, while eigenphase decoherence sets how many such attractors fit.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
