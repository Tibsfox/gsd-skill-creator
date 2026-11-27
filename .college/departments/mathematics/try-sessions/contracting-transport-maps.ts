/**
 * Contracting Transport Maps try-session (July-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/contracting-transport-maps
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const contractingTransportMapsSession: TrySessionDefinition = {
  id: "math-contracting-transport-maps-first-steps",
  title: "Contracting Transport Maps: Moving Mass Without Stretching",
  description:
    "Build transport maps between simple one- and two-dimensional measures, test which ones are contracting, and see how a contracting map carries a spectral-gap bound from the model to the target.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Let mu be the uniform probability measure on the interval [0, 2] and nu the uniform probability measure on [0, 1]. Check that T(x) = x/2 pushes mu onto nu and that it never increases distances. Then ask the reverse question: is there any distance-nonincreasing map that pushes nu onto mu?",
      expectedOutcome:
        "T sends [0, 2] onto [0, 1] and halves every length, so a subinterval of nu-mass m is the image of a subinterval of mu-mass m, and |T(x) - T(y)| = |x - y| / 2: T is a contracting transport map. No contracting map goes the other way, because the image of [0, 1] under a 1-Lipschitz map has diameter at most 1 while the support of mu has diameter 2.",
      hint: "Pushforward means the nu-mass of a set B is the mu-mass of the points that T sends into B. A 1-Lipschitz map cannot increase the distance between the two farthest points.",
      conceptsExplored: ["math-contracting-transport-maps"],
    },
    {
      instruction:
        "Show that a contracting transport map can never increase variance. Use the identity Var(X) = (1/2) E[(X - X')^2] for independent copies X and X', apply it to T(X), and check the conclusion on step 1. Then decide whether the standard Gaussian N(0, 1) can be pushed onto N(0, 4) by a contracting map.",
      expectedOutcome:
        "Since |T(X) - T(X')| is at most |X - X'|, Var(T(X)) is at most Var(X). In step 1 the variances are 1/3 for the uniform measure on [0, 2] and 1/12 for the uniform measure on [0, 1], consistent with this. N(0, 4) has variance 4, larger than 1, so no contracting map carries N(0, 1) onto it, whereas T(x) = x/2 carries N(0, 1) onto N(0, 1/4).",
      hint: "The uniform measure on an interval of length L has variance L^2 / 12.",
      conceptsExplored: ["math-contracting-transport-maps","math-descriptive-statistics"],
    },
    {
      instruction:
        "Keep mu uniform on [0, 2] (density 1/2) and let nu have density g(y) = 1/2 + y on [0, 1]. The increasing transport map solves G(T(x)) = F(x), where F and G are the cumulative distribution functions of mu and nu. Find T, evaluate T(1), and compute its derivative to decide whether T is contracting.",
      expectedOutcome:
        "F(x) = x/2 and G(y) = y/2 + y^2/2, so T(x)^2 + T(x) - x = 0 and T(x) = (-1 + sqrt(1 + 4x)) / 2, with T(0) = 0, T(2) = 1 and T(1) about 0.618. The derivative is 1 / sqrt(1 + 4x), which runs from 1 at x = 0 down to 1/3 at x = 2, so T is contracting. In general the derivative of T at x is the source density at x divided by the target density at T(x).",
      hint: "Differentiate G(T(x)) = F(x) to get g(T(x)) times the derivative of T equal to the density of mu. Here g is at least 1/2 everywhere, so the ratio never exceeds 1. In one dimension this increasing map is also the optimal transport map for quadratic cost.",
      conceptsExplored: ["math-contracting-transport-maps","math-optimal-transport"],
    },
    {
      instruction:
        "Suppose mu satisfies a Poincaré inequality: the variance of h under mu is at most 1/lambda times the mu-average of the squared derivative of h, for every smooth h. Let T be a contracting transport map from mu to nu, take any test function g on the target and apply the inequality to h = g composed with T. What do you get for nu? Check it on step 1, where the best lambda for the uniform measure on an interval of length L is (pi / L)^2.",
      expectedOutcome:
        "The variance of g under nu equals the variance of h under mu, and by the chain rule the derivative of h is at most the derivative of g evaluated at T in absolute value, so the mu-average of the squared derivative of h is at most the nu-average of the squared derivative of g. Hence nu satisfies the same inequality with the same lambda: the target's spectral gap is at least the model's. In step 1 the gaps are pi^2 / 4, about 2.47, for [0, 2] and pi^2, about 9.87, for [0, 1], consistent with this.",
      hint: "Two facts do all the work: T pushes mu onto nu, so mu-averages of functions of T(x) are nu-averages; and T is 1-Lipschitz, so its derivative is at most 1 in absolute value.",
      conceptsExplored: ["math-contracting-transport-maps","math-bakry-emery-curvature-dimension"],
    },
    {
      instruction:
        "In the plane, let mu be the uniform probability measure on the unit disk. Consider the linear maps A(x, y) = (x, y/2) and B(x, y) = (2x, y/2). Each pushes mu onto the uniform probability measure on an ellipse. Which is contracting? For the ellipse reached by B, could some other, cleverer map be contracting?",
      expectedOutcome:
        "A has largest stretch factor 1, so it is a contracting transport map onto the ellipse with semi-axes 1 and 1/2. B stretches the x direction by 2, so it is not contracting, even though its ellipse (semi-axes 2 and 1/2) has the same area pi as the disk. No contracting map onto that ellipse exists at all: its diameter is 4, and a 1-Lipschitz image of the unit disk has diameter at most 2. Preserving normalized volume and decreasing distances are separate requirements.",
      hint: "A linear map's Lipschitz constant is its largest singular value; for a diagonal matrix that is the largest absolute diagonal entry. An invertible linear map sends a uniform measure to a uniform measure.",
      conceptsExplored: ["math-contracting-transport-maps","math-transformations"],
    },
    {
      instruction:
        "A round two-dimensional sphere of radius r has Gaussian curvature 1 / r^2, intrinsic diameter pi r, and first nonzero Laplace eigenvalue 2 / r^2. Use scaling from the unit sphere to test radius 1/2 and radius 2 as targets for a contracting map that preserves normalized area. Then read the abstract of the cited paper (arXiv 2607.27711, 2026) and state which curvature hypothesis and which dimensions its results involve.",
      expectedOutcome:
        "Radius 1/2 has curvature 4, and scaling by 1/2 is a contracting transport map; its eigenvalue 8 is at least the unit sphere's 2, as step 4 predicts. Radius 2 has curvature 1/4 and diameter 2 pi, larger than pi, so no contracting map from the unit sphere reaches it. The paper goes far beyond round targets: using inverse mean curvature flow it proves, in dimension two, a conjecture of E. Milman for every smooth two-sphere with Gaussian curvature at least one; counterexamples in dimensions n at least 3 show that the restriction to dimension two is sharp; and for every n at least 2 it gives a contracting transport map from the uniform probability measure on a round hemisphere to the uniform probability measure on any closed geodesically convex subset of positive volume.",
      hint: "For round spheres, curvature at least one is the condition r at most 1, exactly the range in which scaling from the unit sphere does not stretch.",
      conceptsExplored: ["math-contracting-transport-maps","math-bakry-emery-curvature-dimension"],
    },
  ],
};
