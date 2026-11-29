/**
 * Quantitative Gamma Convergence try-session (October-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/quantitative-gamma-convergence
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const quantitativeGammaConvergenceSession: TrySessionDefinition = {
  id: "math-quantitative-gamma-convergence-first-steps",
  title: "Gamma-Convergence with a Rate: Do Minimisers Converge, and How Fast?",
  description:
    "Compute Gamma-limits by hand for families where the pointwise limit misleads, measure how fast penalised minimisers converge, and watch the decay of a K-functional record the regularity of the data.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take F_n(x) = sin(n x) on the real line. What is the minimum of every F_n? For x = 1 and n = 10 find the point nearest to 1 where F_10 equals -1, and bound how far such a point can be from an arbitrary x for general n.",
      expectedOutcome:
        "Every F_n has minimum -1. F_10 = -1 where 10 x = 3 pi/2 + 2 pi k; the nearest such point to 1 is about 1.0996 (k = 1), at distance about 0.0996. Such points are 2 pi/n apart, so one lies within pi/n of any x: a sequence x_n tending to x with F_n(x_n) = -1 always exists, and the Gamma-limit is the constant -1 although sin(n x) has no pointwise limit except at multiples of pi.",
      hint: "sin(theta) = -1 at theta = 3 pi/2 + 2 pi k. Divide by n.",
      conceptsExplored: ["math-quantitative-gamma-convergence","math-trig-functions"],
    },
    {
      instruction:
        "Let f_n(x) = -max(0, 1 - |n x - 1|): a dip of depth 1 centred at x = 1/n with half-width 1/n. Compute the pointwise limit at x = 0 and at x = 0.1, the minimum of f_n and where it is attained, and then the Gamma-limit at x = 0 from the two defining conditions.",
      expectedOutcome:
        "f_n(0) = 0 for every n, and f_n(0.1) = 0 once n is at least 20, so the pointwise limit is 0 everywhere, with minimum 0. Yet the minimum of f_n is -1, attained at x = 1/n, which tends to 0. The recovery sequence x_n = 1/n gives the value -1 at x = 0, and no sequence does better because f_n is never below -1, so the Gamma-limit is -1 at 0 and 0 elsewhere. It, and not the pointwise limit, keeps the minimum value -1 and the limit of the minimisers.",
      hint: "Liminf condition: every x_n tending to x has liminf f_n(x_n) at least F(x). Recovery condition: some sequence tending to x attains F(x) in the limit.",
      conceptsExplored: ["math-quantitative-gamma-convergence"],
    },
    {
      instruction:
        "A dynamic penalty family: F_t(x) = (x - 2)^2 + t max(x - 1, 0)^2 for positive t. Find the minimiser x_t and the minimum value for t = 1, 9 and 99, then identify the Gamma-limit as t grows, together with its minimiser.",
      expectedOutcome:
        "For x above 1 the derivative 2(x - 2) + 2t(x - 1) vanishes at x_t = 1 + 1/(1 + t), with minimum value t/(1 + t): the pairs are (1.5, 0.5), (1.1, 0.9) and (1.01, 0.99). The Gamma-limit is (x - 2)^2 for x at most 1 and +infinity for x above 1, with minimiser 1 and minimum 1. Minimisers and minimum values converge to these, as the fundamental theorem predicts for an equi-coercive family.",
      hint: "The family increases with t, and for an increasing family of continuous functions the Gamma-limit is the pointwise supremum.",
      conceptsExplored: ["math-quantitative-gamma-convergence"],
    },
    {
      instruction:
        "Make step 3 quantitative. Write the error |x_t - 1| and the gap between the limit minimum 1 and the minimum of F_t as functions of t. How large must t be for the minimiser to be within 0.001 of its limit?",
      expectedOutcome:
        "Both equal 1/(1 + t): the error is 1/(1 + t) and the value gap is 1 - t/(1 + t) = 1/(1 + t). The minimiser is within 0.001 of its limit once t is at least 999. Gamma-convergence alone says only that the error tends to 0; the rate 1/(1 + t) is extra information read from the structure of the penalty.",
      hint: "Use the closed forms from step 3 and solve 1/(1 + t) = 0.001.",
      conceptsExplored: ["math-quantitative-gamma-convergence"],
    },
    {
      instruction:
        "A two-pixel Rudin-Osher-Fatemi model: for the image f = (4, 0) minimise ((u1 - 4)^2 + (u2 - 0)^2)/2 + t |u1 - u2| over u = (u1, u2). Solve it for t = 1 and t = 0.5, find the minimum value K(t) for t at most 2, and compute K(t)/t for t = 0.5, 0.1 and 0.01.",
      expectedOutcome:
        "For t at most 2 the minimiser is u = (4 - t, t) and K(t) = 4t - t^2; for larger t it is (2, 2) with K = 4. So t = 1 gives u = (3, 1) and K = 3, and t = 0.5 gives u = (3.5, 0.5) and K = 1.75. The ratios K(t)/t are 3.5, 3.9 and 3.99, tending to 4 = |4 - 0|, the total variation of f. K is nondecreasing and concave in t, and its behaviour as t tends to 0 records the regularity of the data, which is the idea behind a K-functional.",
      hint: "When u1 exceeds u2 the optimality conditions are u1 - 4 + t = 0 and u2 - t = 0.",
      conceptsExplored: ["math-quantitative-gamma-convergence","math-resolvent-moreau-algorithm-duality"],
    },
    {
      instruction:
        "See how regularity fixes a rate. On [0, 1] with n equal cells of width h = 1/n, replace a function by its cell averages and measure the L2 error. Do this for the ramp f(x) = x and for the step g(x) equal to 1 when x exceeds 1/3 and 0 otherwise, with n = 10 and n = 100.",
      expectedOutcome:
        "For the ramp the error is h/sqrt(12): about 0.0289 for n = 10 and 0.00289 for n = 100, a tenfold fall, rate h. For the step only the cell containing 1/3 contributes: the average there is 2/3 in both cases and the squared error is h (2/3)(1/3), giving about 0.149 for n = 10 and 0.0471 for n = 100, a fall by sqrt(10), about 3.16, rate h^(1/2). The rate of the discrete approximation is dictated by the regularity of the data.",
      hint: "On a cell where the function is 1 on a fraction q and 0 on the rest, the average is q and the squared error is h q (1 - q).",
      conceptsExplored: ["math-quantitative-gamma-convergence","math-measure-quantization"],
    },
    {
      instruction:
        "Connect to arXiv 2610.06645. Its abstract says the extrapolation of variational K-functionals associates to an arbitrary family of functionals a dynamic penalty method that simultaneously characterizes their Gamma-limits and yields explicit rates of convergence for minimizers. Match the parts of that sentence to steps 3 to 5, and state what the main result in the image-processing setting says about discrete approximations of the Rudin-Osher-Fatemi model.",
      expectedOutcome:
        "The dynamic penalty method corresponds to the family F_t of step 3, the explicit rate for minimisers to step 4, and a K-functional whose decay records regularity to step 5. The main result in that setting is a contribution to the inverse regularity problem for discrete approximations of the Rudin-Osher-Fatemi model: the required regularity of the observed image that guarantees a prescribed optimal rate of convergence is measured in terms of the decay of variational K-functionals, a characterization captured by the spaces of Brezis, Van Schaftingen, and Yung. Step 6 is a toy version of that question.",
      hint: "The inverse regularity problem starts from a prescribed rate and asks which regularity of the data guarantees it.",
      conceptsExplored: ["math-quantitative-gamma-convergence"],
    },
  ],
};
