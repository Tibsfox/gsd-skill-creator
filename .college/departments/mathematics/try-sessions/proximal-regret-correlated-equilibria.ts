/**
 * Proximal Regret Correlated Equilibria try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/mathematics/try-sessions/proximal-regret-correlated-equilibria
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const proximalRegretCorrelatedEquilibriaSession: TrySessionDefinition = {
  id: "math-proximal-regret-correlated-equilibria-first-steps",
  title: "Proximal Regret: Between External and Swap",
  description:
    "Compute a proximal map, two classical regrets and a correlated equilibrium by hand, then place the paper's proximal regret and its equilibrium between the notions you computed.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with the operator. For f(u) = |u| the proximal map sends x to the minimiser of |u| + (u - x)^2 / 2. Compute it at x = 3 and at x = 0.5.",
      expectedOutcome:
        "The map is soft-thresholding by 1: x = 3 goes to 2 and x = 0.5 goes to 0. Each point moves toward the minimiser of f by at most the threshold.",
      hint: "For u > 0 set the derivative 1 + (u - x) to zero; if that gives u <= 0 the minimiser is 0.",
      conceptsExplored: ["math-proximal-regret-correlated-equilibria","math-resolvent-moreau-algorithm-duality"],
    },
    {
      instruction:
        "Two actions A and B, four rounds. Losses of (A, B) are (1, 0), (0, 1), (1, 0), (0, 1). The learner plays A, B, A, B. Compute the learner's total loss and its external regret against the best fixed action.",
      expectedOutcome:
        "The learner's loss is 4. Always playing A costs 2 and always playing B costs 2, so the external regret is 4 - 2 = 2.",
      hint: "External regret = learner's cumulative loss minus the smallest column total.",
      conceptsExplored: ["math-proximal-regret-correlated-equilibria"],
    },
    {
      instruction:
        "Same data. Now allow a swap rule: every time the learner played A it plays B instead, and every time it played B it plays A. Compute the loss under this rule and the swap regret.",
      expectedOutcome:
        "The swapped play B, A, B, A costs 0, so the swap regret is 4 - 0 = 4, larger than the external regret of 2. Swap deviations contain the fixed-action deviations, so swap regret is never smaller.",
      hint: "A constant rule (send every action to A) is one particular swap rule.",
      conceptsExplored: ["math-proximal-regret-correlated-equilibria"],
    },
    {
      instruction:
        "Run projected gradient descent on the interval [-1, 1] with linear losses g_t x, where g = +1, -1, +1, -1, step size 0.5 and start x_1 = 0. List x_1 to x_4, the total loss, and the external regret.",
      expectedOutcome:
        "The iterates are 0, -0.5, 0, -0.5; the losses are 0, 0.5, 0, 0.5, total 1. The gradients sum to 0, so every fixed point costs 0 and the external regret is 1, below the textbook bound 1/(2 x 0.5) + (0.5/2) x 4 = 2.",
      hint: "Update: x_(t+1) = clip(x_t - 0.5 g_t). Textbook bound for comparator u: |x_1 - u|^2 / (2 eta) + (eta / 2) times the sum of g_t^2.",
      conceptsExplored: ["math-proximal-regret-correlated-equilibria"],
    },
    {
      instruction:
        "Equilibria. In the game of chicken with payoffs (Dare, Dare) = (0, 0), (Dare, Chicken) = (7, 2), (Chicken, Dare) = (2, 7), (Chicken, Chicken) = (6, 6), a mediator draws (C, C), (D, C), (C, D) with probability 1/3 each and tells each player only its own action. Check that the row player gains nothing by disobeying, and compute its expected payoff.",
      expectedOutcome:
        "Told C, the opponent plays C or D with probability 1/2 each: obeying gives 4, deviating to D gives 3.5. Told D, the opponent plays C: obeying gives 7, deviating gives 6. It is a correlated equilibrium with expected payoff 5 per player, and hence also a coarse correlated equilibrium.",
      hint: "Condition on the recommendation. Coarse correlated equilibrium only tests deviations chosen before the recommendation is seen, a weaker requirement.",
      conceptsExplored: ["math-proximal-regret-correlated-equilibria","adaptive-systems-equilibrium-guarantees-versus-learning-dynamics"],
    },
    {
      instruction:
        "Set the step size for a horizon. With comparator distance at most 1 and gradients of size at most 1 the textbook external-regret bound is 1/(2 eta) + eta T / 2. Minimise it over eta for T = 100.",
      expectedOutcome:
        "The minimiser is eta = 1/sqrt(T) = 0.1, giving 5 + 5 = 10 = sqrt(100). External regret of gradient descent grows like sqrt(T), so the average regret per round goes to 0.",
      hint: "The two terms are equal at the minimum.",
      conceptsExplored: ["math-proximal-regret-correlated-equilibria"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2511.01852 against your results. Where does proximal regret sit relative to steps 2 and 3, where do proximal correlated equilibria sit relative to step 5, and what does the main result say about the algorithm of steps 4 and 6?",
      expectedOutcome:
        "Proximal regret lies strictly between external and swap regret; no-proximal-regret play in a general convex game converges to proximal correlated equilibria, a refinement of coarse correlated equilibria; and unmodified Online Gradient Descent achieves an optimal O(sqrt(T)) bound on proximal regret, a stronger notion than the external regret bounded in step 6.",
      hint: "A stronger regret notion rules out more deviations, so fewer distributions survive as equilibria.",
      conceptsExplored: ["math-proximal-regret-correlated-equilibria","math-resolvent-moreau-algorithm-duality","math-bregman-projection"],
    },
  ],
};
