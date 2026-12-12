/**
 * Pareto-Nash Equilibrium Scalarization try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/mathematics/try-sessions/pareto-nash-equilibrium-scalarization
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const paretoNashEquilibriumScalarizationSession: TrySessionDefinition = {
  id: "math-pareto-nash-equilibrium-scalarization-first-steps",
  title: "Pareto-Nash Equilibria by Weighted Sums",
  description:
    "Find the Pareto-Nash equilibria of a small two-player game with two objectives per player, then recover the same set from Nash equilibria of weighted-sum games.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "One agent, two objectives, three actions with payoffs a = (4, 0), b = (0, 4), c = (1, 1). Say one payoff dominates another when it is at least as large in both objectives and larger in one. Is any action dominated by another single action? Then compute the payoff of playing a and b with probability 1/2 each.",
      expectedOutcome:
        "No action is dominated by another single action: each pair is incomparable. The half-half mixture of a and b pays (2, 2), which dominates c = (1, 1), so c is beaten once mixed deviations are allowed.",
      hint: "Compare coordinate by coordinate. The expected payoff of a mixture is the same mixture of the payoff vectors.",
      conceptsExplored: ["math-pareto-nash-equilibrium-scalarization"],
    },
    {
      instruction:
        "Scalarize the same decision with weights (w1, w2), both strictly positive: the score of a payoff (u1, u2) is w1 u1 + w2 u2. Write the three scores, evaluate them for w = (1/2, 1/2), and decide whether any positive weights make c a best action.",
      expectedOutcome:
        "Scores are 4 w1 for a, 4 w2 for b and w1 + w2 for c; at (1/2, 1/2) they are 2, 2 and 1. For c to be best you would need w2 >= 3 w1 and w1 >= 3 w2 together, impossible for positive weights. The action no positive weighting selects is the one a mixture dominates.",
      hint: "w1 + w2 >= 4 w1 rearranges to w2 >= 3 w1.",
      conceptsExplored: ["math-pareto-nash-equilibrium-scalarization"],
    },
    {
      instruction:
        "Two players. Player 1 picks row U or D, player 2 picks column L or R; each has two objectives. Player 1's payoffs: (U,L) = (3,1), (U,R) = (2,2), (D,L) = (1,3), (D,R) = (1,1). Player 2's payoffs: (U,L) = (2,0), (U,R) = (0,2), (D,L) = (1,1), (D,R) = (2,2). For each of the four pure profiles, check whether either player has a unilateral deviation that dominates its current payoff.",
      expectedOutcome:
        "(U,L) and (U,R) are Pareto-Nash equilibria: every deviation there is incomparable or worse. (D,L) is not, since player 2 moving to R gets (2,2), dominating (1,1). (D,R) is not, since player 1 moving to U gets (2,2), dominating (1,1).",
      hint: "A unilateral deviation changes one player's action only: player 1 compares within a column, player 2 within a row.",
      conceptsExplored: ["math-pareto-nash-equilibrium-scalarization"],
    },
    {
      instruction:
        "Scalarize the game with weights (3/4, 1/4) for both players. Fill in each player's scalar payoff table and find the pure Nash equilibria.",
      expectedOutcome:
        "Player 1's scores: (U,L) 2.5, (U,R) 2, (D,L) 1.5, (D,R) 1. Player 2's scores: (U,L) 1.5, (U,R) 0.5, (D,L) 1, (D,R) 2. The only pure Nash equilibrium is (U,L): at (U,R) and (D,L) player 2 gains by switching column, and at (D,R) player 1 gains by switching to U.",
      hint: "Player 1 at (U,L): 0.75 * 3 + 0.25 * 1 = 2.5.",
      conceptsExplored: ["math-pareto-nash-equilibrium-scalarization","adaptive-systems-soft-update-equilibrium-selection"],
    },
    {
      instruction:
        "Keep player 1's weights at (3/4, 1/4) and change player 2's to (1/4, 3/4). Recompute player 2's table and the pure Nash equilibria. Then, with weights (a, 1-a) for player 1 and (b, 1-b) for player 2, find for which a and b each of the four profiles is a Nash equilibrium.",
      expectedOutcome:
        "Player 2's scores become (U,L) 0.5, (U,R) 1.5, (D,L) 1, (D,R) 2, and the only pure Nash equilibrium is (U,R). In general (U,L) is Nash when a >= 1/2 and b >= 1/2, (U,R) when b <= 1/2 for any a, and (D,L), (D,R) for no weights. The union of pure Nash equilibria over strictly positive weights is exactly the set of pure Pareto-Nash equilibria found in step 3.",
      hint: "Player 1 prefers U in column L when 3a + (1-a) >= a + 3(1-a); in column R it scores 2 against 1 whatever a is. Player 2 scores 1 at (D,L) and 2 at (D,R) for every b.",
      conceptsExplored: ["math-pareto-nash-equilibrium-scalarization"],
    },
    {
      instruction:
        "Change one entry: let player 2's payoff at (D,R) be (2,1) instead of (2,2). Re-examine the profile (D,L) under two rules: the Pareto-Nash rule of step 3, and a weak rule that only forbids deviations strictly improving every objective at once.",
      expectedOutcome:
        "At (D,L) player 2 can move to R and go from (1,1) to (2,1): objective one improves and objective two is not sacrificed, so (D,L) is still not a Pareto-Nash equilibrium. But the move does not strictly improve both objectives, and player 1's move to U gives (3,1) against (1,3), so (D,L) is a weak Pareto-Nash equilibrium.",
      hint: "Mixtures of L and R give player 2 the payoff (1 + p, 1), never more than 1 in the second objective.",
      conceptsExplored: ["math-pareto-nash-equilibrium-scalarization"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2509.23026 and state which of its claims your steps 3 to 6 illustrated on a one-state game, and what the paper asserts beyond a single table.",
      expectedOutcome:
        "You can say that steps 3 to 5 illustrate the paper's result that PNEs coincide with the Nash equilibria of the linearly scalarized games with strictly positive weights, and step 6 its Weak Pareto-Nash Equilibrium. The paper proves this for Multi-Objective Markov Games, shows PNEs always exist, and bounds the weak gap by the Nash gap of any linearly scalarized game, so an approximate Nash equilibrium of a scalarized game is also an approximate WPNE.",
      hint: "A matrix game is a Markov game with one state; the paper's setting adds states and transitions.",
      conceptsExplored: ["math-pareto-nash-equilibrium-scalarization","math-monotone-allocation-critical-payment"],
    },
  ],
};
