/**
 * Information Diversity Update Rules -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2602.09503 (2026).
 *
 * @module departments/adaptive-systems/concepts/information-diversity-update-rules
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 89 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const informationDiversityUpdateRules: RosettaConcept = {
  id: "adaptive-systems-information-diversity-update-rules",
  name: "Information Diversity Update Rules",
  domain: 'adaptive-systems',
  description:
    "In a structured population facing social dilemmas, the rule by which an individual chooses whose strategy to copy is a feedback channel as consequential as the network: it fixes which payoffs reach a learner, and so whether cooperation can spread. On a hypergraph, where each hyperedge is a group playing a multiplayer game, an imitation rule is described by how many groups a learner samples and how many peers it consults within each. Bingxin Lin and co-authors build a unified framework on this parameterization (arXiv 2602.09503, 2026). Under weak selection they derive a closed-form condition for the success of cooperation in any multiplayer social dilemma on homogeneous hypergraphs, for linear and nonlinear payoff structures, and reduce the effect of previously disconnected rules to one interpretable quantity they term information diversity. Update rules inducing higher information diversity promote cooperation more effectively, an ordering proven strict across the entire space of multiplayer social dilemmas; simulations extend the principle to heterogeneous hypergraphs constructed synthetically and from empirical data. Distinct from higher-order symmetry breaking, where group-level interaction breaks deadlock in a collective choice, this concept compares the rules by which learners revise strategies, ranked by one quantity.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, build the hypergraph with the XGI library or a list of member tuples, give each node a strategy, and write the update as a function of two integers: sample m of the focal node's groups with numpy's random choice, then n co-members in each. Under a Fermi imitation rule with small selection strength, estimate the fixation probabilities of one cooperator and one defector by Monte Carlo for each (m, n) pair and compare them.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, store hyperedges as std::vector<std::vector<int>> with a node-to-groups index, accumulate public-goods payoffs over each node's groups, and choose m groups and n peers per group with std::sample and std::mt19937. A grid over (m, n) runs thousands of independent fixation trials per cell across threads, tabulating how often a single cooperator takes over compared with a single defector.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, a hypergraph is a list of member lists and an update rule is a closure: (make-imitation-rule m n) returns a function that picks m groups containing the focal node, n peers from each, and imitates with a Fermi probability. Mapping the constructor over a grid of (m n) pairs yields the whole family as data, so rules that looked unrelated become points in one two-parameter list.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-higher-order-interaction-symmetry-breaking",
      description: "Higher-order symmetry breaking shows group-level interactions resolving deadlock among equally good options; information diversity keeps the group structure but asks how the imitation rule's sampling of groups and peers decides whether cooperation succeeds.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-exposure-weighted-selection-reversal",
      description: "Both make the way agents encounter strategies part of the selection dynamics: exposure weighting can reverse which strategy grows, while the number of groups sampled and peers consulted ranks rules by information diversity.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-verdict-only-messaging-echo-chambers",
      description: "Both treat how many partners a member consults as a control parameter of collective outcomes: attending to few partners lets homogeneous messages reinforce themselves, and imitation rules differ in cooperation according to whom they sample.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-equilibrium-guarantees-versus-learning-dynamics",
      description: "An equilibrium guarantee does not say whether an update rule reaches it; information diversity makes the same point constructively, since on a fixed hypergraph the imitation rule alone changes whether cooperation succeeds.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
