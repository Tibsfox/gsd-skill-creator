/**
 * Multi-Hop Relay Resilient Consensus try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/multi-hop-relay-resilient-consensus
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const multiHopRelayResilientConsensusSession: TrySessionDefinition = {
  id: "adaptive-systems-multi-hop-relay-resilient-consensus-first-steps",
  title: "Resilient Consensus: Discard the Extremes, Then Check the Graph",
  description:
    "Work the mean subsequence reduced rule by hand on one agent, watch it fail on a thinly connected graph with no adversary at all, and see how relayed messages restore it. Ends with a moving leader and what Yuan and Ishii add (arXiv 2511.19327, 2025).",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "An agent holds the value 5 and tolerates f = 1 bad neighbour. It receives 1, 4, 6 and 20. Apply the rule: discard the single largest received value above 5 and the single smallest below 5, then average what is left together with the agent's own value.",
      expectedOutcome:
        "20 and 1 are discarded. The agent averages 4, 6 and its own 5, giving 15 / 3 = 5.",
      hint: "The agent's own value is never discarded; only received values are.",
      conceptsExplored: ["adaptive-systems-multi-hop-relay-resilient-consensus"],
    },
    {
      instruction:
        "Compare with plain averaging of all five numbers (own value included). Then let the sender of 20 lie harder and send 100, and recompute both the plain average and the filtered result.",
      expectedOutcome:
        "Plain averaging gives 36 / 5 = 7.2 with the value 20 and 116 / 5 = 23.2 with the value 100. The filtered result is 5 in both cases: an extreme lie has no influence at all, however large.",
      hint: "The plain average is linear in every input, so one sender can move it anywhere.",
      conceptsExplored: ["adaptive-systems-multi-hop-relay-resilient-consensus","adaptive-systems-trust-weighted-bregman-consensus"],
    },
    {
      instruction:
        "Now the liar is subtle and sends 5.5 in place of 20, so the agent receives 1, 4, 5.5 and 6, of which 1, 4 and 6 are honest. Apply the rule and compare the result with the range of honest values.",
      expectedOutcome:
        "6 and 1 are discarded and the agent averages 4, 5.5 and 5, giving 14.5 / 3, about 4.83. The lie survived the filter, but the result still lies between the honest extremes 1 and 6: a false value that is kept is always bracketed by honest ones.",
      hint: "With at most f liars, a value can only survive the cut if an honest value at least as extreme was received on the same side.",
      conceptsExplored: ["adaptive-systems-multi-hop-relay-resilient-consensus"],
    },
    {
      instruction:
        "Take two groups of three agents, A = {a1, a2, a3} all at 0 and B = {b1, b2, b3} all at 10. Every agent hears the other two in its group, and a_i and b_i hear each other. Nobody lies. Run one round of the rule with f = 1 at a1 and at b1.",
      expectedOutcome:
        "a1 receives 0, 0 and 10, discards the 10 as the one value above its own, and stays at 0. b1 receives 10, 10 and 0, discards the 0 and stays at 10. The groups never agree, although every agent is honest: each agent has only one neighbour outside its group, and one outside voice is exactly what the rule is built to ignore.",
      hint: "A single dissenting neighbour is indistinguishable from a single liar.",
      conceptsExplored: ["adaptive-systems-multi-hop-relay-resilient-consensus"],
    },
    {
      instruction:
        "Keep the same edges but let every agent relay its neighbours' values one extra hop. a1 now also receives b2's and b3's values through b1, b2's value through a2 and b3's value through a3. One bad node can falsify only the reports that pass through it, so use this toy rule: among the reports above a1's own value, discard the largest group whose paths share one node other than a1, and average the rest with the values 0, 0, 0 of a1, a2 and a3.",
      expectedOutcome:
        "a1 holds five reports of 10: b1 directly, b2 through b1, b3 through b1, b2 through a2 and b3 through a3. The three that pass through b1 are the largest group one node could have forged, so they are discarded; the two that came through a2 and a3 remain, since no single node lies on both paths. a1 averages 0, 0, 0, 10 and 10, giving 20 / 5 = 4: it moves toward B. Had every report come through b1 alone, all would be discarded and a1 would stay at 0. Longer reach did the work that extra edges would otherwise have to do.",
      hint: "Count independent paths, not messages.",
      conceptsExplored: ["adaptive-systems-multi-hop-relay-resilient-consensus","adaptive-systems-decentralized-marl-stationarity-limit"],
    },
    {
      instruction:
        "Make the reference move. A leader's value is r(t) = t. A follower that trusts it updates x(t+1) = (x(t) + r(t)) / 2 from x(0) = 0. Compute the tracking error e(t) = r(t) - x(t) for t = 1, 2, 3, 4 and find where it settles.",
      expectedOutcome:
        "x(1) = 0, x(2) = 0.5, x(3) = 1.25, x(4) = 2.125, so the errors are 1, 1.5, 1.75 and 1.875. The error obeys e(t+1) = 1 + e(t) / 2 and settles at 2: against a moving leader, averaging gives a bounded tracking error, not zero error.",
      hint: "Substitute r(t) = t into the update and write the recursion for e(t) alone.",
      conceptsExplored: ["adaptive-systems-multi-hop-relay-resilient-consensus","adaptive-systems-internal-model-principle-observers"],
    },
    {
      instruction:
        "Collect what you found into three questions: which graphs let the rule succeed, how large the tracking error is against a moving leader, and what relaying changes. Then read what the paper claims on each.",
      expectedOutcome:
        "Steps 4 and 5 showed that success depends on the graph and that relays change which graphs suffice; step 6 showed that the sensible target for a moving leader is a small error bound. Yuan and Ishii (arXiv 2511.19327, 2025) address all three for first-order and second-order agents: a necessary and sufficient graph condition for their algorithms to succeed, tracking error bounds smaller than that of the existing method, a condition that is tighter than the sufficient conditions in the literature even without relays, and more relaxed graph requirements with multi-hop relays.",
      hint: "A necessary and sufficient condition means the graph test is exact: it never rejects a graph that would have worked.",
      conceptsExplored: ["adaptive-systems-multi-hop-relay-resilient-consensus"],
    },
  ],
};
