/**
 * Exact Oscillator Population Reduction -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2608.04000 (2026).
 *
 * @module departments/adaptive-systems/concepts/exact-oscillator-population-reduction
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 77 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const exactOscillatorPopulationReduction: RosettaConcept = {
  id: "adaptive-systems-exact-oscillator-population-reduction",
  name: "Exact Oscillator Population Reduction",
  domain: 'adaptive-systems',
  description:
    "A population of coupled limit-cycle oscillators, each driven by a shared mean field, has one state per member, yet for special couplings its whole time-dependent dynamics collapse exactly onto a few ordinary differential equations; describing each oscillator by its phase alone discards amplitude and, with it, some collective behaviour. Watanabe-Strogatz (WS)-type theories reduce identical oscillators to low-dimensional ODEs together with constants of motion, and Ott-Antonsen (OA) ansatz-type theories reduce infinite heterogeneous populations to attracting low-dimensional manifolds; for the Kuramoto model with Cauchy-distributed frequencies the OA ansatz leaves one equation for the order parameter. Kai Tokunaga shows that populations of Stuart-Landau oscillators, whose amplitude is a dynamical variable, admit exact reductions for certain forms of coupling (arXiv 2608.04000, 2026): the WS-type reduction yields a seven-dimensional ODE system, and the OA-type reduction a five-dimensional one when natural frequencies follow a Cauchy distribution. The reductions capture dynamics in which amplitude plays an essential role, which phase-oscillator populations and their reductions cannot capture, as well as quasiperiodic solutions and chaos. Distinct from mean-field phase transition order, which classifies how stationary states branch from the uniform state, this concept reduces the full time-dependent population dynamics, amplitude included.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, N Stuart-Landau oscillators form a numpy complex array z, and scipy.integrate.solve_ivp integrates dz/dt = (mu + i omega) z - |z|^2 z plus a mean-field coupling term. Drawing omega from scipy.stats.cauchy and recording the mean of z and of z/|z| each step separates amplitude from phase coherence; the same script integrates the Kuramoto Ott-Antonsen equation for the phase-only comparison.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, the population is a std::vector<std::complex<double>> advanced by a fourth-order Runge-Kutta loop, with the mean field formed by std::accumulate at each stage. Sampling natural frequencies with std::cauchy_distribution and logging |mean z| beside the phase coherence |mean z/|z|| shows how amplitude and phase each shape the collective signal, and a low-dimensional ODE run alongside can be checked against the full population.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, complex numbers are built in, so each oscillator is one complex value and the population a vector; a step function maps (lambda (z) (+ z (* dt (rhs z mean-field)))) across it. One reducer sums with + and divides by N for the mean field, a second first divides each z by its abs, so a short loop prints amplitude-weighted and phase-only order parameters across a sweep of coupling strengths.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-mean-field-phase-transition-order",
      description: "Mean-field phase transition order classifies how stationary states of a noisy population branch from the uniform state; exact oscillator reduction follows the full time-dependent dynamics of an oscillator population in a few ODEs, amplitude included.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-convergence-versus-structural-stability",
      description: "Both study coupled oscillator populations: that concept separates convergence to one attracting phase pattern from robust global dynamics of the relative phases, while this one replaces the population by an exact low-dimensional system that keeps amplitude.",
    },
    {
      type: "dependency",
      targetId: "math-sharp-propagation-of-chaos",
      description: "The Ott-Antonsen-type reduction acts on the infinite-population limit of a heterogeneous oscillator ensemble, and propagation of chaos is the principle that justifies replacing many interacting units by such a mean-field description.",
    },
    {
      type: "cross-reference",
      targetId: "math-multiple-time-scales-method",
      description: "A multiple-time-scales expansion of a weakly nonlinear oscillator near a Hopf bifurcation yields the Stuart-Landau amplitude equation; this concept then reduces whole populations of such amplitude-bearing oscillators exactly to a few ODEs.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
