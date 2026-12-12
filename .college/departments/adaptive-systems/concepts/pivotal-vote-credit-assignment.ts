/**
 * Pivotal Vote Credit Assignment -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel A — Behavioural Roots wing).
 *
 * Source: arXiv:2610.05676 (2026).
 *
 * @module departments/adaptive-systems/concepts/pivotal-vote-credit-assignment
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 81 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const pivotalVoteCreditAssignment: RosettaConcept = {
  id: "adaptive-systems-pivotal-vote-credit-assignment",
  name: "Pivotal Vote Credit Assignment",
  domain: 'adaptive-systems',
  description:
    "In a hierarchy that decides by recursive majority vote, each group's majority becomes one vote in the group above, and the top majority is the collective decision. A member that adapts by imitating better-paid peers learns only what its payoff rewards, so the payoff must carry credit for how that member's own opinion affected the outcome. In a tree of groups, a vote changes the final decision exactly when it is pivotal at every level on its path upward, the discrete counterpart of the chain rule. Wang, Su and Plotkin (arXiv 2610.05676, 2026) prove that single-layer voting cannot solve non-linear classification problems under any individual reward scheme, and identify a marginal feedback payoff that rewards individuals only when their opinion is pivotal in their group and at every layer above them. This reward induces a layered population to evolve accurate collective solutions to complex, non-linear decision tasks through individual-level peer imitation alone, and the collective behavior that emerges is equivalent to a multi-layer perceptron. Distinct from evolvability as constrained learning, which treats evolution as a learner limited to aggregate fitness feedback on mutations, this concept assigns each member credit by its pivotality at every layer of a majority hierarchy.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python a two-level majority hierarchy is a 3-by-3 numpy array of 0/1 votes: groups = votes.sum(axis=1) >= 2 and the decision is groups.sum() >= 2. A short script enumerates the 2**8 settings of the other voters with itertools.product, flips voter 1, and counts how often the decision changes: 64 of 256. Paying each voter the change in collective correctness its vote causes gives the pivotal reward.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the hierarchy fits a std::array<std::bitset<3>, 3>: a group's majority is b.count() >= 2 and the decision is the majority of the three results. A loop over the 256 settings of the other eight voters, encoded as an unsigned mask, flips one voter and tallies when the decision changes; dividing by 256 gives the decisive probability 0.25 under fair random votes, the share of rounds a pivotal payoff pays that voter.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the hierarchy is a tree of lists such as ((1 0 1) (0 0 1) (1 1 0)), and a recursive (defun decide (node) ...) returns a leaf's vote or the majority of its children's decisions. Credit is a second walk: (credit tree i answer) flips leaf i, re-runs decide, and returns +1, -1 or 0 as the change in correctness, the discrete counterpart of backpropagating a derivative through the tree.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-evolvability-as-constrained-learning",
      description: "Both treat evolution as learning: evolvability limits the learner to aggregate fitness feedback on mutations, while pivotal-vote credit assignment pays each voter by its own decisive effect on a hierarchical decision.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-cross-inhibition-collective-decision",
      description: "Cross-inhibition sets how opinions change when members of a flat group meet while choosing among options; pivotal-vote credit assignment instead layers groups by recursive majority and shapes learning through each member's payoff.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-two-time-scale-population-selection",
      description: "In two-time-scale population selection better-performing learners are favoured on a slow clock while each also learns by gradient steps; here imitating better-paid peers is the only learning, so the payoff alone must carry credit.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-hopfield-potential-game-equivalence",
      description: "Both identify a neural network with a population of strategic agents: a symmetric Hopfield network is a potential game updated by best response, and a recursive majority hierarchy under pivotal rewards behaves like a multi-layer perceptron.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
