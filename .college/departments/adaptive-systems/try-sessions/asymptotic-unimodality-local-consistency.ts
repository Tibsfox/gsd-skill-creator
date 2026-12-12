/**
 * Asymptotic Unimodality Local Consistency try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/asymptotic-unimodality-local-consistency
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const asymptoticUnimodalityLocalConsistencySession: TrySessionDefinition = {
  id: "adaptive-systems-asymptotic-unimodality-local-consistency-first-steps",
  title: "Asymptotic Unimodality: When Local Search Is Enough",
  description:
    "Tune the gain of a scalar Kalman predictor by prediction error, compute its large-data criterion exactly, and see why a single local minimizer in the limit makes local solutions consistent, as Simpson and Diehl prove for the Kalman gain (arXiv 2601.04198, 2026).",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the scalar system x[k+1] = 0.8 x[k] + w[k], y[k] = x[k] + v[k] with Var w = 0.36 and Var v = 1, and the predictor xhat[k+1] = 0.8 xhat[k] + K (y[k] - xhat[k]) with prediction error e[k] = y[k] - xhat[k]. Write e as a filter applied to y and find the gains K for which that filter is stable.",
      expectedOutcome:
        "e = (1 - 0.8 q^-1)/(1 - (0.8 - K) q^-1) y, where q^-1 is the one-step delay. The predictor's pole is 0.8 - K, so the filter is stable for -0.2 < K < 1.8; this open interval is the admissible set over which the criterion is minimized.",
      hint: "From the predictor, xhat = K q^-1 y/(1 - (0.8 - K) q^-1); substitute into e = y - xhat and combine over the common denominator.",
      conceptsExplored: ["adaptive-systems-asymptotic-unimodality-local-consistency"],
    },
    {
      instruction:
        "Find the steady-state Kalman gain. Solve the prediction Riccati equation P = 0.64 P + 0.36 - 0.64 P^2/(P + 1) for P > 0, then compute K = 0.8 P/(P + 1) and the innovation variance P + 1.",
      expectedOutcome:
        "Multiplying through by (P + 1) leaves P^2 = 0.36, so P = 0.6, K = 0.48/1.6 = 0.3 and the innovation variance is 1.6. This K is the true gain that a consistent estimator must recover.",
      hint: "After multiplying by (P + 1), the P^2 terms on the right cancel to 0.64 P^2 - 0.64 P^2 and the linear terms in P cancel across the two sides.",
      conceptsExplored: ["adaptive-systems-asymptotic-unimodality-local-consistency"],
    },
    {
      instruction:
        "Compute the large-data criterion V(K) = E[e^2]. Show that z = (1 - 0.8 q^-1) y has variance 2.0 and lag-one covariance -0.8, write it as z[k] = eps[k] - 0.5 eps[k-1] with white eps of variance 1.6, and use the ARMA(1,1) variance formula with b = 0.8 - K. Evaluate V at K = 0, 0.3, 0.5 and 0.8.",
      expectedOutcome:
        "V(K) = 1.6 (1.25 - b)/(1 - b^2). V(0) = 2.0, V(0.3) = 1.6, V(0.5) ≈ 1.670 and V(0.8) = 2.0. The minimum, 1.6, equals the innovation variance and sits at the Riccati gain K = 0.3, with K = 0 and K = 0.8 tied at 2.0 on either side.",
      hint: "z[k] = w[k-1] + v[k] - 0.8 v[k-1]; check 1.6 x 1.25 = 2.0 and 1.6 x 0.5 = 0.8. An ARMA(1,1) process e[k] = b e[k-1] + eps[k] - c eps[k-1] has variance Var(eps) (1 + c^2 - 2bc)/(1 - b^2).",
      conceptsExplored: ["adaptive-systems-asymptotic-unimodality-local-consistency"],
    },
    {
      instruction:
        "Differentiate V with respect to b and find every stationary point. Which ones lie in the admissible interval -0.2 < K < 1.8?",
      expectedOutcome:
        "dV/db is proportional to (b - 0.5)(1 - 0.5 b), with zeros at b = 0.5 (K = 0.3) and b = 2 (K = -1.2). Only K = 0.3 is admissible, so the limit criterion has a unique local, and therefore global, minimizer, and the gain is identifiable from the output. In this scalar toy V is even convex on the interval; the consistency argument needs only the weaker property of a single local minimizer.",
      hint: "By the quotient rule, the numerator of d/db of (1.25 - b)/(1 - b^2) simplifies to -(b^2 - 2.5 b + 1) = -(b - 0.5)(b - 2).",
      conceptsExplored: ["adaptive-systems-asymptotic-unimodality-local-consistency","adaptive-systems-functional-identifiability"],
    },
    {
      instruction:
        "Now use finite data. Simulate N = 100, 1000 and 10000 samples, evaluate the empirical criterion (1/N) sum e[k]^2 on a grid of K from 0 to 1 in steps of 0.005, count its interior local minima and record the minimizing K. Repeat over several random seeds.",
      expectedOutcome:
        "Typically a single local minimum appears on the grid, and its location scatters around 0.3 with a spread that shrinks as N grows, roughly like 1/sqrt(N), about threefold per tenfold more data. The finite-data minimizers inherit the unique minimizer of the limit, which is what consistency of local solutions means.",
      hint: "Start xhat at 0 and discard nothing; the transient matters less and less as N grows.",
      conceptsExplored: ["adaptive-systems-asymptotic-unimodality-local-consistency"],
    },
    {
      instruction:
        "See why the limit must be approached in slope as well as in value. Let f_N(x) = (x - 1)^2 + sin(N^2 x)/N. Find the largest gap between f_N and (x - 1)^2, then count the local minima of f_10 on a fine grid.",
      expectedOutcome:
        "The gap is exactly 1/N, so f_N converges uniformly to a function with one minimizer, yet f_10 has 159 local minima, all with |x - 1| < 5, because its slope 2(x - 1) + N cos(N^2 x) oscillates with amplitude N. Convergence of values alone does not carry unimodality over to finite data; the slopes must converge too.",
      hint: "A stationary point needs |2(x - 1)| at most N, which confines all minima of f_10 to |x - 1| < 5; one period of cos(100 x) has length about 0.063.",
      conceptsExplored: ["adaptive-systems-asymptotic-unimodality-local-consistency","math-quantitative-gamma-convergence"],
    },
    {
      instruction:
        "Connect the toy to the paper. State what Simpson and Diehl prove for the case where only the Kalman gain is estimated, and what it implies when an identification run with a Kalman predictor gets stuck in a poor local minimum.",
      expectedOutcome:
        "They prove that local solutions are statistically consistent estimates of the true Kalman gain, because as the dataset grows the objective converges to a limit with a unique local (and therefore global) minimizer, and they illustrate it with three examples of increasing complexity. Their takeaway is that difficulties caused by local minimizers are, at least, not attributable to tuning the Kalman gain, so the cause lies elsewhere; joint estimation of further linear parameters and noise covariances is discussed as an extension.",
      hint: "Keep the scope exact: the consistency proof covers the gain alone; the extensions are discussed, not proved.",
      conceptsExplored: ["adaptive-systems-asymptotic-unimodality-local-consistency"],
    },
  ],
};
