/**
 * Hopfield Potential Game Equivalence try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/hopfield-potential-game-equivalence
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const hopfieldPotentialGameEquivalenceSession: TrySessionDefinition = {
  id: "adaptive-systems-hopfield-potential-game-equivalence-first-steps",
  title: "Hopfield Networks as Potential Games",
  description:
    "Work through two- and three-unit Hopfield networks by hand, reading each as a binary-action game, to watch stable states become pure Nash equilibria and asynchronous updates become best responses. The session ends at the exact equivalence and memory-equilibrium dictionary established by Neary (arXiv 2611.05706, 2026).",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take two binary units with states s1, s2 in {+1, -1}, symmetric coupling w12 = w21 = 1, no self-coupling and no bias. Compute the energy E = -w12 s1 s2 for all four configurations and mark the ones that no single flip lowers.",
      expectedOutcome:
        "E(+1,+1) = E(-1,-1) = -1 and E(+1,-1) = E(-1,+1) = +1. Flipping either unit from a matched configuration raises E by 2, so the two stable configurations are (+1,+1) and (-1,-1).",
      hint: "A configuration is stable under asynchronous updating when every unit already has the sign of its local field.",
      conceptsExplored: ["adaptive-systems-hopfield-potential-game-equivalence","adaptive-systems-attractor-bifurcation-memory-formation"],
    },
    {
      instruction:
        "Read the same network as a game. Each unit is a player, its state is its action, and its payoff is u_i(s) = s_i h_i, where the local field h_i is the sum over j ≠ i of w_ij s_j plus b_i. Write the 2-by-2 payoff table and find every pure Nash equilibrium.",
      expectedOutcome:
        "Here u1 = u2 = s1 s2, so each player gets 1 when the actions match and -1 when they differ: a coordination game. Its pure Nash equilibria are (+1,+1) and (-1,-1), exactly the stable configurations of step 1.",
      hint: "A profile is a pure Nash equilibrium when no player can raise its own payoff by switching its action alone.",
      conceptsExplored: ["adaptive-systems-hopfield-potential-game-equivalence"],
    },
    {
      instruction:
        "Show that Phi(s) = (sum over i < j of w_ij s_i s_j) + (sum over i of b_i s_i), which equals -E, is an exact potential: when player i flips, compare the change in u_i with the change in Phi. Then break symmetry with w12 = 1, w21 = -1 and follow best responses from (+1,+1).",
      expectedOutcome:
        "With w_ij = w_ji and w_ii = 0, a flip of s_i changes both u_i and Phi by -2 s_i h_i, so best response climbs Phi. With w12 = 1 and w21 = -1, player 1 wants to match and player 2 to mismatch: best responses cycle (+1,+1) to (+1,-1) to (-1,-1) to (-1,+1) and back, so there is no pure equilibrium and no potential.",
      hint: "Symmetry makes the term w_ij s_i s_j enter player i's payoff and player j's payoff with the same weight, so one function can track both players' gains.",
      conceptsExplored: ["adaptive-systems-hopfield-potential-game-equivalence"],
    },
    {
      instruction:
        "Store the pattern xi = (+1, +1, -1) in three units with the Hebbian rule w_ij = xi_i xi_j for i ≠ j and w_ii = 0, giving w12 = 1, w13 = -1, w23 = -1. Compute each player's field and payoff at xi and after a unilateral flip, then enumerate the energy of all 8 configurations.",
      expectedOutcome:
        "At xi the fields are h = (2, 2, -2), so every payoff s_i h_i is 2 and a flip would make it -2: xi is a strict pure Nash equilibrium, and so is -xi = (-1, -1, +1). E = -3 at these two and +1 at the other six, each of which has a unit with a strict incentive to flip, so storing the pattern designed exactly two equilibria.",
      hint: "For one stored pattern h_i = (n - 1) xi_i at xi. More patterns add crosstalk to h_i, and once crosstalk can flip a sign the stored pattern is no longer an equilibrium.",
      conceptsExplored: ["adaptive-systems-hopfield-potential-game-equivalence","adaptive-systems-bounded-synapse-memory-horizon"],
    },
    {
      instruction:
        "Recall by best response. Start from the cue (+1, -1, -1), update units one at a time in any order, flip a unit only when its field strictly opposes its sign, and track Phi. Repeat from the cue (-1, -1, -1).",
      expectedOutcome:
        "From (+1, -1, -1) the fields are h = (0, 2, 0): units 1 and 3 are tied and stay, unit 2 flips to +1, Phi rises from -1 to 3, and the state is xi whatever the order. From (-1, -1, -1) the fields are h = (0, 0, 2), unit 3 flips and the state becomes -xi. The cue selects the equilibrium.",
      hint: "Each strict flip raises Phi and there are only 2^3 profiles, so best-response dynamics must stop, and it can stop only at a pure Nash equilibrium.",
      conceptsExplored: ["adaptive-systems-hopfield-potential-game-equivalence","adaptive-systems-soft-update-equilibrium-selection"],
    },
    {
      instruction:
        "Write the dictionary between the network and the game, and compare it with the statement of the cited paper.",
      expectedOutcome:
        "Unit to player, state to action, local field to half of the player's gain from +1 over -1, -E to potential, stable configuration to pure Nash equilibrium, asynchronous update to best response. The paper establishes an exact equivalence between symmetric binary Hopfield networks and binary-action games that admit a quadratic potential, with the storage and retrieval of memories corresponding to the design and selection of equilibria, as in steps 4 and 5.",
      hint: "Steps 1 to 3 are the textbook potential-game argument; the paper's contribution is the exact correspondence, extended to memory storage and recall.",
      conceptsExplored: ["adaptive-systems-hopfield-potential-game-equivalence","adaptive-systems-social-gradient-incentive-flow"],
    },
  ],
};
