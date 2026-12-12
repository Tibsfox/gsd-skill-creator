/**
 * Transport Separation Cooperative MARL -- adaptive-systems concept (Q4-2026 arXiv picks scan, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2611.09644 (2026).
 *
 * @module departments/adaptive-systems/concepts/transport-separation-cooperative-marl
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 29 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const transportSeparationCooperativeMarl: RosettaConcept = {
  id: "adaptive-systems-transport-separation-cooperative-marl",
  name: "Transport Separation Cooperative MARL",
  domain: 'adaptive-systems',
  description:
    "When agents move under independent, noisy dynamics but share one objective, like a delivery fleet, learning joint behaviour becomes prohibitive as agents are added, yet the problem splits in two: learn one policy that brings a single agent to any target, then assign agents to targets. Pezzetti, Lanzetti, Terpin, Dörfler and Ramponi formulate the problem over probability measures and prove a separation principle: the population cost-to-go function is upper bounded by an optimal transport problem whose transportation cost is the target-conditioned single-agent cost-to-go function (arXiv 2611.09644, 2026). SALT learns that policy with any standard reinforcement learning algorithm and coordinates agents via optimal transport, so it scales to fleet sizes where MARL baselines become intractable and transfers without retraining to unseen fleet sizes. In a vehicle-delivery experiment on the southern Manhattan road network, SALT improves travel time by 15-21% over a shortest-path routing heuristic, and in stochastic grid worlds it reduces average travel times by 23-61% relative to MARL baselines. Distinct from optimal transport, the cheapest way to move one distribution onto another, this concept uses it as the coordination layer splitting cooperative control into one policy plus an assignment.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python learns the target-conditioned cost-to-go as a NumPy table V[state, target] from any standard RL loop, builds the cost matrix C[i, j] = V[x_i, t_j] for the current fleet, and solves the assignment with scipy.optimize.linear_sum_assignment, or with the POT library's ot.emd when agents and targets carry unequal weights. The same table serves a fleet of 3 or 300; only the matrix and its solve change size.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps the learned single-agent cost-to-go in a flat std::vector<double> indexed by state and target, fills an N by N Eigen::MatrixXd from it for the current agents, and solves the assignment with a Hungarian-algorithm routine in O(N^3) time, or with a min-cost-flow solver such as the one in Google OR-Tools. Each agent then follows its own policy toward its assigned target, and no joint state is ever stored.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the separation is two functions composed: (cost-to-go agent target) wraps the learned single-agent table, and (assign agents targets) searches permutations of the target list, by brute force for a handful of agents or by the Hungarian method for more, returning the pairing with the least summed cost. A mapcar over the pairs then hands each agent its target, so the coordination layer is plain list processing.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-optimal-transport",
      description: "The separation principle bounds the population cost-to-go by an optimal transport problem over single-agent costs, so assigning agents to targets is the coupling problem that concept teaches, with a learned cost.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-cost-controllability-predictive-control",
      description: "Both bound an optimal value function from above by something cheaper: cost controllability uses the stage cost, while the separation principle uses a transport problem over single-agent values.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-dual-control-hyperstate-belief-propagation",
      description: "Both lift control onto a space of probability distributions: dual control steers a belief about uncertain dynamics alongside the state, while the separation principle treats the fleet as a measure to be moved.",
    },
    {
      type: "cross-reference",
      targetId: "math-wasserstein-gradient-flow-langevin",
      description: "Both describe a large population by a probability measure on states; mean-field Langevin dynamics flows that measure to minimise an entropy-regularised risk, while the separation principle prices moving it by learned costs.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-decentralized-marl-stationarity-limit",
      description: "Transport separation avoids learning joint behaviour by learning one single-agent policy and assigning agents through optimal transport, while decentralized MARL stationarity limit lets each agent learn its own policy from k-hop information and shows this can generally be certified only up to stationarity.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
