/**
 * Kantian Equilibrium Universalization -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2611.34536 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/kantian-equilibrium-universalization
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 313 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const kantianEquilibriumUniversalization: RosettaConcept = {
  id: "agent-kantian-equilibrium-universalization",
  name: "Kantian Equilibrium Universalization",
  domain: 'agent-systems',
  description:
    "In a Kantian equilibrium each agent plays the action it would want all agents to adopt; in a symmetric game this corresponds to an optimal common policy, whereas the Nash equilibria most MARL algorithms target are Pareto-inefficient in many mixed-motive games. Kant-Q (arXiv 2611.34536, 2026) learns over action profiles in which all agents play the same action, so each update samples a single-agent MDP and inherits Q-learning's convergence guarantees. The authors prove that every symmetric Markov game has a pure Kantian equilibrium, that all agents' Q-tables converge to one limit whose greedy policy is such an equilibrium, and that in a subclass of symmetric monotone games it is Pareto-efficient among pure strategy profiles and strictly individually rational. On the iterated Prisoner's Dilemma and the GovSim fishery with up to 200 agents, Kant-Q learns the Kantian equilibrium while the baselines underperform. Distinct from the symmetry trap, where identical agents cannot break ties when dividing work, this puts symmetry to use: agents learn one common policy, Pareto-efficient in a subclass of symmetric monotone games. Implication for building agent systems: when copies of one model interact, design for the shared policy, not each copy's best response.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-homogeneous-agent-symmetry-trap",
      description: "Both concern identical agents facing one another: the symmetry trap shows they cannot break ties when dividing work, while universalization exploits that symmetry by optimizing one shared policy in mixed-motive games.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-equilibrium-guarantees-versus-learning-dynamics",
      description: "An equilibrium guarantee does not show learners reach it; Kant-Q supplies both for symmetric Markov games, an existence proof for a pure Kantian equilibrium and convergence of its Q-learning to it.",
    },
    {
      type: "cross-reference",
      targetId: "agent-zero-cost-cooperation-failure",
      description: "Zero-cost cooperation failure treats cooperation as a capability agents can lack; Kantian universalization offers a solution concept for cooperation among copies of one system, with Pareto efficiency in a subclass of games.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
