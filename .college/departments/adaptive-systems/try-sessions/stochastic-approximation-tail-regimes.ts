/**
 * Stochastic Approximation Tail Regimes try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/stochastic-approximation-tail-regimes
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const stochasticApproximationTailRegimesSession: TrySessionDefinition = {
  id: "adaptive-systems-stochastic-approximation-tail-regimes-first-steps",
  title: "Tail Regimes: When a Noisy Average Strays Far",
  description:
    "Start from the running mean as the simplest stochastic approximation, then compare a random operator that never expands with one that sometimes does and count how often each produces a large error. The toy recursions are this session's illustrations, not the paper's examples.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Run x_{k+1} = x_k + (1/k)(w_k - x_k) from x_1 = 0 with observations w_1 = 4, w_2 = 0, w_3 = 2. Compute x_2, x_3 and x_4 and say what the iteration is computing.",
      expectedOutcome:
        "x_2 = 4, x_3 = 2, x_4 = 2: each iterate is the running mean of the observations so far (4, then (4+0)/2, then (4+0+2)/3). Step sizes of order 1/k turn the update into an average, the smallest instance of stochastic approximation.",
      hint: "With k = 1 the step size is 1, so x_2 = w_1.",
      conceptsExplored: ["adaptive-systems-stochastic-approximation-tail-regimes"],
    },
    {
      instruction:
        "Take the random operator T(x) = A*x + 1 with a random multiplier A. Classify three cases as almost surely contractive, almost surely non-expansive, or expansive with positive probability, and compute the mean multiplier in each: (i) A = 0.5 always; (ii) A = 0 or 1 with probability 1/2 each; (iii) A = 0 with probability 0.75 or 1.6 with probability 0.25.",
      expectedOutcome:
        "(i) is almost surely contractive with mean 0.5. (ii) is almost surely non-expansive (A never exceeds 1) with mean 0.5. (iii) is expansive with positive probability (A = 1.6 a quarter of the time) with mean 0.75*0 + 0.25*1.6 = 0.4. All three average operators contract, and case (iii) has the smallest mean multiplier of the three.",
      hint: "T changes the distance between two points by the factor |A|.",
      conceptsExplored: ["adaptive-systems-stochastic-approximation-tail-regimes"],
    },
    {
      instruction:
        "Iterate x_{k+1} = A_k*x_k + 1 (step size 1) from x = 1 in case (i) and find the bound on x. Then in case (ii) find the probability that x is at least n + 1, using the fact that A = 0 resets x to 1 and A = 1 adds 1.",
      expectedOutcome:
        "In case (i) x approaches 1/(1 - 0.5) = 2 and never exceeds it, so the error is bounded. In case (ii) x equals 1 plus the number of consecutive ones since the last reset, so the probability that x is at least n + 1 is 0.5^n: the level grows linearly in n while the probability shrinks geometrically, an exponentially decaying tail.",
      hint: "For case (ii), reaching n + 1 needs the last n multipliers all equal to 1.",
      conceptsExplored: ["adaptive-systems-stochastic-approximation-tail-regimes"],
    },
    {
      instruction:
        "Repeat for case (iii). After a reset x = 1 and x stays at least 1. A run of n consecutive multipliers 1.6 gives x at least 1.6^n. Compute the level and the probability for n = 5, then find the exponent kappa with 0.25^n = (1.6^n)^(-kappa).",
      expectedOutcome:
        "For n = 5 the level is 1.6^5, about 10.49, and the run has probability 0.25^5 = 1/1024, about 0.00098. Now level and probability both change geometrically, so the probability of exceeding t = 1.6^n is at least t^(-kappa) with kappa = ln 4 / ln 1.6, about 2.95: a power-law lower bound on the tail, although the additive term is the constant 1 and the mean multiplier is only 0.4.",
      hint: "Take logarithms: n*ln 0.25 = -kappa*n*ln 1.6.",
      conceptsExplored: ["adaptive-systems-stochastic-approximation-tail-regimes","math-tail-integral-moment-representation"],
    },
    {
      instruction:
        "Bring in the step size. With step a the update is x_{k+1} = (1 - a)*x_k + a*(A_k*x_k + 1), so the multiplier on x is 1 - a + a*A. For A = 1.6 compute it at a = 1 and a = 0.1, and count how many consecutive expansions are needed to multiply x by at least 10 in each case, with the probability of such a run.",
      expectedOutcome:
        "At a = 1 the multiplier is 1.6 and 5 expansions suffice (1.6^5 is about 10.49), probability 0.25^5, about 0.00098. At a = 0.1 the multiplier is 1.06 and 40 are needed (1.06^39 is about 9.70, 1.06^40 about 10.29), probability 0.25^40, about 8.3e-25. The same random operator gives very different chances of a large excursion under different step sizes, so step size and operator class together shape the tail.",
      hint: "1 - 0.1 + 0.1*1.6 = 1.06; solve 1.06^n >= 10 with logarithms.",
      conceptsExplored: ["adaptive-systems-stochastic-approximation-tail-regimes","adaptive-systems-optimization-algorithms-as-feedback-systems"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2605.20999). State its noise model, the tail classes it finds under bounded Martingale-difference noise and what they depend on, and its result for unbounded noise.",
      expectedOutcome:
        "The noise has a finite-state Markovian component plus a Martingale-difference component. With bounded Martingale-difference noise the error tail can be sub-Gaussian, sub-Weibull, or something lighter than any Pareto but heavier than any Weibull, depending on the step size sequence and on whether the random operator is almost surely contractive, almost surely non-expansive, or expansive with positive probability; worst-case examples show that qualitatively sharper bounds are impossible. With unbounded noise, a contractive average operator and step sizes of order 1/k, an almost surely non-expansive operator gives an error tail at most three times heavier than the noise tail, whereas an operator that is expansive with positive probability may give substantially heavier tails. Your cases (i) to (iii) are the three operator classes.",
      hint: "The abstract treats bounded and unbounded Martingale-difference noise separately.",
      conceptsExplored: ["adaptive-systems-stochastic-approximation-tail-regimes"],
    },
  ],
};
