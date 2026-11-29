/**
 * Nonlinear Filter Stability Duality try-session (October-2026 arXiv).
 *
 * @module departments/adaptive-systems/try-sessions/nonlinear-filter-stability-duality
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const nonlinearFilterStabilityDualitySession: TrySessionDefinition = {
  id: "adaptive-systems-nonlinear-filter-stability-duality-first-steps",
  title: "Filter Stability: When a Filter Forgets Its Prior",
  description:
    "Run a two-state hidden Markov model filter from a right and a wrong prior, find which model properties make the two merge, and see why a variance is the natural Lyapunov function. The worked numbers are textbook illustrations; the last step states what the cited paper proves.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take a two-state hidden Markov model with Markov matrix A = [[0.9, 0.1], [0.1, 0.9]] and a binary observation with P(z=1 | state 1) = 0.8 and P(z=1 | state 2) = 0.2. From the prior (0.5, 0.5), run one filter step for the observation z = 1: predict with A, multiply by the likelihoods, normalize.",
      expectedOutcome:
        "The prediction is (0.5, 0.5), because the uniform prior is stationary for A. Multiplying by the likelihoods (0.8, 0.2) gives (0.4, 0.1), which normalizes to the posterior (0.8, 0.2). This predict-then-correct recursion is the nonlinear filter whose stability is in question.",
      hint: "Predict is the row vector times A; correct is an entrywise product with the likelihoods of the observed symbol, divided by the sum.",
      conceptsExplored: ["adaptive-systems-nonlinear-filter-stability-duality","stat-conditional-probability"],
    },
    {
      instruction:
        "Repeat the step from the wrong prior (0.1, 0.9) with the same observation z = 1. Compare the two filters' probability of state 1 before and after the step.",
      expectedOutcome:
        "The prediction is (0.18, 0.82) and the corrected vector (0.144, 0.164) normalizes to about (0.468, 0.532). The gap in the probability of state 1 was 0.4 before the step and is about 0.332 after it. Both filters saw the same data and have begun to merge; filter stability is the claim that this gap goes to zero.",
      hint: "0.1 * 0.9 + 0.9 * 0.1 = 0.18 is the predicted probability of state 1; the normalizing sum is 0.308.",
      conceptsExplored: ["adaptive-systems-nonlinear-filter-stability-duality"],
    },
    {
      instruction:
        "Break the model. Set A to the identity, so the state never moves, and make the observation uninformative: P(z=1 | state) = 0.5 for both states. Run the priors (0.5, 0.5) and (0.1, 0.9) through any observation sequence.",
      expectedOutcome:
        "Each filter returns its own prior unchanged at every step, so the gap stays at 0.4 forever. The model is not ergodic, since the identity mixes nothing, and it is not detectable: the two priors generate the same observation law, fair coin flips, yet never approach each other. No amount of data repairs the wrong prior.",
      hint: "Equal likelihoods cancel in the normalization, and the identity leaves the prediction equal to the previous posterior.",
      conceptsExplored: ["adaptive-systems-nonlinear-filter-stability-duality"],
    },
    {
      instruction:
        "Restore one property at a time. (a) Keep the uninformative observation but return to A = [[0.9, 0.1], [0.1, 0.9]] and track the gap for three steps. (b) Keep A as the identity but restore the likelihoods 0.8 and 0.2, and run both priors on the observations z = 1, 1, 1.",
      expectedOutcome:
        "(a) With no information in the data each filter is its prior pushed through A, and the gap shrinks by the second eigenvalue 0.8 per step: 0.4, 0.32, 0.256, 0.2048. Ergodicity alone forgets the prior. (b) Each z = 1 multiplies the odds of state 1 by 4, so the filters read 0.8, 0.941, 0.985 from the uniform prior and 0.308, 0.64, 0.877 from the wrong one, and the gap runs 0.4, 0.492, 0.301, 0.108. Here different priors give different observation statistics, the standard sense of observability, and informative data alone brings the filters together. But the raw gap rose before it fell, so it is not a Lyapunov function.",
      hint: "In (b) work in odds: the uniform prior starts at odds 1, the wrong prior at odds 1/9, and probability = odds / (1 + odds).",
      conceptsExplored: ["adaptive-systems-nonlinear-filter-stability-duality","adaptive-systems-recurrent-lyapunov-functions"],
    },
    {
      instruction:
        "Trade the raw gap for a variance. For nu = (0.1, 0.9) and the uniform distribution pi = (0.5, 0.5), compute the chi-squared divergence, the sum over states of (nu - pi)^2 / pi, and check that it equals the variance under pi of the likelihood ratio nu / pi.",
      expectedOutcome:
        "The divergence is 0.16 / 0.5 + 0.16 / 0.5 = 0.64. The likelihood ratio is (0.2, 1.8), with mean 1 under pi and mean square 0.5 * 0.04 + 0.5 * 3.24 = 1.64, so its variance is 0.64. A chi-squared divergence is a variance, which is how a variance can measure the distance between two filters.",
      hint: "A likelihood ratio always has mean 1 under the reference distribution, so its variance is its mean square minus 1.",
      conceptsExplored: ["adaptive-systems-nonlinear-filter-stability-duality"],
    },
    {
      instruction:
        "In model (a) of step 4, push nu through A once and recompute the divergence from pi. Call the decrease the dissipation and find the constant c with variance = c * dissipation. Then find the dissipation in the broken model of step 3.",
      expectedOutcome:
        "nu A = (0.18, 0.82), with divergence 0.1024 / 0.5 + 0.1024 / 0.5 = 0.4096, which is 0.64 times the previous value. The dissipation is 0.64 - 0.4096 = 0.2304, or 0.36 of the variance, so c = 1 / 0.36, about 2.78: an inequality of Poincare type, and it fixes the geometric rate 0.64 per step. In the broken model nu never moves, the dissipation is 0 and the variance stays at 0.64. Zero dissipation forces the variance to vanish only when the model has the right property.",
      hint: "If each step removes a fixed fraction of the variance, the variance decays geometrically; the fraction is 1 / c.",
      conceptsExplored: ["adaptive-systems-nonlinear-filter-stability-duality","adaptive-systems-recurrent-lyapunov-functions"],
    },
    {
      instruction:
        "Connect to the cited paper. State the classical linear-Gaussian duality in one sentence, then say what the paper's dual optimal control problem supplies for a hidden Markov model and which model properties its invariance principle requires.",
      expectedOutcome:
        "Classically the Kalman filter and the linear-quadratic regulator solve transposed Riccati equations, and observability of the model pairs with controllability of the dual system. For a discrete-time hidden Markov model with finite state and observation spaces, the paper's dual system is a backward stochastic difference equation; the value function of the dual optimal control problem, a variance, is the Lyapunov function, and the optimal running cost accumulated over the horizon is the dissipation. Under any one of ergodicity of the Markov matrix, observability or detectability, zero dissipation over a finite horizon forces the Lyapunov function to vanish. Detectability is necessary, and a Poincare constant gives convergence rates. The toy quantities in steps 5 and 6 only illustrate the shape of that argument.",
      hint: "Match each piece of steps 3 to 6 to its role: model property, Lyapunov function, dissipation, zero-dissipation set, rate constant.",
      conceptsExplored: ["adaptive-systems-nonlinear-filter-stability-duality","adaptive-systems-recurrent-lyapunov-functions","adaptive-systems-stochastic-controllability-kalman-rank-test"],
    },
  ],
};
