/**
 * Smoothing Coverage-Optimality Trade-Off try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/mathematics/try-sessions/smoothing-coverage-optimality-trade-off
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const smoothingCoverageOptimalityTradeOffSession: TrySessionDefinition = {
  id: "math-smoothing-coverage-optimality-trade-off-first-steps",
  title: "Smoothing a Double Well: Coverage Against Optimality",
  description:
    "Smooth a one-dimensional double-well objective by hand, watch the convex region grow while the minimiser drifts, and anneal the smoothing to reach the global minimum that plain descent misses.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with f(x) = x^2 and Z a standard normal variable. Compute the smoothed objective f_sigma(x) = E[(x + sigma Z)^2] by expanding the square and using E[Z] = 0, E[Z^2] = 1. Evaluate its minimiser and minimum value for sigma = 0.5.",
      expectedOutcome:
        "f_sigma(x) = x^2 + sigma^2. For sigma = 0.5 the minimiser is still x = 0 and the minimum value is 0.25: on a convex quadratic, smoothing raises the curve by sigma^2 and moves nothing.",
      hint: "(x + sigma Z)^2 = x^2 + 2 x sigma Z + sigma^2 Z^2; take expectations term by term.",
      conceptsExplored: ["math-smoothing-coverage-optimality-trade-off"],
    },
    {
      instruction:
        "Check the derivative-free gradient formula grad f_sigma(x) = E[f(x + sigma Z) Z]/sigma on f(x) = x^2, using E[Z] = 0, E[Z^2] = 1, E[Z^3] = 0. Then estimate it in code at x = 1, sigma = 0.5 with 100000 samples.",
      expectedOutcome:
        "E[(x + sigma Z)^2 Z] = 2 x sigma, so the formula gives 2x, the derivative of x^2 + sigma^2. The sample estimate at x = 1 is close to 2, obtained from function values alone.",
      hint: "Only the cross term 2 x sigma Z survives multiplication by Z, giving 2 x sigma E[Z^2].",
      conceptsExplored: ["math-smoothing-coverage-optimality-trade-off","adaptive-systems-extremum-seeking-control"],
    },
    {
      instruction:
        "Take the tilted double well f(x) = x^4 - 2x^2 + 0.5x. Solve f'(x) = 4x^3 - 4x + 0.5 = 0 numerically, evaluate f at the two minima, and find where f''(x) = 12x^2 - 4 is positive. Run gradient descent with step 0.05 from x = 1.",
      expectedOutcome:
        "The global minimum is near x = -1.057 with f about -1.515; a local minimum sits near x = 0.930 with f about -0.517; a local maximum is near x = 0.127. f is convex only where |x| > 0.577. Descent from x = 1 stops at 0.930, the wrong well.",
      hint: "f'(1) = 0.5 is positive, so descent moves left from 1 and is caught by the first critical point it meets.",
      conceptsExplored: ["math-smoothing-coverage-optimality-trade-off","math-kurdyka-lojasiewicz-convergence-analysis"],
    },
    {
      instruction:
        "Smooth the double well. Use E[(x + sigma Z)^4] = x^4 + 6 sigma^2 x^2 + 3 sigma^4 and the result of step 1 to write f_sigma in closed form, then find the region where its second derivative is positive for sigma^2 = 1/12 and for sigma^2 = 1/3.",
      expectedOutcome:
        "f_sigma(x) = x^4 + (6 sigma^2 - 2) x^2 + 0.5x + 3 sigma^4 - 2 sigma^2, with second derivative 12x^2 + 12 sigma^2 - 4, positive where x^2 > 1/3 - sigma^2. For sigma^2 = 1/12 that is |x| > 0.5; for sigma^2 = 1/3 the second derivative is 12x^2, never negative, so f_sigma is convex on the whole line.",
      hint: "The linear term 0.5x is unchanged by smoothing because E[Z] = 0.",
      conceptsExplored: ["math-smoothing-coverage-optimality-trade-off"],
    },
    {
      instruction:
        "Now measure the price. For sigma^2 = 1/3 solve f_sigma'(x) = 4x^3 + 0.5 = 0 and evaluate the original f at that point. For sigma^2 = 1/12 solve 4x^3 - 3x + 0.5 = 0 (put x = cos(theta) and use cos(3 theta) = 4cos^3(theta) - 3cos(theta)).",
      expectedOutcome:
        "For sigma^2 = 1/3 the only minimiser is x = -0.5, where f = -0.6875, about 0.83 above the true minimum -1.515: an optimality gap. For sigma^2 = 1/12 the critical points are cos(160 deg) = -0.940, cos(80 deg) = 0.174 and cos(40 deg) = 0.766; the minimiser -0.940 is closer to -1.057, but the local well at 0.766 has returned.",
      hint: "4x^3 = -0.5 gives x^3 = -1/8. For the second equation cos(3 theta) = -0.5, so 3 theta is 120, 240 or 480 degrees.",
      conceptsExplored: ["math-smoothing-coverage-optimality-trade-off"],
    },
    {
      instruction:
        "Anneal. From x = 1 run gradient descent on f_sigma with sigma^2 = 1/3 until it stops, continue from there with sigma^2 = 1/12, then finish with sigma = 0. Before each stage, check the sign of the stage's derivative at your current point.",
      expectedOutcome:
        "Stage one stops at -0.5. There the sigma^2 = 1/12 derivative is 4(-0.125) + 1.5 + 0.5 = 1.5 > 0, so stage two moves left to -0.940. There f' is about 0.94 > 0, so the final stage moves left to -1.057, the global minimum that plain descent from x = 1 missed.",
      hint: "Each stage's start lies to the left of that stage's local maximum (0.174, then 0.127), so it is in the basin of the left minimiser.",
      conceptsExplored: ["math-smoothing-coverage-optimality-trade-off"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2605.16520 and match its vocabulary to your calculation: which of your numbers show coverage, which show the optimality gap, and what did the three-stage schedule of step 6 stand in for?",
      expectedOutcome:
        "You can say that the growing convex region (|x| > 0.577, then 0.5, then everywhere) is coverage, the drift of the minimiser from -1.057 to -0.5 is the optimality gap, and that the paper states this trade-off for sampling-based optimisation recast as gradient descent on a smoothed objective, with an annealed algorithm (DIDA) it proves convergent to the global optimum.",
      hint: "The abstract's guarantee for sampling-based optimisation algorithms is convergence to a neighborhood of the global minimizer; the annealed algorithm DIDA is the one it calls provably convergent to the global optimum.",
      conceptsExplored: ["math-smoothing-coverage-optimality-trade-off","math-smoothed-analysis-continuous-optimization"],
    },
  ],
};
