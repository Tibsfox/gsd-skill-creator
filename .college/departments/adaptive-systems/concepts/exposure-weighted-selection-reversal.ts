/**
 * Exposure-Weighted Selection Reversal -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2611.25205 (2026).
 *
 * @module departments/adaptive-systems/concepts/exposure-weighted-selection-reversal
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 83 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const exposureWeightedSelectionReversal: RosettaConcept = {
  id: "adaptive-systems-exposure-weighted-selection-reversal",
  name: "Exposure-Weighted Selection Reversal",
  domain: 'adaptive-systems',
  description:
    "A population can revise strategies by encounter and signal: an agent meets a candidate strategy at some rate, receives a noisy payoff signal about it, and adopts it after a favorable one. Informative signals alone do not make the dynamics payoff-monotone, so that better strategies grow faster, because a strategy's growth also depends on how often it is seen relative to how common it is. Wu (arXiv 2611.25205, 2026) distinguishes the monotone likelihood ratio property (MLRP) of signals from effective MLRP, which accounts for exposure relative to population shares and determines whether better-performing strategies grow faster. Random population encounters preserve MLRP and generate payoff-monotone evolution. When exposure sufficiently favors rare strategies, effective MLRP is violated near strict pure Nash equilibria, rendering them unstable; when exposure sufficiently favors popular strategies, it is violated near non-Nash pure states, allowing them to remain locally stable. Even when signals satisfy MLRP, differences in strategy exposure can reverse their evolutionary implications and alter equilibrium predictions. Distinct from equilibrium guarantees versus learning dynamics, which shows that equilibrium bounds need not describe learning trajectories, this concept names a mechanism, exposure relative to share, and the condition, effective MLRP, that decide which pure states selection stabilizes.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python integrates the two-strategy flow dx/dt = (1-x)*eA*sA - x*eB*sB with scipy.integrate.solve_ivp, where exposure eA = x*kA/(x*kA + (1-x)*kB) and the minority strategy's multiplier k is r. With sA = 0.6 and sB = 0.4, r = 1 sends x to 1, r = 2 pushes it toward 0.5 away from the strict Nash state, and r = 0.5 traps starts below 0.5 at the worse all-B state.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ runs the revision process as an agent-based simulation: a std::vector<char> of strategies, a std::discrete_distribution that draws the candidate each reviser is shown with weights share times exposure multiplier, and a std::bernoulli_distribution for the favourable signal. Starting near all-A with a minority boost r = 2 shows B invading the strict equilibrium, since r*sB = 0.8 exceeds sA = 0.6.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the effective comparison is one small function, (defun effective (k s) (* k s)), applied to each strategy's exposure multiplier k, proportional to its exposure relative to share, and favourable-signal probability s. Mapping it over (1 0.6) for A and (2 0.4) for B gives 0.6 against 0.8, so the effective ordering reverses the signal ordering; a (loop for x from 0.05 to 0.95 by 0.1 ...) tabulates the sign of dx/dt at each share.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-equilibrium-guarantees-versus-learning-dynamics",
      description: "Equilibrium guarantees versus learning dynamics shows that where learners could rest need not be where their updates go; exposure weighting supplies one mechanism, able to repel dynamics from strict Nash equilibria or hold them at non-Nash states.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-soft-update-equilibrium-selection",
      description: "Soft-update equilibrium selection shows that details of a learning rule decide which equilibrium agents reach; exposure-weighted selection shows the same for revision by encounter and signal, where exposure relative to share can even stabilise a non-Nash state.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-selection-as-large-deviation-conditioning",
      description: "Both write a selection dynamic as a base process plus a reweighting: large-deviation conditioning tilts mutation-only paths by fitness, while exposure weighting multiplies signal-driven adoption by exposure relative to share, which can overturn the payoff ordering.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-information-diversity-update-rules",
      description: "Both show that sampling, not only payoffs, shapes which strategies spread: information-diversity rules vary how many groups and peers a learner consults on a hypergraph, while exposure weighting varies how often each strategy is seen.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
