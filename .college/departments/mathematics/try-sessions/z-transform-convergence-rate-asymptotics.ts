/**
 * Z-Transform Convergence Rate Asymptotics try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/mathematics/try-sessions/z-transform-convergence-rate-asymptotics
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const zTransformConvergenceRateAsymptoticsSession: TrySessionDefinition = {
  id: "math-z-transform-convergence-rate-asymptotics-first-steps",
  title: "Reading Convergence Rates from a Generating Function",
  description:
    "Transform a few iterate sequences by hand, read their rates from poles, and see how a continuum of eigenvalues turns geometric decay into a power law before connecting to what the paper analyses.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Use the convention A(z) = sum over k >= 0 of a_k z^k. For a_k = (1/2)^k find A(z) in closed form, its pole and its radius of convergence.",
      expectedOutcome:
        "A(z) = 1/(1 - z/2). The pole is at z = 2 and the radius of convergence is 2; the decay rate 1/2 is the reciprocal of the pole.",
      hint: "Geometric series: the sum of r^k is 1/(1 - r) with r = z/2.",
      conceptsExplored: ["math-z-transform-convergence-rate-asymptotics","math-complex-numbers"],
    },
    {
      instruction:
        "Gradient descent on f(x) = h x^2 / 2 with step gamma is x_(k+1) = (1 - gamma h) x_k. Take x_0 = 1. Write X(z), and give the pole and the rate for gamma h = 1/2 and for gamma h = 1/4.",
      expectedOutcome:
        "X(z) = 1/(1 - (1 - gamma h) z). For gamma h = 1/2 the pole is 2 and the rate 1/2; for gamma h = 1/4 the pole is 4/3 and the rate 3/4. A smaller curvature moves the pole toward z = 1 and slows convergence.",
      hint: "The recurrence is geometric with ratio 1 - gamma h; reuse step 1.",
      conceptsExplored: ["math-z-transform-convergence-rate-asymptotics","math-exponential-decay"],
    },
    {
      instruction:
        "Running sums. Multiply A(z) = 1/(1 - z/2) by 1/(1 - z), split into partial fractions, and read off the coefficient of z^k. Check it at k = 2.",
      expectedOutcome:
        "A(z)/(1 - z) = 2/(1 - z) - 1/(1 - z/2), so the k-th partial sum is 2 - (1/2)^k. At k = 2 this is 1.75 = 1 + 0.5 + 0.25. Summing (and hence averaging) adds a pole at z = 1.",
      hint: "Solve 1 = P (1 - z/2) + Q (1 - z) by setting z = 1 and z = 2.",
      conceptsExplored: ["math-z-transform-convergence-rate-asymptotics"],
    },
    {
      instruction:
        "Momentum. The heavy-ball recurrence x_(k+1) = (1 + beta - gamma h) x_k - beta x_(k-1) with beta = 1/4 and gamma h = 1/4 is x_(k+1) = x_k - x_(k-1)/4. Take x_0 = 1, x_1 = 1. Find X(z), its poles, a formula for x_k, and check x_2 and x_3.",
      expectedOutcome:
        "X(z) = 1/(1 - z + z^2/4) = 1/(1 - z/2)^2, a double pole at z = 2, so x_k = (k + 1)(1/2)^k: x_2 = 0.75 and x_3 = 0.5. Plain gradient descent with the same gamma h had rate 3/4; momentum moved the pole from 4/3 to 2, and the double pole contributes the factor k + 1.",
      hint: "For x_(k+1) = a x_k + b x_(k-1): X(z) (1 - a z - b z^2) = x_0 + (x_1 - a x_0) z.",
      conceptsExplored: ["math-z-transform-convergence-rate-asymptotics","adaptive-systems-optimization-algorithms-as-feedback-systems"],
    },
    {
      instruction:
        "Many eigenvalues. With step 1 and curvatures h spread uniformly over the interval from 0 to 1, the averaged error after k steps is the integral of (1 - h)^k over h from 0 to 1. Compute it, give its value at k = 9, and compare with a single curvature h = 1/2. Then sum its generating function.",
      expectedOutcome:
        "The integral is 1/(k + 1): 0.1 at k = 9, against (1/2)^9 = 1/512, about 0.002, for the single curvature. The generating function is the sum of z^k/(k + 1) = -ln(1 - z)/z, whose singularity sits at z = 1: there is no geometric rate, only a power law.",
      hint: "Substitute u = 1 - h. For the series, integrate the geometric series 1/(1 - z) term by term and divide by z.",
      conceptsExplored: ["math-z-transform-convergence-rate-asymptotics","math-bernstein-functions-hausdorff-sequences"],
    },
    {
      instruction:
        "Change the weight near zero curvature: use density 2h on the interval from 0 to 1, so less mass sits near h = 0. Compute the integral of 2h (1 - h)^k and compare its decay with step 5.",
      expectedOutcome:
        "The integral is 2/((k + 1)(k + 2)), which decays like 2/k^2 instead of 1/k; at k = 9 it is 2/110, about 0.018. How the spectrum is distributed near zero sets the power-law exponent.",
      hint: "With u = 1 - h the integrand is 2(1 - u) u^k, giving 2/(k + 1) - 2/(k + 2).",
      conceptsExplored: ["math-z-transform-convergence-rate-asymptotics"],
    },
    {
      instruction:
        "Connect to arXiv 2507.03404. In the paper's words, what characterizes the convergence behaviour of gradient descent in an infinite-dimensional Hilbert space, and which three further settings does the z-transform analysis reach? Relate each to a step above.",
      expectedOutcome:
        "The abstract says the spectral dimension characterizes the convergence behavior; steps 5 and 6 are our own illustration of a spectrum reaching down to zero, where the singularity sits at z = 1 and an expansion there gives the asymptotics. The analysis is then extended to Nesterov acceleration (a second-order recurrence, like step 4), averaging techniques (the 1/(1 - z) rule of step 3) and stochastic gradient descent.",
      hint: "The abstract states that the z-transform method focuses on asymptotic behaviors and allows the use of Taylor expansions; it gives no rate formulas, so take none from this exercise as the paper's.",
      conceptsExplored: ["math-z-transform-convergence-rate-asymptotics","math-kurdyka-lojasiewicz-convergence-analysis"],
    },
  ],
};
