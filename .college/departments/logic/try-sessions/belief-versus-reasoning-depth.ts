/**
 * Belief Versus Reasoning Depth try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/logic/try-sessions/belief-versus-reasoning-depth
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const beliefVersusReasoningDepthSession: TrySessionDefinition = {
  id: "logic-belief-versus-reasoning-depth-first-steps",
  title: "Same Guess, Different Reasons",
  description:
    "Work through the two-thirds beauty contest to see that a choice labelled level 2 can come from deeper reasoning or from a different belief about the crowd, and that the two dimensions need separate parameters.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "In the beauty contest, everyone guesses a number from 0 to 100 and the winner is closest to two-thirds of the average guess. Treat the population as large, so your own guess does not move the average. A level-0 player guesses uniformly at random, so level-0 guesses average 50. Compute the guesses of level 1, level 2 and level 3, each best responding to the level below.",
      expectedOutcome:
        "Level 1 guesses (2/3)(50) = 33.33, level 2 guesses (2/3)(33.33) = 22.22, and level 3 guesses (2/3)(22.22) = 14.81, rounded to two decimals.",
      hint: "With a large population the best response to an expected average m is simply (2/3)m.",
      conceptsExplored: ["logic-belief-versus-reasoning-depth","log-decision-making"],
    },
    {
      instruction:
        "Now eliminate never-best responses round by round. In round 1 a guess above (2/3)(100) can never be a best response; in round 2 the same argument applies to the survivors, and so on. Compute the upper end of the surviving interval after rounds 1, 2, 3 and 4.",
      expectedOutcome:
        "The survivors are [0, 66.67] after round 1, [0, 44.44] after round 2, [0, 29.63] after round 3 and [0, 19.75] after round 4, that is 100(2/3)^k after k rounds, shrinking toward 0. Surviving k rounds corresponds to rationality plus (k-1)th-order mutual belief in rationality.",
      hint: "If everyone's guess lies in [0, M], the target lies in [0, 2M/3], so only guesses in [0, 2M/3] can be best responses.",
      conceptsExplored: ["logic-belief-versus-reasoning-depth"],
    },
    {
      instruction:
        "Find two players who both guess 22.22. Player P is level 2 with the level-0 anchor at 50. Player Q holds no belief at all about whether others are rational, but believes from experience that the crowd will average 33.33, and best responds. How many orders of belief in rationality does each use?",
      expectedOutcome:
        "Both guess 22.22. P believes the opponents are level-1 players, who are rational, so P holds first-order belief in rationality. Q is rational but holds no belief in others' rationality. The same observed guess comes from more depth with one first-order belief or less depth with another.",
      hint: "A level-1 player best responds to a nonstrategic level 0, so only from level 2 upward does a player believe that the opponents are rational.",
      conceptsExplored: ["logic-belief-versus-reasoning-depth","logic-dynamic-epistemic-logic"],
    },
    {
      instruction:
        "Use the intervals from step 2 to bound depth. Which rounds does the guess 22.22 survive, and which round eliminates it? Do the same for the guess 40. What can an observer conclude about each player's depth from the guess alone?",
      expectedOutcome:
        "22.22 survives rounds 1 to 3 (it is at most 29.63) and falls in round 4 (it exceeds 19.75), so it is consistent with rationality and up to second-order mutual belief in rationality. 40 survives rounds 1 and 2 (at most 44.44) and falls in round 3 (above 29.63), so it is consistent with up to first-order belief. Since any guess up to 66.67 is also consistent with rationality alone under a suitable first-order belief, a guess caps depth but does not reveal it.",
      hint: "Player P from step 3 holds only first-order belief in rationality, yet the guess 22.22 is consistent with second-order belief too: the choice is compatible with more depth than P used and, as Q shows, with less.",
      conceptsExplored: ["logic-belief-versus-reasoning-depth"],
    },
    {
      instruction:
        "Change the first-order belief and keep the label. In a Cognitive Hierarchy model a level-2 player best responds to a mix of level-0 and level-1 players. Take the mix to be half and half for illustration and compute the level-2 guess. Compare it with the level-k level-2 guess of 22.22.",
      expectedOutcome:
        "The expected average is (0.5)(50) + (0.5)(33.33) = 41.67, so the Cognitive Hierarchy level-2 guess is (2/3)(41.67) = 27.78, against 22.22 under level-k. The same label gives different predictions because the first-order belief about the opponent population differs.",
      hint: "This level-2 player gives probability one half to an opponent who is not best responding at all, so the label level 2 here does not mean certainty that the opponents are rational.",
      conceptsExplored: ["logic-belief-versus-reasoning-depth","adaptive-systems-berk-nash-misspecified-model-equilibrium"],
    },
    {
      instruction:
        "Connect to the paper. Liu and Ziegler (arXiv 2506.19737, 2025) lift static complete-information games into incomplete-information versions in which players are explicitly uncertain about opponents' types, represent bounded reasoning about types by transparent first-order belief restrictions, and capture depth by bounds on belief in rationality. Suppose guesses cluster near 33 in one environment and near 22 in another. Give two readings of the shift and say which parameter each reading changes.",
      expectedOutcome:
        "One reading keeps the anchor at 50 and says players reasoned one level deeper, a change in the bound on belief in rationality. The other keeps depth at mere rationality and says players expected a crowd average near 33 instead of 50, a change in the first-order belief restriction. The framework gives these separate parameters; within it, L-rationalizability and C-rationalizability provide epistemic foundations, with an important nuance, for classic level-k and Cognitive Hierarchy.",
      hint: "The abstract states that the framework clarifies what level-k behavior can and cannot reveal about underlying reasoning processes, with downward rationalizability as a robust baseline.",
      conceptsExplored: ["logic-belief-versus-reasoning-depth","logic-graded-knowledge-of-strategies"],
    },
  ],
};
