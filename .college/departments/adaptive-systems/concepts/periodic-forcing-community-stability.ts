/**
 * Periodic Forcing Community Stability -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2608.14081 (2026).
 *
 * @module departments/adaptive-systems/concepts/periodic-forcing-community-stability
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 109 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const periodicForcingCommunityStability: RosettaConcept = {
  id: "adaptive-systems-periodic-forcing-community-stability",
  name: "Periodic Forcing Community Stability",
  domain: 'adaptive-systems',
  description:
    "A large community resting near an equilibrium answers small perturbations through its interaction matrix. In a static world it is locally stable when the rightmost eigenvalue of that matrix has negative real part, but when the environment cycles the matrix cycles with it, no single snapshot of eigenvalues settles the question, and the verdict belongs to the maximal Lyapunov exponent of the time-varying linear system. Nag Chowdhury (arXiv 2608.14081, 2026) develops an analytical framework for local stability of complex communities under periodic environmental forcing: in slowly varying environments and under a large-system approximation, the maximal Lyapunov exponent can be approximated by the time-averaged rightmost spectral edge of the instantaneous interaction matrix, yielding explicit stability criteria. Within the random-matrix ensembles considered, the framework predicts a topology-dependent ordering of local perturbation stability, supported by numerical simulations, and beyond the adiabatic regime rapid environmental oscillations dynamically stabilize otherwise unstable ecosystems, a high-frequency rescue effect absent from static theories. Distinct from community stability regime inference, which infers the regime of stochastic Lotka-Volterra dynamics from abundance series, this concept gives the stability rule for deterministic periodic modulation of the interactions.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python integrates the perturbation equation dx/dt = A(t)x with scipy.integrate.solve_ivp, renormalizing the vector each period to estimate the maximal Lyapunov exponent, and compares it with np.mean over a time grid of np.linalg.eigvals(A(t)).real.max(), the instantaneous spectral edge. Sweeping the forcing frequency checks that the two agree when forcing is slow and shows where they part ways when it is fast, where rescue of an unstable community can appear.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ builds the monodromy matrix of one forcing period by stepping dX/dt = A(t)X from the identity with a fixed-step RK4 loop over Eigen::MatrixXd. Eigen::EigenSolver on that matrix gives the Floquet multipliers, and the log of the largest modulus divided by the period is the exact Lyapunov exponent, printed beside the time average of each snapshot's rightmost eigenvalue so the slow-limit rule can be checked.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the forcing is a closure: (lambda (tm) (matrix-add base (matrix-scale (cos (* omega tm)) mod))) returns the interaction matrix at time tm. A loop samples one period, an edge function takes the largest real eigenvalue part of each snapshot from a linear-algebra library such as magicl, and (/ (reduce #'+ edges) (length edges)) gives the slow-limit stability index, whose sign is the predicted verdict.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-community-stability-regime-inference",
      description: "Community stability regime inference reads the regime of stochastic Lotka-Volterra dynamics from abundance series; periodic forcing community stability gives the rule when the interaction matrix itself cycles deterministically with the environment, averaging its spectral edge in the slow limit.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-time-varying-complexity-stability-bound",
      description: "Both relax May's assumption that random interactions are fixed: the time-varying bound models linearized interactions as stochastic processes in time, while periodic forcing modulates them deterministically and finds a slow-limit averaging rule and a fast-forcing rescue.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-non-normal-route-to-chaos",
      description: "Both warn that snapshot eigenvalues do not settle perturbation growth: non-normal Jacobians with every eigenvalue inside the unit disk can still be chaotic, and a cycling interaction matrix is judged by its Lyapunov exponent, not by any one snapshot.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-delay-connectivity-oscillation-threshold",
      description: "Both make time part of the stability verdict: with delays, coupling strength and delay jointly decide between rest and oscillation, while under periodic forcing the time-averaged spectral edge decides in the slow limit and fast forcing can rescue.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
