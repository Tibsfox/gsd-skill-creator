/**
 * Phase Count Parallelism Threshold -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2602.01453 (2026).
 *
 * @module departments/adaptive-systems/concepts/phase-count-parallelism-threshold
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 70 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const phaseCountParallelismThreshold: RosettaConcept = {
  id: "adaptive-systems-phase-count-parallelism-threshold",
  name: "Phase Count Parallelism Threshold",
  domain: 'adaptive-systems',
  description:
    "When cooperative agents explore an unknown environment in rounds, sequential rounds of adaptation cannot be bought back with polynomially many parallel explorers. In phased reward-free exploration, agents jointly learn the dynamics of a tabular finite-horizon Markov decision process with S states, A actions and horizon H, without observing rewards; in each learning phase every agent is assigned a policy, executes it and observes the resulting trajectory, so the number of phases counts the rounds of feedback. Barnea, Levy and Mansour identify a regime change governed by the horizon (arXiv 2602.01453, 2026): with H phases a computationally efficient algorithm uses only Õ(S^6 H^6 A / ε^2) agents to obtain an ε approximation of the dynamics, which yields an ε-optimal policy for any reward function, while any algorithm restricted to ρ < H phases requires at least A^{H/ρ} agents to achieve constant accuracy. Θ(H) learning phases are thus necessary and sufficient when the number of agents is restricted to be polynomial. Distinct from the decentralized MARL stationarity limit, which bounds what agents using only k-hop local information can certify, this concept bounds time: with a fixed number of phases, the agents needed grow exponentially in H.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, a toy combination lock is a dict from (step, state, action) to the next state, and a phase is a batch of policies run side by side with numpy before the next batch is chosen. A loop over the number of phases rho prints the agents a chunked search needs, A ** math.ceil(H / rho), beside the bound A ** (H / rho); transition counts in a numpy array give the learned model.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, the tabular model is a std::vector<double> of size S*A*S indexed as P[(s*A + a)*S + s2] and filled from trajectory counts. Each phase launches its agents with std::async or an OpenMP parallel for and joins them before the next policies are chosen: the join is the round boundary. A short program compares std::pow(A, std::ceil(double(H) / rho)) across values of rho.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a trajectory is a list of (state action next-state) triples and a phase is a mapcar of run-policy over the agents' policies; the learned model is a hash table of transition counts. A recursive (explore prefix) that extends a known prefix by every action tuple of length ceiling H/rho makes the A^(H/rho) cost visible, and backward induction over the table plans for any reward.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-decentralized-marl-stationarity-limit",
      description: "Both limit cooperative multi-agent learning: the stationarity limit bounds what agents using only k-hop local information can certify, while this concept bounds how many sequential phases are needed before the number of parallel explorers stays polynomial.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-transport-separation-cooperative-marl",
      description: "Transport separation keeps cooperative learning tractable by splitting it into one policy plus an assignment of agents; this concept treats added agents as parallel explorers and shows that polynomially many of them cannot replace adaptive phases below Θ(H).",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-majority-sample-time-tradeoff",
      description: "Both trade parallel width against sequential rounds: h-Majority consensus trades the sample size per round against rounds to consensus, while phased exploration trades agents per phase against phases, with a sharp threshold at the horizon.",
    },
    {
      type: "analogy",
      targetId: "agent-team-size-bandwidth-expressivity-bounds",
      description: "Both bound what splitting work across parallel agents can achieve: team-size bounds tie agents, communication and speedup on a long-context task to its algorithmic family, while here parallel explorers cannot substitute for missing adaptive phases.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
