/**
 * Decentralized MARL Stationarity Limit -- adaptive-systems concept (arXiv 18-month scan 2025-2026, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2611.04072 (2026).
 *
 * @module departments/adaptive-systems/concepts/decentralized-marl-stationarity-limit
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 35 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const decentralizedMarlStationarityLimit: RosettaConcept = {
  id: "adaptive-systems-decentralized-marl-stationarity-limit",
  name: "Decentralized MARL Stationarity Limit",
  domain: 'adaptive-systems',
  description:
    "A network of agents shares one objective, the long-run average reward of the whole network, but each adjusts its own policy using only information within k hops. Two obstacles then separate gradient-style learning from the best joint policy: multiagency, where each agent independently optimizes its policy, and partial observability, where agents have limited visibility into the global state. A joint policy at which no agent can improve by a small change of its own is stationary, yet a coordinated change by several agents might still raise the shared reward. Zhang, Murthy, Shi and Wierman (arXiv 2611.04072, 2026) give impossibility results for convergence to globally optimal joint policies in this setting, conclude that decentralized policy optimization can generally be certified only up to stationarity, and prove finite-sample convergence of a decentralized actor-critic algorithm with linear function approximation to an approximate stationary point with small gradient norm. Adding fixed-state entropy regularization, they further show, reshapes the objective landscape and leads to stronger global convergence guarantees. Distinct from transport separation in cooperative MARL, which shows when a cooperative problem splits into one shared policy plus an assignment; this concept marks the opposite boundary, what local information cannot certify, and the remedy.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python holds the joint policy as a NumPy array of per-agent action probabilities and the shared reward as a function of it. A loop applies each agent's own partial derivative, clips to [0, 1], and stops when np.linalg.norm of the projected gradient is below a tolerance. Run from many starts with np.random.default_rng, it counts how often the stopping point is a stationary point whose reward is below the best corner.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores one Eigen::VectorXd of policy parameters per agent and a neighbour list std::vector<std::vector<int>> built by breadth-first search to depth k. Each agent's update reads only entries named in its list, so the locality of information is enforced by the data structure. A short program reports the final gradient norm with .norm() and the reward gap to an exhaustively enumerated best joint action.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the game is an association list from joint actions to rewards, and a profile is a list of probabilities. (partial i profile) returns agent i's derivative, and (stationary-p profile tol) uses every to check that each agent's projected derivative, zero where it points out of [0, 1], is below tol. Mapping stationary-p over a grid that includes the corners and filtering with remove-if-not lists the stationary profiles, so those below the maximum reward can be read off.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-transport-separation-cooperative-marl",
      description: "Transport separation gives a favourable case in which cooperative control decomposes into one policy plus an assignment; the stationarity limit states the unfavourable boundary, where local information stops short of certifying a globally optimal joint policy.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-equilibrium-guarantees-versus-learning-dynamics",
      description: "Both separate where multi-agent learning could rest from what the learning actually certifies: that concept questions static solution concepts and regret bounds, this one says decentralized policy gradients certify stationarity only.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-soft-update-equilibrium-selection",
      description: "In both, independent learners in a shared game settle at a rest point fixed by how they update, so changing the update rule or the objective changes which rest point is selected.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dual-variable-consensus-constraint-coordination",
      description: "Dual-variable consensus shows a coordination task that neighbour-to-neighbour exchange can solve, agreement on a Lagrange multiplier, whereas the stationarity limit names a task that k-hop exchange cannot certify, global optimality of the joint policy.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-phase-count-parallelism-threshold",
      description: "The decentralized MARL stationarity limit attributes certifying only stationarity to multiagency and partial observability; the phase count parallelism threshold attributes its limit to too few feedback rounds, since exploration in ρ < H phases needs at least A^{H/ρ} agents for constant accuracy.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
