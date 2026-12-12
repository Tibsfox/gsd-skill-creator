/**
 * Dual Variable Consensus Constraint Coordination try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/dual-variable-consensus-constraint-coordination
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const dualVariableConsensusConstraintCoordinationSession: TrySessionDefinition = {
  id: "adaptive-systems-dual-variable-consensus-constraint-coordination-first-steps",
  title: "Dual Variable Consensus: Agreeing on a Price",
  description:
    "Price a shared capacity limit for three agents by hand, break the price into three disagreeing copies, and watch neighbour averaging shrink the constraint violation round by round. Ends with what Amaya-Corredor, Calvo-Fullana and Jonsson prove (arXiv 2605.30461, 2026).",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Three agents want to draw d = (4, 5, 6) units from a line with capacity 7. Compute the total and the violation if each simply takes what it wants. Then compute the unmet demand if each plays safe and takes 0.",
      expectedOutcome:
        "Taking what they want gives 4 + 5 + 6 = 15, a violation of 15 - 7 = 8. Taking 0 satisfies the capacity with total 0 but leaves all 15 units of demand unmet: feasible, and useless.",
      hint: "Independent agents have no way to know their fair share of the 7 units.",
      conceptsExplored: ["adaptive-systems-dual-variable-consensus-constraint-coordination"],
    },
    {
      instruction:
        "Introduce a price lam on the resource. Agent i responds with x_i = d_i - s_i * lam, with sensitivities s = (1, 1, 2). Write the total as a function of lam, find the price lam* at which the total equals 7, and list the three responses.",
      expectedOutcome:
        "Total = 15 - 4 * lam, which equals 7 at lam* = 2. The responses are x = (4 - 2, 5 - 2, 6 - 4) = (2, 3, 2), summing to 7. Unmet demand is 8, the least the capacity allows. One number, known to all, coordinates the agents; each response used only that agent's own d_i and s_i.",
      hint: "Sum the three responses and collect the lam terms: 1 + 1 + 2 = 4.",
      conceptsExplored: ["adaptive-systems-dual-variable-consensus-constraint-coordination"],
    },
    {
      instruction:
        "Find the price by feedback instead of algebra. Start at lam = 0, measure the excess (total minus 7), and update lam to lam + 0.25 * excess, never below 0. Do two updates.",
      expectedOutcome:
        "At lam = 0 the total is 15 and the excess is 8, so lam becomes 0 + 0.25 * 8 = 2. At lam = 2 the total is 7, the excess is 0 and lam stays at 2. The multiplier is a feedback signal: it rises while the constraint is violated and rests when it is met. This update needs the global total, which no single agent sees.",
      hint: "The step 0.25 is the reciprocal of the total sensitivity 4, which is why one update lands exactly.",
      conceptsExplored: ["adaptive-systems-dual-variable-consensus-constraint-coordination"],
    },
    {
      instruction:
        "Remove the coordinator. Each agent holds its own copy of the price: lam = (4, 2, 0), whose average is the correct 2. Compute the responses and the total.",
      expectedOutcome:
        "x = (4 - 4, 5 - 2, 6 - 0) = (0, 3, 6), total 9, a violation of 2. The average price is right but the copies disagree, and because agent 3 is twice as sensitive as agent 1 the errors do not cancel: violation = 1 * (2 - 4) + 1 * (2 - 2) + 2 * (2 - 0) = 2. Disagreement among multipliers shows up directly as constraint violation.",
      hint: "Each agent's deviation from its correct response is s_i times its price error.",
      conceptsExplored: ["adaptive-systems-dual-variable-consensus-constraint-coordination","adaptive-systems-trust-weighted-bregman-consensus"],
    },
    {
      instruction:
        "Connect the agents in a line 1 - 2 - 3 and run consensus on the copies: agent 1 sets its price to (2/3) of its own plus (1/3) of agent 2's, agent 3 does the same with agent 2, and agent 2 takes (1/3) of each of the three. Starting from (4, 2, 0), do two rounds and compute the violation after each.",
      expectedOutcome:
        "Round 1: lam = (10/3, 2, 2/3), responses (2/3, 3, 14/3), total 25/3, violation 4/3 (about 1.33). Round 2: lam = (26/9, 2, 10/9), responses (10/9, 3, 34/9), total 71/9, violation 8/9 (about 0.89). The average price stays at 2 and the violation shrinks by the factor 2/3 each round, so after k rounds it is 2 * (2/3)^k: bounded by the consensus error and decreasing with the number of rounds.",
      hint: "The disagreement (2, 0, -2) is scaled by 2/3 each round; check that the three copies always average to 2.",
      conceptsExplored: ["adaptive-systems-dual-variable-consensus-constraint-coordination","adaptive-systems-trust-weighted-bregman-consensus"],
    },
    {
      instruction:
        "Add the missing edge between agents 1 and 3, so that every agent hears both others, and let each take (1/3) of each of the three copies. Run one round from (4, 2, 0).",
      expectedOutcome:
        "Every copy becomes (4 + 2 + 0) / 3 = 2, the responses are (2, 3, 2) and the violation is 0 after a single round. The better connected graph removes in one round what the line removes only gradually: violation falls with graph connectivity as well as with rounds.",
      hint: "On the complete graph with equal weights, one round computes the exact average.",
      conceptsExplored: ["adaptive-systems-dual-variable-consensus-constraint-coordination"],
    },
    {
      instruction:
        "Read the response rule x_i = d_i - s_i * lam as a policy that takes the agent's local state and a price as inputs. Relate your steps to the paper's design and claims.",
      expectedOutcome:
        "Your response rule is a hand-made version of a price-conditioned policy, and steps 4 to 6 are the consensus stage. In Amaya-Corredor, Calvo-Fullana and Jonsson (arXiv 2605.30461, 2026) each agent learns a single augmented policy offline, conditioned on its local state and a dual variable, and agents reach agreement on that variable during execution through local communication alone. They prove that under mild connectivity assumptions the consensus error among multipliers is bounded and that this gives a bounded constraint violation decreasing with graph connectivity and the number of consensus rounds. Their method scales linearly in both training and execution, and in smart grid demand response experiments agents without consensus satisfy grid capacity only by indefinitely postponing demand, the degenerate outcome of step 1.",
      hint: "Step 1's all-zero choice is the toy version of postponing demand.",
      conceptsExplored: ["adaptive-systems-dual-variable-consensus-constraint-coordination"],
    },
  ],
};
