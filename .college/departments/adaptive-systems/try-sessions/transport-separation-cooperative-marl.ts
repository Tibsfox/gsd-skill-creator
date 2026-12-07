/**
 * Transport Separation Cooperative MARL try-session (Q4-2026 arXiv picks scan).
 *
 * @module departments/adaptive-systems/try-sessions/transport-separation-cooperative-marl
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const transportSeparationCooperativeMarlSession: TrySessionDefinition = {
  id: "adaptive-systems-transport-separation-cooperative-marl-first-steps",
  title: "One Policy, One Assignment: Splitting a Fleet Problem",
  description:
    "You price assignments of agents to targets by hand, see why a fixed assignment followed by single-agent policies bounds the joint optimum from above, and count how much smaller the split problem is than the joint one.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Two vehicles sit at positions 0 and 10 on a line and two customers wait at 3 and 8. Take a vehicle's cost to reach a customer to be the distance. Price both ways of assigning vehicles to customers.",
      expectedOutcome:
        "Vehicle 0 to 3 and vehicle 10 to 8 costs 3 + 2 = 5; the crossed assignment costs 8 + 7 = 15. The best assignment costs 5.",
      hint: "With two agents and two targets there are only 2! = 2 assignments.",
      conceptsExplored: ["adaptive-systems-transport-separation-cooperative-marl","math-optimal-transport"],
    },
    {
      instruction:
        "Now three vehicles at 0, 4 and 9 and customers at 2, 5 and 10. List all 3! = 6 assignments with their total distance and find the cheapest.",
      expectedOutcome:
        "The totals are 4 (0 to 2, 4 to 5, 9 to 10), 12, 8, 18, 16 and 18. The cheapest is 4, the assignment that matches vehicles and customers in sorted order; the next best costs 8.",
      hint: "Viewed as measures, each vehicle and each customer carries mass 1/3, and for equal numbers of equally weighted points an optimal transport plan can always be taken to be a permutation.",
      conceptsExplored: ["adaptive-systems-transport-separation-cooperative-marl","math-optimal-transport"],
    },
    {
      instruction:
        "In a noisy city, distance is not the cost. Suppose a learned single-agent cost-to-go gives expected travel times: vehicle 1 needs 1 to reach customer A and 2 to reach B; vehicle 2 needs 2 to reach A and 10 to reach B. Compare the greedy rule that first makes the cheapest single pairing with the optimal assignment.",
      expectedOutcome:
        "Greedy pairs vehicle 1 with A (cost 1) and is left with vehicle 2 to B (cost 10), total 11. The optimal assignment sends vehicle 1 to B and vehicle 2 to A, total 2 + 2 = 4. Solving the assignment over the learned costs matters.",
      hint: "Write the 2 by 2 cost matrix [[1, 2], [2, 10]] and price both permutations.",
      conceptsExplored: ["adaptive-systems-transport-separation-cooperative-marl"],
    },
    {
      instruction:
        "Argue why committing to one assignment and letting each agent follow its own target-conditioned policy can only overestimate the best achievable fleet cost, in the toy setting where agents do not affect each other's dynamics and the fleet cost is the sum of agents' costs.",
      expectedOutcome:
        "Committing to an assignment and following the single-agent policies is one feasible fleet policy, so its expected cost is at least the optimal fleet cost; taking the cheapest assignment gives the tightest such bound. The optimal fleet policy may do better, for example by changing assignments as the noise plays out, so the bound need not be tight.",
      hint: "The minimum over all policies is no larger than the cost of any particular policy.",
      conceptsExplored: ["adaptive-systems-transport-separation-cooperative-marl","adaptive-systems-cost-controllability-predictive-control"],
    },
    {
      instruction:
        "Count sizes. Each of 10 agents has 100 states and 4 actions, and targets are states. Compute the number of joint states and joint actions a joint learner faces, the number of entries in a single-agent cost-to-go table indexed by state and target, and the number of assignments a brute-force search over 10 agents would check.",
      expectedOutcome:
        "Joint states: 100^10 = 10^20. Joint actions: 4^10 = 1,048,576. Single-agent table: 100 x 100 = 10,000 entries. Brute-force assignments: 10! = 3,628,800, which the Hungarian algorithm avoids by solving the assignment in time polynomial in N, O(N^3).",
      hint: "The joint quantities grow exponentially in the number of agents; the single-agent table does not depend on the number of agents at all.",
      conceptsExplored: ["adaptive-systems-transport-separation-cooperative-marl"],
    },
    {
      instruction:
        "Change the fleet from 10 agents to 50 without retraining. Say which parts of the split method are reused unchanged and which part grows.",
      expectedOutcome:
        "The single-agent policy and its cost-to-go table are reused unchanged, because they never mention the fleet size; only the assignment problem grows, from a 10 by 10 to a 50 by 50 cost matrix.",
      hint: "Look at which object has N in its dimensions.",
      conceptsExplored: ["adaptive-systems-transport-separation-cooperative-marl"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2611.09644, 2026). From its abstract, state the separation principle, how the SALT algorithms use it, and the reported results.",
      expectedOutcome:
        "The population cost-to-go function is upper bounded by an optimal transport problem whose transportation cost is the target-conditioned single-agent cost-to-go function. SALT learns a target-conditioned single-agent policy with any standard reinforcement learning algorithm and then coordinates agents via optimal transport, transferring without retraining to unseen fleet sizes. It improves travel time by 15-21% over a shortest-path routing heuristic on the southern Manhattan road network and reduces average travel times by 23-61% relative to MARL baselines in stochastic grid worlds.",
      hint: "Your step-four argument shows why an upper bound of this shape is natural; the paper proves it over the space of probability measures.",
      conceptsExplored: ["adaptive-systems-transport-separation-cooperative-marl","math-optimal-transport"],
    },
  ],
};
