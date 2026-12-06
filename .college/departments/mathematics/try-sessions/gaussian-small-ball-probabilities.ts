/**
 * Gaussian Small Ball Probabilities try-session (November-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/gaussian-small-ball-probabilities
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const gaussianSmallBallProbabilitiesSession: TrySessionDefinition = {
  id: "math-gaussian-small-ball-probabilities-first-steps",
  title: "Gaussian Small Ball Probabilities: How Unlikely Is a Small Supremum",
  description:
    "Start from one Gaussian variable in a short interval, pass to cubes, discs and Brownian paths, and see why the size of a small ball probability is a question about the geometry of a convex body.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Let g be a standard Gaussian variable. Write P(|g| at most eps) with the error function and evaluate it at eps = 1 and eps = 0.1. Compare the second value with the linear estimate eps * sqrt(2/pi), which is eps times twice the density at the origin.",
      expectedOutcome:
        "P(|g| at most eps) = erf(eps/sqrt(2)). It is about 0.6827 at eps = 1 and about 0.0797 at eps = 0.1, close to the linear estimate 0.1 * 0.7979 = 0.0798: in one dimension a small ball probability is proportional to eps.",
      hint: "In Python use math.erf(eps / math.sqrt(2)); the standard Gaussian density at 0 is 1/sqrt(2 pi), about 0.3989.",
      conceptsExplored: ["math-gaussian-small-ball-probabilities"],
    },
    {
      instruction:
        "Take G = (g_1, ..., g_n) with independent standard coordinates. The event that max |g_i| is at most eps says G lies in the cube of half-width eps; it also says that the supremum of the process X_t = (G, t), the inner product, over the index set T of the 2n signed basis vectors is at most eps. Compute the probability for n = 10 and eps = 1, and explain why replacing T by its convex hull changes nothing.",
      expectedOutcome:
        "The probability is 0.6827^10, about 0.022, so -log p is about 3.82, ten times the one-dimensional value 0.382: at fixed eps the exponent grows linearly in n. A linear function on a convex hull is largest at an extreme point, so the supremum over the hull of T (the cross-polytope) equals the supremum over T. Only the convexified index set matters, and the event is that G lies in eps times its polar body, the cube.",
      hint: "Independence turns the cube probability into a product of n equal factors.",
      conceptsExplored: ["math-gaussian-small-ball-probabilities","math-generic-chaining-majorizing-measures"],
    },
    {
      instruction:
        "In the plane, with G = (g_1, g_2), compare three symmetric convex sets: the disc of radius 1, the square of half-width 1, and the disc of radius sqrt(2). Use P(|G| at most r) = 1 - exp(-r^2/2) for the discs. Then shrink the first disc to radius 0.1.",
      expectedOutcome:
        "The values are about 0.3935, 0.4661 and 0.6321, increasing because the small disc lies inside the square, which lies inside the large disc. At radius 0.1 the disc has probability about 0.00499, close to r^2/2 = 0.005. In dimension n the probability shrinks like eps^n, a power law, so -log p grows only like n log(1/eps).",
      hint: "For two independent standard coordinates |G|^2 is exponentially distributed with mean 2; the square is a product of two intervals.",
      conceptsExplored: ["math-gaussian-small-ball-probabilities"],
    },
    {
      instruction:
        "Shift the interval of step 1: compute P(|g - 1| at most 1), the Gaussian measure of [0, 2], and compare it with the centred interval [-1, 1] of the same length.",
      expectedOutcome:
        "The measure of [0, 2] is Phi(2) - Phi(0), about 0.4772, less than 0.6827. This is Anderson's inequality in one dimension: among all translates of a symmetric convex set the centred one has the largest Gaussian measure, which is why the small ball problem is posed for symmetric convex sets.",
      hint: "Phi is the standard Gaussian distribution function; Phi(2) is about 0.9772 and Phi(0) = 0.5.",
      conceptsExplored: ["math-gaussian-small-ball-probabilities"],
    },
    {
      instruction:
        "Now an infinite-dimensional case. For Brownian motion B on [0, 1], P(sup |B_t| at most eps) equals (4/pi) times the sum over k = 0, 1, 2, ... of (-1)^k/(2k+1) * exp(-(2k+1)^2 pi^2/(8 eps^2)). Evaluate the first term at eps = 1, 0.5 and 0.25, and check the eps = 1 value by simulating random walks with 1000 Gaussian steps of variance 1/1000.",
      expectedOutcome:
        "The first term gives about 0.371, 0.0092 and 3.4e-9, and the second term is below 1e-5 in size already at eps = 1. So -log p behaves like pi^2/(8 eps^2): halving eps multiplies the exponent by 4, an exponential collapse instead of a finite-dimensional power law. The simulation gives about 0.39, a little above the formula, because a walk observed at 1000 grid times misses excursions between them.",
      hint: "The leading term is (4/pi) * exp(-pi^2/(8 eps^2)), and pi^2/8 is about 1.2337.",
      conceptsExplored: ["math-gaussian-small-ball-probabilities"],
    },
    {
      instruction:
        "A classical link going back to Kuelbs and Li ties the small ball rate to metric entropy. In its power-law form: if -log P(norm at most eps) grows like eps^(-a), then the logarithm of the covering number at scale eps of the unit ball of the process's reproducing-kernel Hilbert space grows like eps^(-b) with b = 2a/(2 + a). Compute b for Brownian motion (a = 2) and for integrated Brownian motion in the sup norm (a = 2/3), and compare with the rule that a Sobolev ball of smoothness s on an interval has entropy exponent 1/s.",
      expectedOutcome:
        "b = 4/4 = 1 for Brownian motion and b = (4/3)/(8/3) = 1/2 for integrated Brownian motion. These match smoothness s = 1 (functions with square-integrable derivative) and s = 2. The smoother the kernel ball, the fewer small balls cover it and the more slowly the small ball exponent grows: a probability question has become a covering question about a convex body.",
      hint: "The kernel ball of Brownian motion is the set of functions h with h(0) = 0 and integral of h'(t)^2 over [0, 1] at most 1.",
      conceptsExplored: ["math-gaussian-small-ball-probabilities"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2611.17071. List what it says was already well understood about suprema of Gaussian processes, what was missing, and what the paper's characterization involves. Which two further geometric quantities does it treat?",
      expectedOutcome:
        "Well understood: the typical magnitude and upper tail, thanks to Talagrand's Majorizing Measures theorem and Gaussian concentration. Missing: a general sharp characterization of the lower tail, despite the connections with metric entropy established by Kuelbs and Li. The paper establishes a sharp two-sided characterization of Gaussian small ball probabilities, involving both metric entropy and local widths of the underlying convex body, with an explicit chaining-type description of lower quantiles and a general comparison inequality for convex sets. It also treats intrinsic volumes (quermassintegrals) and the radii of random sections beyond the classical Dvoretzky range.",
      hint: "Step 6 used metric entropy alone on power-law examples; the abstract names a second ingredient, local widths of the convex body.",
      conceptsExplored: ["math-gaussian-small-ball-probabilities","math-generic-chaining-majorizing-measures"],
    },
  ],
};
