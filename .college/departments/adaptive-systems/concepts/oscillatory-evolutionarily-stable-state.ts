/**
 * Oscillatory Evolutionarily Stable State -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2601.01996 (2026).
 *
 * @module departments/adaptive-systems/concepts/oscillatory-evolutionarily-stable-state
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 95 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const oscillatoryEvolutionarilyStableState: RosettaConcept = {
  id: "adaptive-systems-oscillatory-evolutionarily-stable-state",
  name: "Oscillatory Evolutionarily Stable State",
  domain: 'adaptive-systems',
  description:
    "An evolutionarily stable state (ESS) is a population strategy that rare mutants cannot invade: the incumbent earns more against itself than a mutant earns against the incumbent, or, on a tie, earns more against the mutant than the mutant earns against itself. Every ESS is a Nash equilibrium, and under replicator dynamics, where a strategy's share grows at a per-capita rate equal to its payoff minus the mean, an ESS of a matrix game is an asymptotically stable rest point. Cycling populations need another notion, since a cycle is not a rest point. The paper (arXiv 2601.01996, 2026) supplies the missing evolutionary game-theoretic characterization of limit cycles: it defines an oscillatory ESS (OESS), proves it to be a stable limit cycle of replicator dynamics, and shows when an OESS is unique and, if there are multiple OESSes, where they are located in phase space. Nearby states approach such a cycle instead of drifting among neutral orbits. Distinct from equilibrium guarantees versus learning dynamics, which warns that static equilibrium notions can fail to describe non-convergent learning dynamics, this concept supplies a stability notion whose non-invasion property itself picks out a stable periodic orbit.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python writes the replicator equation as a right-hand side for scipy.integrate.solve_ivp, x' = x*(A@x - x@A@x), with the payoff matrix A as a NumPy array. A short program integrates from two nearby starts, records Poincare-section crossings with an event function, and checks whether the gap between the two trajectories' crossings shrinks from return to return, an attracting cycle, or persists, a neutral family, then integrates a rare mutant's payoff gap over one period.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds the population state in an Eigen::VectorXd and the payoff matrix in an Eigen::MatrixXd, and boost::numeric::odeint or a hand-written fourth-order Runge-Kutta loop integrates x_i' = x_i((Ax)_i - x.Ax). The program detects returns to a section, estimates the return-map slope from two nearby starts, and reports it as the cycle's nontrivial Floquet multiplier: magnitude below one means the cycle attracts.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "Lisp represents a population as a list of shares and the payoff matrix as a list of rows, so one Euler step of the replicator equation is a mapcar that multiplies each share by one plus dt times its payoff minus the mean. Iterating with loop and collecting states traces an orbit, and a function that sums a mutant's payoff gap along one period returns its exponential, the factor by which a rare mutant's share changes per cycle.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-equilibrium-guarantees-versus-learning-dynamics",
      description: "Equilibrium guarantees versus learning dynamics warns that a static equilibrium need not describe where non-convergent learners go; the oscillatory ESS supplies a non-invasion stability notion that itself picks out a stable periodic orbit of replicator dynamics.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-learning-cycle-spectral-stability",
      description: "Both decide which cycles of game dynamics are stable: learning-cycle spectral stability applies a spectral test to periodic sequences of strategy profiles, while the oscillatory ESS ties a stable limit cycle of replicator dynamics to resistance against rare mutants.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-chain-recurrence-complete-lyapunov-functions",
      description: "Chain recurrence and complete Lyapunov functions separate the recurrent part of a flow, periodic orbits included, from its gradient-like part with no game content; the oscillatory ESS singles out a stable periodic orbit by resistance to invading mutants.",
    },
    {
      type: "cross-reference",
      targetId: "math-equivariant-hopf-wave-selection",
      description: "Hopf bifurcation explains how an oscillation is born when a steady state loses stability through a complex-conjugate eigenvalue pair; the oscillatory ESS characterizes a stable oscillation by whether rare mutants can invade it, not by how it arose.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
