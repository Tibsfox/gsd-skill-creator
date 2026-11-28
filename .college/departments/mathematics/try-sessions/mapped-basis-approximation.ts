/**
 * Mapped Basis Approximation try-session (September-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/mapped-basis-approximation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const mappedBasisApproximationSession: TrySessionDefinition = {
  id: "math-mapped-basis-approximation-first-steps",
  title: "Mapping Instead of Resampling: Fake Nodes, Rescaling and Lifting",
  description:
    "Keep a set of samples fixed and improve the fit three ways by composing with a map: the approximation space (fake nodes), the operator (rescaling) and the geometry (a lifted kernel).",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the five equispaced nodes -1, -1/2, 0, 1/2, 1 and the map S(x) = -cos(pi (x + 1) / 2). Compute S at each node.",
      expectedOutcome:
        "S gives -1, -0.7071, 0, 0.7071, 1, that is -cos(k pi / 4) for k = 0, ..., 4: the Chebyshev-Lobatto nodes, which cluster toward the endpoints. S is increasing and maps [-1, 1] onto itself.",
      hint: "S(-1/2) = -cos(pi/4) and S(1/2) = -cos(3 pi/4).",
      conceptsExplored: ["math-mapped-basis-approximation","math-trig-functions"],
    },
    {
      instruction:
        "Sample the Runge function f(x) = 1/(1 + 25 x^2) at the five equispaced nodes. Find the degree-4 interpolating polynomial p, which by symmetry has the form 1 + a x^2 + b x^4, and evaluate it at x = 0.75.",
      expectedOutcome:
        "The samples are 1/26 at x = -1 and 1, 4/29 at x = -1/2 and 1/2, and 1 at 0. Solving gives a = -3225/754, about -4.277, and b = 1250/377, about 3.316, so p(0.75) is about -0.357 while f(0.75) is about 0.066: an error of about 0.42.",
      hint: "The two conditions are 1 + a/4 + b/16 = 4/29 and 1 + a + b = 1/26.",
      conceptsExplored: ["math-mapped-basis-approximation"],
    },
    {
      instruction:
        "Keep the same five sample values but attach them to the fake nodes of step 1: find the polynomial P(y) = 1 + A y^2 + B y^4 with P(0) = 1, P equal to 4/29 at y = -0.7071 and 0.7071, and P equal to 1/26 at y = -1 and 1. The mapped interpolant is R(x) = P(S(x)). Check that R matches f at the original nodes and evaluate R(0.75).",
      expectedOutcome:
        "A = -1875/754, about -2.487, and B = 575/377, about 1.525. R(x_i) = P(S(x_i)) = f(x_i) at every equispaced node, so R interpolates the original data. S(0.75) = cos(pi/8), about 0.9239, and R(0.75) is about -0.011: an error of about 0.078 instead of 0.42, with no new sample of f.",
      hint: "The conditions are 1 + A/2 + B/4 = 4/29 and 1 + A + B = 1/26. R is not a polynomial in x; its basis functions are the Lagrange polynomials composed with S.",
      conceptsExplored: ["math-mapped-basis-approximation","math-dual-space-interpolation"],
    },
    {
      instruction:
        "Repeat steps 2 and 3 in a few lines of code with 11 and then 21 equispaced nodes, measuring the maximum error over a fine grid on [-1, 1] for the plain polynomial interpolant and for the mapped one.",
      expectedOutcome:
        "With 11 nodes the plain interpolant has maximum error about 1.92 and the mapped one about 0.036; with 21 nodes the plain error grows to about 59.8 while the mapped error falls to about 0.0017. The plain fit diverges near the endpoints (the Runge phenomenon); the mapped fit converges on the same samples.",
      hint: "Use a barycentric interpolator for stability, built on the nodes S(x) with the values f(x), and evaluate it at S(t).",
      conceptsExplored: ["math-mapped-basis-approximation"],
    },
    {
      instruction:
        "Explain the improvement through the Lebesgue constant: the maximum over [-1, 1] of the sum of the absolute values of the Lagrange basis functions, which bounds how much worse the interpolant can be than the best approximation in its space. Because S maps [-1, 1] onto itself, the mapped basis at the equispaced nodes has the Lebesgue constant of the polynomial basis at the fake nodes. Compute both constants for 11 nodes and for 21 nodes.",
      expectedOutcome:
        "For 11 equispaced nodes the Lebesgue constant is about 29.9; for the 11 Chebyshev-Lobatto fake nodes it is about 2.42. With 21 nodes the values are about 10987 and 2.87. The map trades a rapidly growing constant for a slowly growing one without touching the data.",
      hint: "Sum the absolute values of the Lagrange basis polynomials on a fine grid and take the maximum.",
      conceptsExplored: ["math-mapped-basis-approximation"],
    },
    {
      instruction:
        "Now map the operator instead of the space. Use the kernel phi(r) = 2^(-r^2) with nodes 0 and 1 and interpolate the constant function 1: find c with c phi(0) + c phi(1) = 1 and evaluate P1(x) = c phi(|x|) + c phi(|x - 1|) at x = 2. Then form the rescaled interpolant Pf / P1 for the data f = 1.",
      expectedOutcome:
        "phi(1) = 1/2 gives c = 2/3, and P1(2) = (2/3)(1/16 + 1/2) = 3/8: the plain kernel interpolant of the constant 1 drops to 0.375 away from the nodes. Dividing by P1 gives exactly 1 everywhere, so the rescaled operator reproduces constants.",
      hint: "By symmetry both coefficients are equal, and phi(2) = 2^(-4) = 1/16.",
      conceptsExplored: ["math-mapped-basis-approximation"],
    },
    {
      instruction:
        "Finally map the geometry. Let a scale function psi be 0 for x < 0 and 1 for x >= 0, mimicking data with a jump at 0, and lift each node x to the point (x, psi(x)) in the plane before applying the kernel. Compare the distance between the nodes -0.1 and 0.1 before and after lifting, then read the abstract of arXiv 2609.07743 and name the three mappings you have used.",
      expectedOutcome:
        "The distance grows from 0.2 to sqrt(0.2^2 + 1^2), about 1.02, so the kernel treats the two sides of the jump as far apart and the fit can change abruptly there. In the abstract's terms you mapped the approximation space (mapped bases and fake nodes), the interpolation operator (rescaled radial basis function interpolation) and the geometry (variably scaled kernels). The paper develops a common notation for these mechanisms and supports the principle that mappings adapt approximation spaces to data geometry and regularity without modifying the original observations.",
      hint: "The lifted points are (-0.1, 0) and (0.1, 1). The abstract also interprets rational kernel expansions as nonlinear mappings of the trial space.",
      conceptsExplored: ["math-mapped-basis-approximation"],
    },
  ],
};
