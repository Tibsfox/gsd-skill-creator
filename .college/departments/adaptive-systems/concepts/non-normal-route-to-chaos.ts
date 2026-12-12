/**
 * Non-Normal Route to Chaos -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel B — Control-Theoretic Roots wing).
 *
 * Source: arXiv:2603.08191 (2026).
 *
 * @module departments/adaptive-systems/concepts/non-normal-route-to-chaos
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 76 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const nonNormalRouteToChaos: RosettaConcept = {
  id: "adaptive-systems-non-normal-route-to-chaos",
  name: "Non-Normal Route to Chaos",
  domain: 'adaptive-systems',
  description:
    "In an iterated map of dimension above one, perturbations evolve by Jacobian products, and eigenvalues inside the unit disk are usually read as contraction. That reading holds for normal Jacobians, but a non-normal Jacobian, one whose eigenvectors are not orthogonal, can keep every eigenvalue inside the unit disk while its largest singular value exceeds one, so some directions are stretched before they decay. If the dynamics keep returning stretched directions to the inputs stretched most, the product grows and the maximal Lyapunov exponent turns positive. D. Sornette, V. R. Saiprasad and V. Troude construct four low-dimensional deterministic maps (partition-reinjected, phase-prescribed, feedback-driven, affine-reinjected) in which the instantaneous Jacobian remains spectrally stable on the attractor while increasing non-normality drives the maximal Lyapunov exponent through zero, giving sustained, not transient, chaos (arXiv 2603.08191, 2026). Their common signature is spectral radius ρ_traj^max < 1, singular value σ_traj^max > 1, maximum Lyapunov exponent λ1 > 0 and an increase of attractor dimension. Distinct from Lyapunov gradient stability, which reads growth from the top exponent of a Jacobian product and treats spectral radius near one as marginal, this concept shows that eigenvalue stability of every factor does not certify contraction.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy.linalg.eigvals and numpy.linalg.svd applied to each Jacobian along an orbit give the spectral radius and largest singular value side by side. The top Lyapunov exponent comes from pushing a tangent vector through successive Jacobians, renormalizing with numpy.linalg.norm and averaging the log growth; alternating [[0.5,2],[0,0.5]] with its transpose gives rho 0.5, sigma about 2.118 and an exponent near 0.750.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, Eigen::EigenSolver and Eigen::JacobiSVD on a fixed-size Eigen::Matrix2d return each Jacobian's eigenvalues and singular values. The exponent spectrum is estimated by QR re-orthonormalization: multiply an orthonormal frame by the next Jacobian, factor it with Eigen::HouseholderQR and accumulate log|R(i,i)|. Logging the largest eigenvalue modulus and singular value per step exposes the signature rho < 1, sigma > 1, lambda1 > 0.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, a 2x2 Jacobian is a list of two rows, and short functions return its trace, determinant, eigenvalue moduli from the characteristic quadratic, and largest singular value as the square root of the top eigenvalue of (transpose J) times J. A tail-recursive loop pushes a tangent vector through a list of Jacobians, renormalizing and summing logarithms, so spectral radius and exponent can be compared.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "adaptive-systems-lyapunov-gradient-stability",
      description: "Builds on reading growth from the top Lyapunov exponent of a Jacobian product, and adds that a spectral radius below one in every factor does not bound that exponent when the Jacobians are non-normal.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-gain-bounded-online-controller-updates",
      description: "Same shape in feedback control: a retuned loop is a switched system in which each controller may stabilise the plant alone, just as each non-normal Jacobian here is spectrally stable while their alternation grows.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-lorenz-predictability-limit",
      description: "Lorenz's system is the classic case in which a positive maximal Lyapunov exponent limits prediction; the non-normal route reaches a positive exponent while every Jacobian eigenvalue on the attractor stays inside the unit disk.",
    },
    {
      type: "analogy",
      targetId: "math-biorthogonal-directed-graph-fourier",
      description: "Both start from a non-normal operator with non-orthogonal eigenvectors: on a directed graph this breaks energy preservation of an orthogonal Fourier transform, and in a map it lets norms grow while eigenvalues promise decay.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
