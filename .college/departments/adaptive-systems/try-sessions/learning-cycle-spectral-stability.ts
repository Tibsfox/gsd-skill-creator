/**
 * Learning Cycle Spectral Stability try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/learning-cycle-spectral-stability
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const learningCycleSpectralStabilitySession: TrySessionDefinition = {
  id: "adaptive-systems-learning-cycle-spectral-stability-first-steps",
  title: "Learning Cycle Spectral Stability: Which Cycles Hold",
  description:
    "Build preference graphs for small games, find their sink equilibria and practise the textbook spectral check on a loop map, then apply the paper's structural condition and its shared verdict for fictitious play and the replicator dynamic.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the 2x2 coordination game in which both players get 1 if their actions match (AA or BB) and 0 otherwise. Draw the preference graph: one node per pure profile, and an arc from a profile to another that differs in one player's action when that player strictly gains. List each node's out-degree.",
      expectedOutcome:
        "There are 4 arcs: AB to AA, AB to BB, BA to AA and BA to BB. AB and BA have out-degree 2; AA and BB have out-degree 0. A node with no outgoing arc is a profile where no player gains by deviating alone, so the sinks of the preference graph are exactly the pure Nash equilibria, here AA and BB.",
      hint: "From AB (player 1 plays A, player 2 plays B), player 1 can switch to B, giving BB, and player 2 can switch to A, giving AA; both switches create a match.",
      conceptsExplored: ["adaptive-systems-learning-cycle-spectral-stability"],
    },
    {
      instruction:
        "Now a three-player game with actions H and T: player 1 scores +1 for matching player 2 and -1 otherwise, player 2 scores +1 for matching player 3 and -1 otherwise, and player 3 scores +1 for mismatching player 1 and -1 otherwise. Build the preference graph on the 8 profiles, written as the actions of players 1, 2 and 3 (for example HTH).",
      expectedOutcome:
        "Every unilateral switch changes the switcher's payoff by 2, so each of the 12 edges of the cube carries exactly one arc. Six profiles have a single outgoing arc and form the cycle HHH, HHT, HTT, TTT, TTH, THH and back to HHH. HTH has arcs to TTH, HHH and HTT, THT has arcs to HHT, TTT and THH, and neither has an incoming arc. No profile is a sink, so the game has no pure Nash equilibrium.",
      hint: "Player 1 wants to switch whenever its action differs from player 2's, player 2 whenever its action differs from player 3's, and player 3 whenever its action equals player 1's.",
      conceptsExplored: ["adaptive-systems-learning-cycle-spectral-stability"],
    },
    {
      instruction:
        "Find the strongly connected components of that graph and say which are sinks, meaning no arc leaves them. Then start at HTH and follow any sequence of improving deviations for ten steps.",
      expectedOutcome:
        "The components are the 6-cycle and the singletons {HTH} and {THT}; only the 6-cycle is a sink. From HTH the first step lands on the cycle and every later step moves to the next cycle profile, so the path goes around the cycle and never leaves. A sink component is a sink equilibrium: it generalizes a pure Nash equilibrium from one profile to a set that improving deviations cannot leave, and here that set is a cycle.",
      hint: "Each cycle profile's only outgoing arc points to the next cycle profile, so a path on the cycle has no exit.",
      conceptsExplored: ["adaptive-systems-learning-cycle-spectral-stability","adaptive-systems-chain-recurrence-complete-lyapunov-functions"],
    },
    {
      instruction:
        "Practise the textbook idea behind spectral stability tests (not the paper's specific test): write the deviation from a cycle after one loop as the product of per-segment linear maps and read its eigenvalues. Use two segments, A = [[0.5, 1], [0, 2]] followed by B = [[1, 0], [0, 0.25]]; compute BA and AB and their eigenvalues.",
      expectedOutcome:
        "BA = [[0.5, 1], [0, 0.5]] and AB = [[0.5, 0.25], [0, 0.5]]: different matrices with the same eigenvalues, 0.5 and 0.5. The spectral radius 0.5 is below 1, so small deviations die out over repeated loops, shrinking by a factor of about 0.5 per loop in the long run, even though segment A alone stretches one direction by a factor of 2 and a deviation such as (0, 1) first grows, to (1, 0.5), before it decays. Stability belongs to the whole loop, and because XY and YX share their eigenvalues the verdict does not depend on which segment the loop is started from.",
      hint: "Both products are upper triangular, so their eigenvalues are the diagonal entries.",
      conceptsExplored: ["adaptive-systems-learning-cycle-spectral-stability","math-sylvester-product-spectrum-reduction"],
    },
    {
      instruction:
        "Suppose a payoff change gives one profile of the 6-cycle a second improving deviation, to a profile off the cycle. What does the sink-equilibrium condition say about the cycle now, and what has to decide its stability?",
      expectedOutcome:
        "An arc now leaves the cycle, so it is no longer a sink component and the structural condition no longer applies. The paper states that condition only as sufficient, so its failure says nothing either way: the cycle may or may not be stable, and only a stability test applied to the cycle itself can decide.",
      hint: "A sufficient condition that fails gives no verdict; something has to be computed.",
      conceptsExplored: ["adaptive-systems-learning-cycle-spectral-stability"],
    },
    {
      instruction:
        "Connect to the paper. Apply its structural condition to the 6-cycle from step 2, then say what its other two results give you for a cycle that is not a sink.",
      expectedOutcome:
        "The 6-cycle is a sink equilibrium of the preference graph, so by the paper's sufficient condition it is stable and is an attractor of the replicator dynamic, a result the abstract presents as generalizing the theorems of Shapley (1964) and Jordan (1993). For any other periodic sequence of profiles, the paper's polynomial-time spectral stability test decides stability, and since such a sequence is stable under fictitious play/best-response dynamics if and only if it is stable under the replicator dynamic, one verdict covers both (arXiv 2602.11315, 2026).",
      hint: "The structural condition needs only which deviations are improving; the spectral test needs a computation but runs in polynomial time.",
      conceptsExplored: ["adaptive-systems-learning-cycle-spectral-stability","adaptive-systems-equilibrium-guarantees-versus-learning-dynamics"],
    },
  ],
};
