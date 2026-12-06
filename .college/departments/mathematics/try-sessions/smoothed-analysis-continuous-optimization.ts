/**
 * Smoothed Analysis of Continuous Optimization try-session (November-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/smoothed-analysis-continuous-optimization
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const smoothedAnalysisContinuousOptimizationSession: TrySessionDefinition = {
  id: "math-smoothed-analysis-continuous-optimization-first-steps",
  title: "Smoothed Analysis: Why a Small Perturbation Speeds Up Gradient Descent",
  description:
    "Run gradient descent by hand on a non-degenerate and a degenerate function, perturb the degenerate one, and average the cost over the perturbation to see a smoothed bound sit between the worst case and the typical case.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Run gradient descent, x_new = x - h f'(x), with step h = 1/2 on the non-degenerate function f(x) = x^2/2, starting from x = 1. Write the first three iterates and the iterate after 10 steps.",
      expectedOutcome:
        "Each step halves x: 1/2, 1/4, 1/8, and after 10 steps x = 1/1024, about 0.00098. The error shrinks by a fixed factor per step, a linear rate.",
      hint: "f'(x) = x, so x_new = (1 - h) x.",
      conceptsExplored: ["math-smoothed-analysis-continuous-optimization","math-exponential-decay"],
    },
    {
      instruction:
        "Repeat on the degenerate function f(x) = x^4/4, whose second derivative vanishes at the minimiser 0: x_new = x - x^3/2 from x = 1. Compute three iterates by hand, then use a short loop to count the steps until x is at most 0.001.",
      expectedOutcome:
        "The iterates are 0.5, 0.4375 and about 0.3956. Progress stalls: 1/x^2 grows by roughly 1 per step, so x is near 1/sqrt(k) after k steps, and the loop needs very nearly one million steps (999,988 in double precision), against 10 steps in the previous case.",
      hint: "As x shrinks, 1/x_new^2 - 1/x^2 tends to 2h = 1, so the number of steps is close to 1/x^2.",
      conceptsExplored: ["math-smoothed-analysis-continuous-optimization"],
    },
    {
      instruction:
        "Perturb the degenerate function by a linear term (an illustration chosen for this session): f_g(x) = x^4/4 - g x. Find its minimiser and the second derivative there for g = 1/8, g = 0.001 and g = 0.",
      expectedOutcome:
        "The minimiser is the cube root of g and the curvature there is 3 g^(2/3): x = 0.5 with curvature 0.75 for g = 1/8, x = 0.1 with curvature 0.03 for g = 0.001, and curvature 0 only for g = 0. Every nonzero g gives a non-degenerate minimum.",
      hint: "Set the derivative x^3 - g to zero; the second derivative is 3 x^2.",
      conceptsExplored: ["math-smoothed-analysis-continuous-optimization"],
    },
    {
      instruction:
        "Run the same gradient descent (h = 1/2, start x = 1) on f_g and count the steps until x is within 0.001 of the minimiser, for g = 1/8 and for g = 0.001. Compare with the per-step error factor 1 - h f_g''(x*) near the minimiser.",
      expectedOutcome:
        "For g = 1/8 the first iterate is 0.5625 and the run takes 10 steps; near the minimiser the error multiplies by 1 - 0.375 = 0.625 per step. For g = 0.001 it takes 277 steps, with local factor 1 - 0.015 = 0.985. Both are linear rates, and both are far below the roughly one million steps of the unperturbed function.",
      hint: "The update is x_new = x - (x^3 - g)/2, and the minimisers are 0.5 and 0.1. The local factor describes only the final phase of the run.",
      conceptsExplored: ["math-smoothed-analysis-continuous-optimization","math-exponential-decay"],
    },
    {
      instruction:
        "Now average over the noise. Let g be uniform on the interval from -sigma to sigma and take 1/f_g''(x*) = 1/(3 |g|^(2/3)) as a local measure of cost. Compute its expectation for sigma = 1/8 and for sigma = 0.001.",
      expectedOutcome:
        "The expectation is sigma^(-2/3): 4 for sigma = 1/8 and 100 for sigma = 0.001. It is finite although the cost is infinite at g = 0, because the bad instance has probability zero and the blow-up near it is integrable; it grows without bound as sigma tends to 0. The value depends on the noise law chosen.",
      hint: "By symmetry the expectation is (1/sigma) times the integral from 0 to sigma of g^(-2/3)/3, and an antiderivative of g^(-2/3) is 3 g^(1/3).",
      conceptsExplored: ["math-smoothed-analysis-continuous-optimization"],
    },
    {
      instruction:
        "Write the definition: the smoothed complexity of an algorithm at noise level sigma is the maximum over base instances of the expected cost on the perturbed instance. Say what it becomes as sigma tends to 0 and as sigma grows large, and say what step 5 computed and what it left out.",
      expectedOutcome:
        "As sigma tends to 0 the expectation collapses onto the base instance and the measure is worst-case complexity; for large sigma the noise drowns the base instance and the measure is an average-case complexity. Step 5 computed only the inner expectation for one base function, x^4/4, and only a local cost; the definition also takes the maximum over all base functions.",
      hint: "Order matters: expectation over the noise first, then the worst base instance.",
      conceptsExplored: ["math-smoothed-analysis-continuous-optimization"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2611.14282. Match its main contribution to what you saw in steps 2 to 5, and list the methods and settings it covers.",
      expectedOutcome:
        "The paper develops a smoothed-analysis framework on random perturbations of arbitrary functions: methods suited to non-degenerate functions are applied to perturbations of degenerate functions, recovering the faster best-known rates for the non-degenerate class. It derives smoothed complexity guarantees for (Accelerated) Gradient Descent, Conjugate Gradient and Newton-type methods, in settings including nonconvex ones, and shows these bounds can substantially improve upon the worst-case guarantees. The linear perturbation used here is this session's illustration, not a description of the paper's construction.",
      hint: "Step 2 is the degenerate worst case, step 3 the perturbation that removes the degeneracy, steps 4 and 5 the faster rate and its average.",
      conceptsExplored: ["math-smoothed-analysis-continuous-optimization"],
    },
  ],
};
