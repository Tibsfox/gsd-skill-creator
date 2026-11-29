/**
 * Resolvent Moreau Algorithm Duality try-session (October-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/resolvent-moreau-algorithm-duality
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const resolventMoreauAlgorithmDualitySession: TrySessionDefinition = {
  id: "math-resolvent-moreau-algorithm-duality-first-steps",
  title: "Resolvents and Moreau Identities: One Iteration Seen from Two Sides",
  description:
    "Compute proximal maps by hand, verify Moreau's decomposition and its operator form, then run forward-backward splitting and Tseng's alternating minimization on a one-variable LASSO and watch the alternating scheme turn into a proximal iteration on the dual.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "The proximal map of f at x is the minimiser over u of f(u) + (u - x)^2/2. For f(u) = |u| work it out by cases (u positive, u negative, u = 0) and evaluate it at x = 3, x = 0.5 and x = -2.",
      expectedOutcome:
        "You obtain soft-thresholding: the prox is x - 1 when x is above 1, x + 1 when x is below -1, and 0 in between, giving 2, 0 and -1 at the three points.",
      hint: "For positive u the derivative is 1 + (u - x), which vanishes at u = x - 1; that root is positive only when x is above 1.",
      conceptsExplored: ["math-resolvent-moreau-algorithm-duality"],
    },
    {
      instruction:
        "The convex conjugate of |u| is the function that is 0 on [-1, 1] and +infinity outside, and its proximal map is the projection onto [-1, 1], that is, clipping. Clip the same three points and add each result to the matching value from step 1.",
      expectedOutcome:
        "Clipping gives 1, 0.5 and -1, and the sums are 2 + 1 = 3, 0 + 0.5 = 0.5 and -1 + (-1) = -2: each sum returns x. This is Moreau's decomposition x = prox_f(x) + prox_f*(x).",
      hint: "The conjugate is f*(y) = sup over u of (u y - |u|), which is 0 when |y| is at most 1 and +infinity otherwise.",
      conceptsExplored: ["math-resolvent-moreau-algorithm-duality","math-bregman-projection"],
    },
    {
      instruction:
        "Generalise. For a set-valued operator A define the resolvent J_A = (Id + A)^(-1), so y = J_A(x) means that x - y belongs to A(y). Rewrite that membership as a statement about the inverse operator A^(-1), and read off which resolvent has x - y as its value at x.",
      expectedOutcome:
        "x - y in A(y) is the same as y in A^(-1)(x - y), which says that x - y is a value of J_(A^-1) at x. Hence J_A + J_(A^-1) = Id. The derivation only rearranges memberships: neither convexity nor monotonicity was used.",
      hint: "The inverse swaps roles: v belongs to A(y) exactly when y belongs to A^(-1)(v). Apply this with v = x - y.",
      conceptsExplored: ["math-resolvent-moreau-algorithm-duality"],
    },
    {
      instruction:
        "Test the identity where monotonicity fails. Take the decreasing linear operator A(x) = -x/2, the derivative of the concave function -x^2/4. Compute J_A, then A^(-1) and J_(A^-1), and add the two resolvents at x = 3.",
      expectedOutcome:
        "J_A(x) = x/(1 - 1/2) = 2x, A^(-1)(x) = -2x and J_(A^-1)(x) = x/(1 - 2) = -x. At x = 3 the values are 6 and -3, which sum to 3. The identity holds although A is not monotone and J_A doubles distances instead of shrinking them.",
      hint: "Solve y + A(y) = x for y. Slope -1 is the one case to avoid, because there Id + A is not invertible.",
      conceptsExplored: ["math-resolvent-moreau-algorithm-duality"],
    },
    {
      instruction:
        "Run forward-backward splitting on the one-variable LASSO: minimise (x - 3)^2/2 + |x|. With step 0.5 the update is x_new = soft(x - 0.5 (x - 3), 0.5), where soft(v, t) moves v toward zero by t and returns 0 if |v| is at most t. Start from x = 0 and take four steps.",
      expectedOutcome:
        "The iterates are 1, 1.5, 1.75 and 1.875, approaching the minimiser x = 2 = soft(3, 1). The error halves at every step: 2, 1, 0.5, 0.25, 0.125.",
      hint: "The update simplifies to soft(0.5 x + 1.5, 0.5), which equals 0.5 x + 1 for the iterates here.",
      conceptsExplored: ["math-resolvent-moreau-algorithm-duality","math-exponential-decay"],
    },
    {
      instruction:
        "Solve the same problem by Tseng's alternating minimization. Split it as: minimise (x - 3)^2/2 + |z| subject to x = z, with multiplier m and penalty 0.5. Each round computes x = 3 - m (minimise the Lagrangian in x), z = soft(x + 2m, 2) (minimise in z with the quadratic penalty added), then m_new = m + 0.5 (x - z). Start from m = 0, run two rounds, and compare the multipliers with the projected-gradient rule m_new = clip(m + 0.5 (3 - m), -1, 1).",
      expectedOutcome:
        "Round 1 gives x = 3, z = 1, m = 1; round 2 gives x = 2, z = 2, m = 1, so the scheme has reached the solution x = z = 2 with multiplier 1. The projected-gradient rule gives the same multipliers, clip(1.5) = 1 and then clip(2) = 1: the alternating scheme is forward-backward splitting applied to the dual problem, maximise 3m - m^2/2 over m in [-1, 1].",
      hint: "Write v = x + 2m. Then m_new = 0.5 (v - soft(v, 2)) = 0.5 clip(v, -2, 2) = clip(m + 0.5 x, -1, 1): the identity of step 2, rescaled, converts one scheme into the other.",
      conceptsExplored: ["math-resolvent-moreau-algorithm-duality"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2610.29548 against steps 3 to 6. Which identity turned the multiplier update of the alternating scheme into a proximal step on the dual, which assumptions does the paper say the correspondence does not need, and which new algorithm pair does it report?",
      expectedOutcome:
        "The multiplier update became a dual proximal step through the identity of steps 2 and 3, which step 4 showed survives without monotonicity. The paper states that the primal-dual relationships between forward-backward splitting and Tseng's alternating minimization algorithm, and between the Douglas-Rachford method and ADMM, hold generically and irrespective of problem assumptions, with monotonicity, weak monotonicity, Lipschitz continuity and injectivity of linear operators all unnecessary. It adds a pairing of backward-backward splitting with a special instance of the alternating minimization algorithm, and reports experiments in which that approach reliably outperforms FISTA and SR3 on the LASSO problem.",
      hint: "Look for the sentence listing the assumptions shown to be unnecessary, and for the word novel.",
      conceptsExplored: ["math-resolvent-moreau-algorithm-duality"],
    },
  ],
};
