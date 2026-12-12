/**
 * Information Diversity Update Rules try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/information-diversity-update-rules
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const informationDiversityUpdateRulesSession: TrySessionDefinition = {
  id: "adaptive-systems-information-diversity-update-rules-first-steps",
  title: "Update Rules as Sampling Designs",
  description:
    "Compute the payoffs of a public goods dilemma, linearize an imitation rule under weak selection, and see two classic update rules on one graph give different cooperation thresholds that a single coefficient summarizes. Then count how a two-parameter imitation rule on a hypergraph separates sample size from sample spread, and set it beside the single quantity arXiv 2602.09503 calls information diversity.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "In one group of g = 4 players of a linear public goods game, each cooperator pays c = 1, and the pot is multiplied by r = 3 and shared equally among all four. With x cooperators among the other three players, write the payoff of a cooperator and of a defector, their difference, and each player's payoff in an all-cooperator group and in an all-defector group.",
      expectedOutcome:
        "A cooperator gets 3(x + 1)/4 - 1 and a defector 3x/4, so defecting pays 1 - 3/4 = 0.25 more whatever x is. Yet an all-cooperator group earns 3 - 1 = 2 each and an all-defector group 0. Individual incentive and group interest point opposite ways: a social dilemma.",
      hint: "A cooperator's own contribution returns only r/g = 0.75 of itself to the cooperator.",
      conceptsExplored: ["adaptive-systems-information-diversity-update-rules"],
    },
    {
      instruction:
        "An imitator copies a peer with the Fermi probability 1/(1 + exp(-delta(pi_peer - pi_self))). With selection strength delta = 0.01 and a payoff gap pi_peer - pi_self = 2, compute the probability exactly and with the first-order approximation 1/2 + delta(pi_peer - pi_self)/4.",
      expectedOutcome:
        "Both give 0.505: exactly 1/(1 + e^(-0.02)), about 0.50500. Under weak selection the update is a fair coin tilted linearly by payoff differences, which is why conditions for cooperation become linear inequalities in the payoffs, with coefficients set by population structure and update rule.",
      hint: "For small z, 1/(1 + e^(-z)) is about 1/2 + z/4.",
      conceptsExplored: ["adaptive-systems-information-diversity-update-rules"],
    },
    {
      instruction:
        "Take the donation game, where cooperating costs c and gives b to the partner, on a large regular graph of degree k = 4. Classic weak-selection results give the condition b/c > k for death-birth updating and b/c > k + 2 for imitation updating. At b/c = 5, under which rule is cooperation favored?",
      expectedOutcome:
        "Death-birth updating needs b/c > 4 and imitation updating needs b/c > 6, so at b/c = 5 cooperation is favored under death-birth updating and not under imitation updating. Same graph, same game, opposite verdicts: the update rule alone decides.",
      hint: "Only the threshold changes between the two rules; the graph and the payoffs stay fixed.",
      conceptsExplored: ["adaptive-systems-information-diversity-update-rules","adaptive-systems-equilibrium-guarantees-versus-learning-dynamics"],
    },
    {
      instruction:
        "Summarize each rule by one coefficient. For a two-strategy game with payoffs R (cooperator meets cooperator), S (cooperator meets defector), T (defector meets cooperator) and P (defector meets defector), the weak-selection condition for cooperation is sigma R + S > T + sigma P. Insert the donation-game payoffs, solve for b/c as a function of sigma, and check with sigma = (k + 1)/(k - 1) for death-birth and sigma = (k + 3)/(k + 1) for imitation at k = 4.",
      expectedOutcome:
        "With R = b - c, S = -c, T = b and P = 0 the condition becomes b/c > (sigma + 1)/(sigma - 1) for sigma > 1. Death-birth has sigma = 5/3 and threshold 4; imitation has sigma = 7/5 and threshold 6. The threshold falls as sigma rises, so one number ranks the two rules for this game: under weak selection a whole update mechanism collapses to a single coefficient.",
      hint: "Collect terms: sigma(b - c) - c > b gives b(sigma - 1) > c(sigma + 1).",
      conceptsExplored: ["adaptive-systems-information-diversity-update-rules"],
    },
    {
      instruction:
        "On a homogeneous hypergraph where every individual belongs to 3 groups of size 4, and any two of its groups share only that individual, a rule (m, n) samples m of the focal individual's groups and n co-members in each. For rules (1, 3), (3, 1) and (3, 3), count the peers consulted and the distinct groups their payoff information comes from.",
      expectedOutcome:
        "The focal individual has 3 x 3 = 9 distinct co-members. Rule (1, 3) consults 3 peers from 1 group, rule (3, 1) consults 3 peers from 3 groups, and rule (3, 3) consults all 9 peers across 3 groups. The first two have the same sample size but a different spread, a distinction the two parameters express and a single peer count cannot.",
      hint: "Each group of size 4 holds 3 co-members of the focal individual.",
      conceptsExplored: ["adaptive-systems-information-diversity-update-rules","adaptive-systems-verdict-only-messaging-echo-chambers"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2602.09503 and match its claims to steps 4 and 5, noting which results are proven and which come from simulation.",
      expectedOutcome:
        "The paper parameterizes imitation rules by the number of groups sampled and the number of peers consulted within each group (step 5). Under weak selection it derives a closed-form condition for the success of cooperation in any multiplayer social dilemma on homogeneous hypergraphs, with linear and nonlinear payoffs, and reduces the rules' effects to one quantity it terms information diversity, in a role like that of sigma in step 4. Rules inducing higher information diversity promote cooperation more effectively, proven strictly across all multiplayer social dilemmas; simulations extend this to heterogeneous hypergraphs, synthetic and empirical.",
      hint: "The abstract names the quantity but gives no formula for it, so take its definition from the paper rather than from the counts in step 5.",
      conceptsExplored: ["adaptive-systems-information-diversity-update-rules","adaptive-systems-higher-order-interaction-symmetry-breaking"],
    },
  ],
};
