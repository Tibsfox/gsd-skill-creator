/**
 * Pivotal Vote Credit Assignment try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/pivotal-vote-credit-assignment
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const pivotalVoteCreditAssignmentSession: TrySessionDefinition = {
  id: "adaptive-systems-pivotal-vote-credit-assignment-first-steps",
  title: "Pivotal Vote Credit Assignment: Who Changed the Decision?",
  description:
    "Work through a three-by-three majority hierarchy by hand, count when one voter decides the outcome, and see why paying for pivotality is credit assignment that peer imitation can act on. You finish at the paper's result that this marginal feedback lets a layered population learn non-linear decisions like a multi-layer perceptron (arXiv 2610.05676, 2026).",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take one group of three voters deciding by majority. Fix voter 1 and list the four possible votes (0 or 1) of the other two. In which lists does flipping voter 1's vote change the group's majority? If the other two vote as independent fair coins, what is the probability that voter 1 is pivotal?",
      expectedOutcome:
        "Voter 1 is pivotal exactly when the other two disagree, in the lists 01 and 10, so in 2 of the 4 lists; with independent fair coins its probability of being pivotal is 1/2. When the other two agree (00 or 11) the majority is fixed whatever voter 1 does.",
      hint: "A majority of three is settled by any two voters who agree.",
      conceptsExplored: ["adaptive-systems-pivotal-vote-credit-assignment"],
    },
    {
      instruction:
        "Build two levels: nine voters in three groups of three, each group's majority is one vote at the top, and the top majority is the decision. For voter 1 in group 1, count the settings of the other eight voters in which flipping voter 1 flips the decision. Use the fact that three fair voters give majority 1 in 4 of their 8 settings.",
      expectedOutcome:
        "Voter 1 must be pivotal in its own group (2 of the 4 settings of its two groupmates) and group 1 must be pivotal at the top, which needs groups 2 and 3 to disagree (4 x 4 + 4 x 4 = 32 of their 64 settings). That gives 2 x 32 = 64 of the 2^8 = 256 settings, a probability of 1/4: a decisive vote is pivotal at every level on its path up.",
      hint: "The two conditions involve different voters, so their counts multiply.",
      conceptsExplored: ["adaptive-systems-pivotal-vote-credit-assignment"],
    },
    {
      instruction:
        "Define one simple pivotal reward for a single decision with a known correct answer: +1 if the voter is pivotal at both levels and voted correctly, -1 if it is pivotal at both levels and voted wrongly, 0 otherwise. Show that this equals correct(decision with the actual vote) minus correct(decision with that vote flipped), where correct is 1 or 0.",
      expectedOutcome:
        "If the voter is decisive, flipping its vote flips the decision, so the difference is 1 - 0 = +1 when its vote was right and 0 - 1 = -1 when it was wrong; if it is not decisive the decision is the same either way and the difference is 0. The pivotal reward is the voter's marginal contribution to collective correctness, a finite-difference version of a gradient.",
      hint: "Hold the other eight votes fixed and compare the decision under the voter's two possible votes.",
      conceptsExplored: ["adaptive-systems-pivotal-vote-credit-assignment"],
    },
    {
      instruction:
        "Compare a global reward that pays every voter +1 when the decision is correct and -1 when it is wrong. With the other eight voting as fair coins, compute voter 1's expected global reward when it votes correctly and when it votes wrongly. Then ask what a voter who copies better-paid peers can learn when all nine receive the same payoff.",
      expectedOutcome:
        "The decision is correct with probability 1/4 x 1 + 3/4 x 1/2 = 5/8 when voter 1 is right and 3/4 x 1/2 = 3/8 when it is wrong, so the expected global reward is +1/4 against -1/4, the same means as the pivotal reward. But all nine voters receive the same global payoff on every decision, so payoff-biased imitation finds no difference among peers to act on; the pivotal reward differs across voters and is 0 whenever a voter could not have mattered.",
      hint: "Split on whether voter 1 is decisive: when it is not, the other voters settle the decision and it is correct with probability 1/2.",
      conceptsExplored: ["adaptive-systems-pivotal-vote-credit-assignment","adaptive-systems-two-time-scale-population-selection"],
    },
    {
      instruction:
        "Why depth matters for threshold units, a textbook fact: show that one unit with output 1 when w1*x1 + w2*x2 > b cannot compute XOR on the inputs (0,0), (0,1), (1,0), (1,1). Then build XOR from two layers of threshold units.",
      expectedOutcome:
        "XOR needs 0 <= b from (0,0), w1 > b and w2 > b from (1,0) and (0,1), and w1 + w2 <= b from (1,1); adding the middle two gives w1 + w2 > 2b >= b, a contradiction. Two layers work: h1 = [x1 + x2 > 0.5] (OR), h2 = [x1 + x2 > 1.5] (AND), output [h1 - h2 > 0.5], which is 1 exactly on (0,1) and (1,0).",
      hint: "Write the four inequalities XOR imposes and add the two that come from the mixed inputs.",
      conceptsExplored: ["adaptive-systems-pivotal-vote-credit-assignment"],
    },
    {
      instruction:
        "Connect the pieces. A majority of n votes is a threshold unit with equal weights, so a recursive majority hierarchy is a network of threshold units, and a voter's decisiveness is the product of its pivot indicators along the path to the top, much as backpropagation multiplies local derivatives. State what Wang, Su and Plotkin add about such hierarchies.",
      expectedOutcome:
        "You state that pivotality plays the role of the chain rule in the hierarchy, and that the paper proves single-layer voting cannot solve non-linear classification problems under any individual reward scheme, while a marginal feedback payoff, rewarding individuals only when their opinion is pivotal in their group and at every layer above them, lets a layered population evolve accurate solutions to non-linear decision tasks through peer imitation alone, with collective behavior equivalent to a multi-layer perceptron.",
      hint: "In step 2 the decisive probability was 1/2 x 1/2: one factor per level, multiplied like local derivatives.",
      conceptsExplored: ["adaptive-systems-pivotal-vote-credit-assignment","adaptive-systems-evolvability-as-constrained-learning"],
    },
  ],
};
