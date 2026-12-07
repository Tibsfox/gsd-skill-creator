/**
 * Multiple Time Scales Method -- mathematics concept (December-2026 arXiv, Calculus wing).
 *
 * Source: arXiv:2612.01562 (2026).
 *
 * @module departments/mathematics/concepts/multiple-time-scales-method
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 77 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const multipleTimeScalesMethod: RosettaConcept = {
  id: "math-multiple-time-scales-method",
  name: "Multiple Time Scales Method",
  domain: 'mathematics',
  description:
    "The method of multiple time scales approximates a weakly nonlinear oscillator: a system whose linear part oscillates and whose nonlinear terms carry a small factor epsilon. A power series in epsilon fails for t of order 1/epsilon, because its corrections contain secular terms that grow unboundedly. The method treats a fast time T0 = t and a slow time T1 = epsilon t as independent. The linear order-1 problem gives fast modal oscillations A_k(T1) exp(i omega_k T0); at order epsilon, forcing at a natural frequency would be secular, and setting its coefficient to zero, the secularity condition, yields slow equations for the amplitudes. The paper makes the method computable for large systems of differential and difference equations (arXiv 2612.01562, 2026): it identifies exact and near-resonant interactions from the linear spectrum and the polynomial nonlinearities, builds a master set of retained modes, and needs the full spectrum but only the eigenvectors associated with the retained modes, which can reduce the computational cost. Distinct from equivariant Hopf wave selection, which obtains amplitude equations by centre-manifold and normal-form reduction at one symmetric onset, this method removes secular terms across many resonant modes in continuous and discrete time.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the method is checked against simulation: scipy.integrate.solve_ivp integrates the Rayleigh oscillator x'' + x = eps*(x' - x'**3/3) for eps = 0.05, and the envelope of x is compared with the amplitude equation da/dt = eps*(a/2 - a**3/8), whose stable fixed point a = 2 predicts the limit cycle. For many modes numpy.linalg.eigvalsh gives the squared frequencies and a loop flags resonant sums.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ a large system is stored as a mass-normalised stiffness matrix in Eigen; SelfAdjointEigenSolver with the EigenvaluesOnly option returns all squared frequencies without eigenvectors, a loop over index pairs and triples stores resonant combinations in a std::vector of small structs, and only retained modes get eigenvectors. The slow amplitude equations then run as a Runge-Kutta loop over std::complex<double> values.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the expansion is symbolic: a polynomial nonlinearity is an s-expression, and substituting x0 = A exp(i T0) plus its conjugate yields a list of terms tagged by integer frequency combinations. A short function keeps the terms whose combined frequency matches a natural frequency and returns them as secularity conditions; Maxima, written in Common Lisp, does the same expansion with its own simplifier.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "math-equivariant-hopf-wave-selection",
      description: "Both reduce oscillatory dynamics to slow complex amplitude equations; the Hopf concept gets them by centre-manifold and normal-form reduction at one symmetric onset, while multiple scales removes secular terms across many resonant modes.",
    },
    {
      type: "dependency",
      targetId: "math-euler-formula",
      description: "The fast modal oscillations are written as A exp(i omega T0) plus a conjugate, and resonance bookkeeping adds frequencies in exponents, which rests on Euler's formula linking exponentials to cosines and sines.",
    },
    {
      type: "cross-reference",
      targetId: "math-exponential-decay",
      description: "For a lightly damped oscillator the secularity condition A' = -A gives an amplitude decaying like exp(-epsilon t), so exponential decay appears as the slow envelope of a fast oscillation.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-koopman-generator-edmd-approximation",
      description: "Both describe nonlinear dynamics through linear modal structure: EDMD fits a finite matrix to the Koopman generator from data, while multiple scales keeps the exact linear modes and lets their amplitudes drift slowly.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
