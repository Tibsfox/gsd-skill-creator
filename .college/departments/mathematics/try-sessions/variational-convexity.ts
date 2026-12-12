/**
 * Variational Convexity try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/mathematics/try-sessions/variational-convexity
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const variationalConvexitySession: TrySessionDefinition = {
  id: "math-variational-convexity-first-steps",
  title: "Variational Convexity: When a Stationary Point Must Be a Minimiser",
  description:
    "Classify stationary points of a smooth double well, then work a nonsmooth function that is convex on no neighbourhood of its minimiser and still passes the variational-convexity test there, and connect this to calculus rules for constrained programs.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take f(x) = (x^2 - 1)^2. Find every stationary point (where f'(x) = 0), the value of f there, and whether each is a local minimiser.",
      expectedOutcome:
        "f'(x) = 4x(x^2 - 1) vanishes at x = -1, 0 and 1. f(-1) = f(1) = 0 are minima and f(0) = 1 is a local maximum. Stationarity alone does not tell these apart.",
      hint: "f is never negative and equals 0 only at x = 1 and x = -1.",
      conceptsExplored: ["math-variational-convexity"],
    },
    {
      instruction:
        "Recall why convexity removes the problem. For a convex function h with 0 a subgradient at x, write the subgradient inequality and conclude. Then find where f from step 1 is convex by computing f''.",
      expectedOutcome:
        "The subgradient inequality h(y) >= h(x) + 0*(y - x) gives h(y) >= h(x) for all y, so x is a global minimiser. f''(x) = 12x^2 - 4 is nonnegative exactly when |x| >= 1/sqrt(3), about 0.577, so f is convex near x = 1 and x = -1 and not near x = 0.",
      hint: "12x^2 - 4 = 0 at x^2 = 1/3.",
      conceptsExplored: ["math-variational-convexity"],
    },
    {
      instruction:
        "For a smooth function the only subgradient at x is the derivative, so variational convexity at x for v = f'(x) asks that the graph of f' near x be that of a convex function's derivative, which is nondecreasing. Test this for f at x = 1 and at x = 0 using f'(x) = 4x(x^2 - 1).",
      expectedOutcome:
        "Near x = 1 the derivative is increasing (slope f''(1) = 8), so f is variationally convex at 1 for v = 0 and 1 is a local minimiser. Near x = 0 the derivative is decreasing (slope f''(0) = -4), so the test fails at the local maximum.",
      hint: "Take g = f on the interval where f is convex; the definition allows g to be f itself when f is locally convex.",
      conceptsExplored: ["math-variational-convexity","math-kurdyka-lojasiewicz-convergence-analysis"],
    },
    {
      instruction:
        "Now a nonsmooth case: g(x) = |x| - x^2. Show that g is not convex on any interval around 0 by testing the points 0.1 and 0.3 and their midpoint 0.2. Then write the subgradient set of g at 0.",
      expectedOutcome:
        "g(0.1) = 0.09, g(0.3) = 0.21 and g(0.2) = 0.16, which is above the average 0.15, so the convexity inequality fails; the same happens arbitrarily close to 0 because g is concave on each side. At 0 the slopes run from -1 on the left to +1 on the right, so the subgradient set is the interval [-1, 1], which contains 0.",
      hint: "Convexity would need g(0.2) <= (g(0.1) + g(0.3))/2.",
      conceptsExplored: ["math-variational-convexity"],
    },
    {
      instruction:
        "Check variational convexity of g at x = 0 for v = 0 with the convex candidate c(x) = |x|/2, the x-window U = (-1/4, 1/4) and the v-window (-1/2, 1/2). Verify (a) c <= g on U, (b) the pairs (x, slope) of g inside the two windows, (c) the same for c, and (d) the values at shared points. What follows about x = 0?",
      expectedOutcome:
        "(a) |x|/2 <= |x| - x^2 holds when |x| <= 1/2, so on all of U. (b) For 0 < x < 1/4 the slope of g is 1 - 2x > 1/2, outside the v-window, and symmetrically on the left, so only the pairs (0, v) with |v| < 1/2 remain. (c) c has slope 1/2 or -1/2 away from 0, also outside the open window, and subgradients [-1/2, 1/2] at 0: the same pairs. (d) g(0) = c(0) = 0. So g is variationally convex at 0 for v = 0, and g(x) >= |x|/2 >= 0 = g(0) on U: 0 is a local minimiser.",
      hint: "The window in v is what removes the concave branches: their slopes are near 1 and -1, not near 0.",
      conceptsExplored: ["math-variational-convexity"],
    },
    {
      instruction:
        "The property belongs to the pair (x, v), not to x alone. Test g at x = 0 for the subgradient v = 1: take the pairs (0.1, slope) and (0.2, slope) on the right branch and compute the product (difference of slopes) times (difference of points), which is never negative for a convex function.",
      expectedOutcome:
        "The slopes are 1 - 0.2 = 0.8 and 1 - 0.4 = 0.6, so the product is (0.8 - 0.6) * (0.1 - 0.2) = -0.02, which is negative. Such pairs lie in every window around (0, 1), so no convex function can share that piece of graph: g is not variationally convex at 0 for v = 1.",
      hint: "Subgradient maps of convex functions are monotone: (v1 - v2)(x1 - x2) >= 0.",
      conceptsExplored: ["math-variational-convexity"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2606.24545). Checking the definition by hand, as in step 5, does not scale to a constrained program. From the abstract, list the two kinds of object used to characterise variational convexity, the operations shown to preserve it, and the class of nonlinear programs where it is then identified. How does this differ from the usual second-order route?",
      expectedOutcome:
        "You list: characterizations through proximal hulls and epigraphs; preservation under nonlinear and linear composition, summation, and proximal averaging; identification in nonlinear programs with possibly nonsmooth objectives, continuously differentiable inequality constraints, and affine equality constraints. The resulting conditions ensure local minimizers, not merely stationary points, and extend beyond results that typically require twice continuously differentiable objectives and constraints.",
      hint: "Calculus rules let you verify the property piece by piece, the way convexity is usually verified for sums and compositions.",
      conceptsExplored: ["math-variational-convexity"],
    },
  ],
};
