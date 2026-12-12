/**
 * Uniform Stability Collective Rationality try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/uniform-stability-collective-rationality
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const uniformStabilityCollectiveRationalitySession: TrySessionDefinition = {
  id: "adaptive-systems-uniform-stability-collective-rationality-first-steps",
  title: "When Stable Learning Is Collectively Rational",
  description:
    "Compare smoothed best-response learning near a strict equilibrium and at two mixed equilibria to see that stability alone promises nothing about welfare, then meet the result of So and Ma (arXiv 2510.14907, 2025) tying uniform stability of a mixed equilibrium to weak Pareto optimality. The examples are textbook linearizations, not applications of the paper's definition.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Use the prisoner's dilemma with payoffs (C,C) = (3,3), (C,D) = (0,5), (D,C) = (5,0), (D,D) = (1,1), row player first. Find each player's best responses and the Nash equilibrium, and compare its payoffs with mutual cooperation.",
      expectedOutcome:
        "D is strictly better against C (5 > 3) and against D (1 > 0), so (D,D) is the unique, strict Nash equilibrium. It pays (1,1) while (C,C) pays (3,3): both players would gain from a joint deviation, so the equilibrium is not weakly Pareto optimal.",
      hint: "An outcome is weakly Pareto optimal when no other outcome gives every player strictly more.",
      conceptsExplored: ["adaptive-systems-uniform-stability-collective-rationality","math-pareto-nash-equilibrium-scalarization"],
    },
    {
      instruction:
        "Let x1 and x2 be the players' probabilities of cooperating and run logit smoothed best response x1' = sigma(beta(u_C - u_D)) - x1, with u_C - u_D evaluated against x2, and symmetrically for x2, where sigma(z) = 1/(1 + e^(-z)) and beta = 3. Compute u_C - u_D against an opponent who cooperates with probability y, find the symmetric rest point, and linearize there.",
      expectedOutcome:
        "u_C - u_D = 3y - (5y + 1 - y) = -1 - y, so the rest point solves x = sigma(-3(1 + x)), giving x ≈ 0.042 and an expected payoff of about 1.12 per player. The off-diagonal Jacobian entry is -beta x(1 - x) ≈ -0.121, so the eigenvalues are about -0.88 and -1.12: a stable logit rest point near the strict equilibrium, and a socially inefficient one.",
      hint: "This is the abstract's contrast case: dynamics around strict equilibria can stabilize to socially-inefficient solutions.",
      conceptsExplored: ["adaptive-systems-uniform-stability-collective-rationality"],
    },
    {
      instruction:
        "Take matching pennies, in which player 1 wins +1 when the coins match and -1 otherwise and player 2 receives the negative; with x and y the players' probabilities of Heads, player 1's payoff advantage of Heads is 4y - 2 and player 2's is 2 - 4x. Linearize logit dynamics x' = sigma(beta(4y - 2)) - x, y' = sigma(beta(2 - 4x)) - y at the mixed equilibrium (1/2, 1/2), then ask whether any outcome makes both players better off.",
      expectedOutcome:
        "Since sigma'(0) = 1/4 the Jacobian is [[-1, beta], [-beta, -1]] with eigenvalues -1 ± i beta, so the mixed rest point is locally stable for every beta > 0. The game is zero-sum, so no outcome raises both payoffs: every outcome, the equilibrium included, is weakly Pareto optimal.",
      hint: "In a zero-sum game one player's gain is the other's loss, so a joint improvement is impossible.",
      conceptsExplored: ["adaptive-systems-uniform-stability-collective-rationality","adaptive-systems-uncoupled-learning-simultaneous-stabilization"],
    },
    {
      instruction:
        "Take the coordination game with (A,A) = (B,B) = (1,1) and mismatches paying (0,0). Find its mixed equilibrium and payoff, and the eigenvalues there of logit dynamics x' = sigma(beta(2y - 1)) - x, y' = sigma(beta(2x - 1)) - y, where x and y are the probabilities of A.",
      expectedOutcome:
        "The mixed equilibrium is (1/2, 1/2) with expected payoff 1/2 each, Pareto-dominated by (A,A) at (1,1). The Jacobian is [[-1, beta/2], [beta/2, -1]] with eigenvalues -1 ± beta/2, so for beta > 2 the mixed rest point is a saddle and learners drift toward a pure coordination outcome.",
      hint: "Read steps 3 and 4 together: in these two examples the mixed rest point that stays stable is the one no joint deviation improves. They illustrate the direction of the result; they do not test the paper's definition.",
      conceptsExplored: ["adaptive-systems-uniform-stability-collective-rationality","adaptive-systems-soft-update-equilibrium-selection"],
    },
    {
      instruction:
        "Add to each player's prisoner's-dilemma payoff a term that depends only on the opponent's action: -5 when the opponent cooperates, 0 when it defects. Rewrite the table, recheck best responses, and say what happens to the logit dynamics of step 2 and to the Pareto comparison.",
      expectedOutcome:
        "The table becomes (C,C) = (-2,-2), (C,D) = (0,0), (D,C) = (0,0), (D,D) = (1,1). D is still strictly better against either action and u_C - u_D = -1 - y is unchanged, so the logit dynamics and their stability are identical, yet (D,D) is now the best outcome for both players and therefore weakly Pareto optimal. Stability cannot see such a change, while the welfare comparison can.",
      hint: "This is why a theorem linking stability to Pareto optimality has to carry a qualifier such as the paper's 'up to strategic equivalence'.",
      conceptsExplored: ["adaptive-systems-uniform-stability-collective-rationality","math-pareto-nash-equilibrium-scalarization"],
    },
    {
      instruction:
        "Discretize matching-pennies logit learning as the incremental rule x_(t+1) = x_t + eta (sigma(beta(4y_t - 2)) - x_t), and likewise for y, with beta = 5. Linearize at (1/2, 1/2) and compute the modulus of the eigenvalues for eta = 0.05 and eta = 0.1.",
      expectedOutcome:
        "The linearized map is I + eta J with eigenvalues 1 - eta ± i eta beta, of modulus sqrt((1 - eta)^2 + (eta beta)^2): about 0.982 for eta = 0.05, so the last iterate converges, and about 1.030 for eta = 0.1, so it spirals away. Local last-iterate convergence needs eta < 2/(1 + beta^2) = 2/26 ≈ 0.077.",
      hint: "Stability of the continuous-time dynamics in step 3 does not settle the last-iterate behaviour of the incremental rule; the step size and the smoothing both enter.",
      conceptsExplored: ["adaptive-systems-uniform-stability-collective-rationality"],
    },
    {
      instruction:
        "Compare your examples with the statement of the cited paper.",
      expectedOutcome:
        "The abstract works through the notion of uniform stability, concerned with equilibria of individually utility-seeking dynamics, and shows that, up to strategic equivalence, if a mixed equilibrium is uniformly stable, then it is weakly Pareto optimal, ruling out prisoner's-dilemma and tragedy-of-the-commons behaviour; it also shows that uniform stability determines the last-iterate convergence behavior for the family of incremental smoothed best-response dynamics, the question raised in step 6.",
      hint: "Contrast with step 2: the abstract notes that dynamics around strict equilibria can stabilize to socially-inefficient solutions, while individually utility-seeking behaviors near mixed Nash equilibria lead to collective rationality.",
      conceptsExplored: ["adaptive-systems-uniform-stability-collective-rationality","adaptive-systems-equilibrium-guarantees-versus-learning-dynamics"],
    },
  ],
};
