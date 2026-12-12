/**
 * Equivariant Hopf Wave Selection -- mathematics concept (August-2026 arXiv scan, Calculus wing).
 *
 * Source: arXiv:2608.24376 (2026).
 *
 * @module departments/mathematics/concepts/equivariant-hopf-wave-selection
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 46 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const equivariantHopfWaveSelection: RosettaConcept = {
  id: "math-equivariant-hopf-wave-selection",
  name: "Equivariant Hopf Wave Selection",
  domain: 'mathematics',
  description:
    "A Hopf bifurcation occurs when a steady state loses stability because a complex-conjugate pair of eigenvalues of its linearization crosses the imaginary axis, and an oscillation is born. When the equations on a periodic one-dimensional domain are unchanged by translations and by reflection, the symmetry group O(2), the critical eigenvalue at a nonzero wavenumber is doubled: a left-moving and a right-moving wave mode go unstable together. A center manifold reduction replaces the PDE near onset by amplitude equations for these two modes, the normal form, whose primary branches are traveling waves (one amplitude zero) and standing waves (equal amplitudes). Two cubic normal form coefficients decide which branch appears and whether it is stable. The cited paper derives closed form formulas for both coefficients for two-component systems with conservative polynomial differential nonlinearities, expressed in the array of nonlinear PDE coefficients and the spectral data of the linearization, and gives verifiable conditions under which the reduction is valid (arXiv 2608.24376, 2026). Distinct from solitons and blow-up dynamics, which describe localized waves and singularity formation in nonlinear PDEs, this concept is local bifurcation theory, where symmetry forces a choice between two periodic wave patterns.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the threshold is found numerically: numpy.linalg.eigvals on the 2x2 Fourier symbol of the linearization at each wavenumber locates the mode whose trace vanishes while the determinant stays positive. scipy.integrate.solve_ivp then integrates the two amplitude equations from a random start; the final state, one amplitude zero or both equal, shows whether coefficients a and b select a traveling or a standing wave.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the Fourier symbol at each wavenumber as an Eigen::Matrix2d and uses Eigen::EigenSolver to find the mode whose eigenvalues reach the imaginary axis. The amplitude pair is a std::array<double, 2> advanced by a fourth-order Runge-Kutta stepper from boost::numeric::odeint; a short program sweeps a grid of cubic coefficients and tabulates whether one amplitude decays to zero (traveling) or the two equalise (standing).",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the normal form is data: each amplitude equation is an s-expression such as (* r1 (+ lam (* a r1 r1) (* b r2 r2))), so a small symbolic differentiator builds the Jacobian at the traveling and standing equilibria and returns the signs of its eigenvalues. A function (select-wave a b) then maps the two cubic coefficients to one of the symbols traveling, standing or neither, making the selection rule an explicit table.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-solitons",
      description: "Solitons are localized nonlinear waves that persist in equations such as NLS and KdV, whereas the traveling and standing waves here are spatially periodic patterns that bifurcate from a uniform state at a stability threshold.",
    },
    {
      type: "dependency",
      targetId: "math-polynomial-spectral-projectors",
      description: "For each wavenumber the linearization is a 2x2 Fourier symbol, and projecting onto its critical eigenvector with the adjoint eigenvector is a matrix spectral projector, the tool the center manifold reduction relies on.",
    },
    {
      type: "dependency",
      targetId: "math-euler-formula",
      description: "The critical modes are complex exponentials in space and time, and the Euler formula converts the real part of the sum of a left-moving and a right-moving exponential into the standing wave 2 cos(kx) cos(wt).",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-tool-reliance-bistability",
      description: "Both explain a choice between coexisting outcomes by nonlinear feedback: there a self-reinforcing reliance loop yields two stable states, here cubic interaction between two wave amplitudes decides whether a traveling or a standing wave survives.",
    },
    {
      type: "analogy",
      targetId: "math-multiple-time-scales-method",
      description: "Equivariant Hopf wave selection lets two cubic normal-form coefficients choose between traveling and standing waves when two wave modes go unstable together, while the multiple time scales method imposes secularity conditions to get slow amplitude equations for a master set of retained modes.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-delay-connectivity-oscillation-threshold",
      description: "Equivariant Hopf wave selection uses two cubic normal-form coefficients to choose a traveling or standing wave when, under O(2) symmetry, two wave modes go unstable together; the delay connectivity oscillation threshold locates Hopf onset in delayed networks, where greater connectivity lowers the required delay.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
