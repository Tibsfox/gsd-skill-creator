/**
 * Matrix-Vector Query Complexity try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/mathematics/try-sessions/matrix-vector-query-complexity
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const matrixVectorQueryComplexitySession: TrySessionDefinition = {
  id: "math-matrix-vector-query-complexity-first-steps",
  title: "Counting Products: How Many Times Must You Ask the Matrix",
  description:
    "Solve small systems using only matrix-vector products, count the products, and compare textbook conjugate gradient counts with the lower bounds the paper proves.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Let A = [[2, 1], [1, 2]] and b = (1, 0). You may only ask for products. Ask for Ab, then find numbers alpha and beta with x = alpha b + beta Ab solving Ax = b.",
      expectedOutcome:
        "Ab = (2, 1). The solution is x = (2/3, -1/3) = (4/3) b - (1/3) Ab, which lies in the Krylov subspace spanned by b and Ab. You could read off the coefficients because A was shown to you; an algorithm that sees only products needs a second one, A(Ab) = (5, 4), to determine them, so this 2 x 2 solve costs two products.",
      hint: "Match the second coordinate first: beta x 1 = -1/3. Then alpha + 2 beta = 2/3.",
      conceptsExplored: ["math-matrix-vector-query-complexity","math-polynomial-spectral-projectors"],
    },
    {
      instruction:
        "Explain step 1 with a polynomial. The characteristic polynomial of A is t^2 - 4t + 3. Use it to write the inverse of A as a polynomial in A.",
      expectedOutcome:
        "A^2 - 4A + 3I = 0 gives inverse(A) = (4I - A)/3, so x = (4b - Ab)/3, the same coefficients 4/3 and -1/3. A degree-k polynomial in A applied to b costs k products.",
      hint: "Multiply A^2 - 4A + 3I = 0 by the inverse of A and solve for it.",
      conceptsExplored: ["math-matrix-vector-query-complexity","math-polynomial-spectral-projectors"],
    },
    {
      instruction:
        "Condition number. For A = diag(1, 100) compute kappa, then the condition number of A-transpose times A, the matrix that conjugate gradient on the normal equations works with.",
      expectedOutcome:
        "kappa = 100. A-transpose times A = diag(1, 10000) has condition number 10000 = kappa squared.",
      hint: "For a diagonal matrix with positive entries the condition number is the largest entry divided by the smallest.",
      conceptsExplored: ["math-matrix-vector-query-complexity","math-sylvester-product-spectrum-reduction"],
    },
    {
      instruction:
        "The textbook conjugate gradient error factor per iteration on a symmetric positive definite matrix with condition number K is (sqrt(K) - 1)/(sqrt(K) + 1). Find how many iterations make the factor raised to the power k fall below 10^-6, for K = 100 and for the normal equations of step 3 (K = 10000).",
      expectedOutcome:
        "K = 100: factor 9/11, about 69 iterations. K = 10000: factor 99/101, about 691 iterations, each using one product with A and one with its transpose, so about 1382 products.",
      hint: "k >= ln(10^6) / ln(1/factor); ln(10^6) is about 13.816, ln(11/9) about 0.2007, ln(101/99) about 0.0200.",
      conceptsExplored: ["math-matrix-vector-query-complexity"],
    },
    {
      instruction:
        "Compare with the scale in the paper's first lower bound. Compute kappa x ln(1/epsilon) for kappa = 100 and epsilon = 10^-6 and set it beside the product count from step 4.",
      expectedOutcome:
        "100 x 13.816 is about 1382, the same scale as the roughly 1382 products of conjugate gradient on the normal equations. The abstract states Omega(kappa log(1/epsilon)) products are necessary even with randomization and transpose access, with explicit constants matching known upper bounds up to a factor of four.",
      hint: "The Omega hides a constant; the abstract says how tight it is, not the worked number here.",
      conceptsExplored: ["math-matrix-vector-query-complexity"],
    },
    {
      instruction:
        "An illustration of why the transpose matters (ours, not the paper's argument). In dimension 2 take the orthogonal matrices A1 = [[0, -1], [1, 0]] (a quarter turn) and A2 = [[0, 1], [1, 0]] (a swap of the coordinates), both perfectly conditioned, and b = (1, 0). An algorithm asks one product, with v = b. What does it see, what are the two solutions, and what would a single product with the transpose applied to b have given?",
      expectedOutcome:
        "Both matrices return (0, 1), so the query cannot tell them apart, yet the solutions are (0, -1) for A1 and (0, 1) for A2, a distance 2 apart; any single answer is at least 1 from one of them. For an orthogonal matrix the solution is the transpose times b, so one transpose product returns the exact solution in either case.",
      hint: "For an orthogonal matrix the inverse equals the transpose. The best single guess is the midpoint (0, 0).",
      conceptsExplored: ["math-matrix-vector-query-complexity"],
    },
    {
      instruction:
        "State the paper's second result and say what steps 1 to 6 do and do not show about it.",
      expectedOutcome:
        "The abstract states that one-sided algorithms, which lack access to the transpose, must use n matrix-vector products to solve an n x n linear system, even when the problem is perfectly conditioned. Step 6 only shows one fixed query failing in dimension 2; the paper's bound covers every one-sided algorithm, and together with the first bound it confirms the optimality of widely used Krylov subspace algorithms.",
      hint: "A lower bound must defeat adaptive and randomized choices of the query vectors, not one chosen query.",
      conceptsExplored: ["math-matrix-vector-query-complexity","math-smoothed-analysis-continuous-optimization"],
    },
  ],
};
