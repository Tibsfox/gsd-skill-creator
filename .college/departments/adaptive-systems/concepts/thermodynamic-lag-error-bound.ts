/**
 * Thermodynamic Lag Error Bound -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2608.23764 (2026).
 *
 * @module departments/adaptive-systems/concepts/thermodynamic-lag-error-bound
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 54 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const thermodynamicLagErrorBound: RosettaConcept = {
  id: "adaptive-systems-thermodynamic-lag-error-bound",
  name: "Thermodynamic Lag Error Bound",
  domain: 'adaptive-systems',
  description:
    "A system that computes on a time-varying input by relaxing toward a state set by that input generally answers late: its internal state equilibrates on a finite timescale, so its output lags a changing environment and the lag is a computational error. The durable point is that this error is constrained thermodynamically and not only by design. The cited paper (arXiv 2608.23764, 2026) shows that for reversible continuous-time Markov networks the error admits a universal thermodynamic bound: decomposing the total error into representation and lag contributions, it derives an inequality relating the lag error to the entropy production rate and a memory time equal to the integrated equilibrium autocorrelation of the output observable. The bound implies that accurate dynamical computation requires either substantial dissipation or long-lived memory encoded in slowly relaxing modes, and the principles are demonstrated in artificial Markov networks and in models of biochemical information processing. Distinct from the internal model principle concept, which says what structure a tracker must contain: this one adds what tracking costs, a limit on lag error set by entropy production and memory time.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python integrates the master equation dp/dt = W(t) p with scipy.integrate.solve_ivp for a rate matrix W whose rates follow the input under detailed balance. From p(t) it computes the lag as the gap between the output mean and its instantaneous-equilibrium value, the entropy production rate as a sum over edges of net flux times log flow ratio, and a memory time with scipy.integrate.trapezoid over the equilibrium autocorrelation.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the generator as an Eigen::MatrixXd rebuilt each time step from the current input and advances the probability vector with a fourth-order Runge-Kutta loop. The same loop accumulates, per edge, the net flux times std::log of the forward-to-backward flow ratio, giving the entropy production rate. An Eigen::SelfAdjointEigenSolver on the symmetrised generator yields the relaxation rates behind the memory time.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the network is a list of (from to rate-fn) edges, each rate a closure over the input, so driving the network is calling the closures at time t. (flux e p) and (force e p) are small functions and entropy production is (reduce #'+ (mapcar (lambda (e) (* (flux e p) (force e p))) edges)). For the two-state case exact rationals give the lag v/k directly, and only the logarithm needs floats.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-internal-model-principle-observers",
      description: "The internal model principle states what dynamics a tracker must contain to follow a signal; this concept states a thermodynamic limit on how accurately a stochastic network can follow one, through entropy production and memory time.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-graded-information-processing-capacity",
      description: "Both ask what a driven dynamical system can compute from its input history: that concept splits capacity into sectors of functions of the history, this one bounds the lag error of the computation thermodynamically.",
    },
    {
      type: "dependency",
      targetId: "math-poincare-log-sobolev-functional-inequalities",
      description: "For a reversible Markov chain the Poincare constant is the relaxation time of its slowest mode, the kind of timescale that sets how long an output observable's equilibrium autocorrelation persists.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-living-circuits-adaptive-dissipation",
      description: "Both tie what a driven network can do to the energy it dissipates: living circuits adapt their architecture to per-edge dissipation, while here entropy production limits how closely an output follows its input.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dissipation-buys-information-reliability",
      description: "The thermodynamic lag error bound relates a reversible Markov network's lag error to entropy production and memory time; dissipation buys information reliability shows that in Langevin dynamics, short-time fluctuations of predictability shrink with dissipation and grow with dynamical activity.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-positional-information-area-law-bound",
      description: "The thermodynamic lag error bound makes accurate dynamical computation cost dissipation or long-lived memory; the positional information area-law bound caps positional information in short-range discrete-state systems, which long-range correlations can bypass via effective integral feedback.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-predictive-record-maintenance-cost",
      description: "The thermodynamic lag error bound holds universally for reversible Markov networks tracking a time-varying input; predictive record maintenance cost gives a universal low-power bound for chemical memories fed by sparse samples, independent of network topology.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
