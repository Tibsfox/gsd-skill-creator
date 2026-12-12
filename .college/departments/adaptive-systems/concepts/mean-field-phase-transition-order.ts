/**
 * Mean-Field Phase Transition Order -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2510.20094 (2025).
 *
 * @module departments/adaptive-systems/concepts/mean-field-phase-transition-order
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 44 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const meanFieldPhaseTransitionOrder: RosettaConcept = {
  id: "adaptive-systems-mean-field-phase-transition-order",
  name: "Mean-Field Phase Transition Order",
  domain: 'adaptive-systems',
  description:
    "In a mean-field system of many noisy interacting particles the population density feeds back on every particle, so the uniform state can lose stability as noise weakens and ordered states branch off. The order of the transition says how this happens: continuously, with the ordered state growing from zero amplitude (a supercritical bifurcation), or discontinuously, with a finite-amplitude state taking over as global free-energy minimiser while the uniform state is still locally stable (typical of a subcritical bifurcation, with coexistence and hysteresis). Balasubramanian, Banerjee and Rigollet (arXiv 2510.20094, 2025) show that stationary solutions of McKean-Vlasov equations on the circle are exactly the solutions of an infinite quadratic system over Fourier coefficients, derive analytic expressions for the bifurcations' shape (supercritical, critical, subcritical or transcritical), and identify discontinuous phase transitions with points of non-differentiability of the minimum free energy map. For the Noisy Mean-Field Transformer model, whose inverse temperature β changes the geometry of its bifurcations, they determine the exact threshold β_0≃2.447 separating continuous and discontinuous phase transitions; the same threshold marks the change of the first bifurcation from supercritical to subcritical. Distinct from the mean-field Langevin concept, which covers the gradient-flow dynamics and one sharp temperature transition; this adds the classification of a transition's order.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python truncates the Fourier system: hold the real coefficients c_-K..c_K of an even density as a two-sided numpy array, write the stationary condition as a quadratic residual (a product of functions is np.convolve of two such arrays, cut back to |k| <= K) and solve it with scipy.optimize.fsolve from several starts. Sweeping beta and plotting |c_1| for each root shows whether the ordered branch leaves zero continuously or appears at finite size.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ evaluates a Landau-type free energy F(m) = -mu m^2/2 - g m^4/4 + m^6/6 on a std::vector<double> grid and takes std::min_element for each mu, storing the minimum value and the minimiser. A finite difference of the minimum values across mu shows a jump in slope when g > 0 and no jump in slope when g < 0, the numerical signature that separates a discontinuous transition from a continuous one.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the amplitude equation is data: (defun rhs (m mu g) (+ (* mu m) (* g m m m) (- (expt m 5)))). A function (branches mu g) returns the list of equilibria by solving the quadratic in m squared, and (classify g) returns 'supercritical or 'subcritical from the sign of the cubic coefficient. Mapping branches over a list of mu values prints the bifurcation diagram as nested lists.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-wasserstein-gradient-flow-langevin",
      description: "Mean-field Langevin dynamics supplies the interacting-particle flow and its entropy-regularized free energy; this concept takes the stationary states of such a flow and classifies how the minimiser changes with temperature, continuously or by a jump.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-tool-reliance-bistability",
      description: "Both describe a self-reinforcing loop with two coexisting stable states and a jump between them; the subcritical branch of a mean-field transition is the same bistable shape, with free energy deciding which state is the global minimiser.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-conformity-induced-ergodicity-breaking",
      description: "The conformity concept has a critical sensitivity beyond which a population locks in; whether such a transition is continuous or discontinuous is the question this concept answers through the bifurcation type and, where a free energy exists, its minimum.",
    },
    {
      type: "analogy",
      targetId: "math-equivariant-hopf-wave-selection",
      description: "In both, a symmetric state loses stability at a critical parameter and the coefficients of a small-amplitude expansion decide what emerges: which wave pattern in the Hopf case, a supercritical or subcritical branch of stationary states here.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-exact-oscillator-population-reduction",
      description: "Mean-field phase transition order recasts stationary McKean-Vlasov solutions as an infinite quadratic system over Fourier coefficients; exact oscillator population reduction collapses Stuart-Landau populations, for certain couplings, onto ODE systems of seven or, with Cauchy frequencies, five dimensions capturing quasiperiodic solutions and chaos.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-invasion-criteria-backward-bifurcation",
      description: "Mean-field phase transition order ties discontinuous transitions to a finite-amplitude state winning while the uniform state stays locally stable; invasion criteria backward bifurcation finds a counterpart in spatial replicator dynamics, where invasion rates at boundary states miss the stable coexistence it creates.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
