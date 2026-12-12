/**
 * Gaussian Comparison Extreme Eigenvalues try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/mathematics/try-sessions/gaussian-comparison-extreme-eigenvalues
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const gaussianComparisonExtremeEigenvaluesSession: TrySessionDefinition = {
  id: "math-gaussian-comparison-extreme-eigenvalues-first-steps",
  title: "Gaussian Comparison: Bounding a Top Eigenvalue by Its Gaussian Twin",
  description:
    "Work a 2-by-2 random matrix series by hand in its sign version and its Gaussian version, see in what sense the Gaussian one dominates, and connect the pattern to the comparison theorem for general independent sums.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with scalars, the 1-by-1 case. Let eps be a random sign (+1 or -1 with probability 1/2 each) and g a standard normal; both have mean 0 and variance 1. Compute the moment generating functions E exp(t*eps) and E exp(t*g) and compare them at t = 1.",
      expectedOutcome:
        "E exp(t*eps) = cosh(t) and E exp(t*g) = exp(t^2/2). At t = 1 these are about 1.543 and 1.649, and cosh(t) <= exp(t^2/2) for every t: the Gaussian with matched mean and variance dominates the sign variable at the level of exponential moments.",
      hint: "Compare the Taylor series term by term: cosh has t^(2k)/(2k)! and exp(t^2/2) has t^(2k)/(2^k k!), and (2k)! >= 2^k k!.",
      conceptsExplored: ["math-gaussian-comparison-extreme-eigenvalues"],
    },
    {
      instruction:
        "Move to matrices. Let A1 = [[1,0],[0,-1]] and A2 = [[0,1],[1,0]], and form the sign series Y = eps1*A1 + eps2*A2 with independent random signs. Write Y out and find its two eigenvalues for every choice of signs.",
      expectedOutcome:
        "Y = [[eps1, eps2],[eps2, -eps1]] has trace 0 and determinant -(eps1^2 + eps2^2) = -2, so its eigenvalues are +sqrt(2) and -sqrt(2) for all four sign choices. The maximum eigenvalue is exactly sqrt(2), about 1.414, with no randomness left.",
      hint: "For a 2-by-2 symmetric matrix with trace 0 the eigenvalues are plus and minus sqrt(-det).",
      conceptsExplored: ["math-gaussian-comparison-extreme-eigenvalues"],
    },
    {
      instruction:
        "Build the Gaussian twin Z = g1*A1 + g2*A2 with independent standard normals. Check that Y and Z have the same mean and the same expected square, then find the eigenvalues of Z and the expected maximum eigenvalue.",
      expectedOutcome:
        "Both have mean 0 and E[Y^2] = E[Z^2] = A1^2 + A2^2 = 2I. The eigenvalues of Z are plus and minus sqrt(g1^2 + g2^2), and the expected maximum is sqrt(pi/2), about 1.253, which is smaller than the 1.414 of the sign series. In this toy pair, matching the mean and the expected square does not by itself order the expected top eigenvalues.",
      hint: "sqrt(g1^2 + g2^2) has the Rayleigh distribution, whose mean is sqrt(pi/2).",
      conceptsExplored: ["math-gaussian-comparison-extreme-eigenvalues"],
    },
    {
      instruction:
        "For the toy pair of steps 2 and 3, compare trace moments instead of expected top eigenvalues: compute E tr(Y^4) and E tr(Z^4), then the general E tr(Y^(2k)) and E tr(Z^(2k)).",
      expectedOutcome:
        "Y^2 = 2I gives tr(Y^4) = 8. Z^2 = (g1^2 + g2^2) I gives E tr(Z^4) = 2 * E[(g1^2 + g2^2)^2] = 2 * 8 = 16. In general E tr(Y^(2k)) = 2 * 2^k and E tr(Z^(2k)) = 2 * 2^k * k!, so the Gaussian twin dominates every even trace moment, and hence the trace exponential.",
      hint: "g1^2 + g2^2 is exponential with mean 2, so its k-th moment is 2^k * k!. For k = 2: 3 + 3 + 2 = 8.",
      conceptsExplored: ["math-gaussian-comparison-extreme-eigenvalues"],
    },
    {
      instruction:
        "Now use a Gaussian tool. The classical bound for a Gaussian series is E lambda_max(Z) <= sqrt(2 v log d) with v the spectral norm of the sum of A_i^2 and log the natural logarithm. Evaluate it for this example (d = 2) and compare it with both top eigenvalues.",
      expectedOutcome:
        "v = norm of 2I = 2, so the bound is sqrt(2 * 2 * ln 2) = sqrt(2.773), about 1.665. It exceeds both 1.253 (Gaussian) and 1.414 (signs): because the bound is proved through trace exponential moments, where the Gaussian dominates, it transfers to the sign series.",
      hint: "ln 2 is about 0.6931. The proof of the bound only uses E tr exp(t*Z), which step 4 shows is at least E tr exp(t*Y).",
      conceptsExplored: ["math-gaussian-comparison-extreme-eigenvalues"],
    },
    {
      instruction:
        "See where the log d comes from, in a commuting case. Take Z = diag(g1, g2), a Gaussian series with coefficients E11 and E22, and its sign version Y = diag(eps1, eps2). Compute v, the bound, and the exact expected maximum eigenvalues E max(g1, g2) and E max(eps1, eps2). Then say how to turn a maximum-eigenvalue bound into bounds on the minimum eigenvalue and the spectral norm.",
      expectedOutcome:
        "v = norm of E11 + E22 = 1, so the bound is sqrt(2 ln 2), about 1.177. E max(g1, g2) = 1/sqrt(pi), about 0.564, and E max(eps1, eps2) = 3/4 - 1/4 = 0.5, so here the Gaussian version has the larger expected top eigenvalue and both sit below the bound. For d independent normals the maximum grows like sqrt(2 log d), so the dimension factor cannot be removed in general. lambda_min(Y) = -lambda_max(-Y), and the spectral norm is the larger of lambda_max(Y) and lambda_max(-Y).",
      hint: "max(g1, g2) = (g1 + g2)/2 + |g1 - g2|/2, and g1 - g2 is normal with variance 2, so E|g1 - g2| = 2/sqrt(pi). max(eps1, eps2) is -1 only when both signs are -1, probability 1/4.",
      conceptsExplored: ["math-gaussian-comparison-extreme-eigenvalues"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2603.04365). Read the abstract's statement of the theorem and list, in your own words, what is compared with what, what the corollaries cover, and which application it singles out. Note what the abstract does not give.",
      expectedOutcome:
        "You state: the maximum eigenvalue of a sum of independent random symmetric matrices is dominated by the maximum eigenvalue of a Gaussian random matrix whose statistics match the sum; corollaries address the minimum eigenvalue and the spectral norm, and the proof strategy also extends to matrix martingale sequences; the techniques deliver the first complete proof that a sparse random dimension reduction map has the injectivity properties conjectured by Nelson & Nguyen in 2013. The abstract does not give the theorem's hypotheses or its exact form, so those must be taken from the paper itself.",
      hint: "The abstract's reason the method is powerful: there is a vast arsenal of tools for treating Gaussian random matrices.",
      conceptsExplored: ["math-gaussian-comparison-extreme-eigenvalues"],
    },
  ],
};
