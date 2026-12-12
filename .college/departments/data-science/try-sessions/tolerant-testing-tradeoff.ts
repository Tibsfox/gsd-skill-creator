/**
 * Tolerant Testing Tradeoff try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/tolerant-testing-tradeoff
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const tolerantTestingTradeoffSession: TrySessionDefinition = {
  id: "data-science-tolerant-testing-tradeoff-first-steps",
  title: "Tolerant Testing: Paying Power for Tolerance to Misspecification",
  description:
    "Start from a simple z-test that rejects a trivial deviation once data are plentiful, widen the null into a neighbourhood, and measure how much power each widening costs, first for one mean and then for a 100-coordinate Gaussian sequence.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take n observations from N(mu, 1) and test the simple null mu = 0 at alpha = 0.05 with the rule: reject when |sample mean| > 1.96/sqrt(n). Compute the rejection probability when the true mean is mu = 0.05, a deviation you judge scientifically irrelevant, first for n = 100 and then for n = 10,000.",
      expectedOutcome:
        "For n = 100 the standard error is 0.1 and the cutoff 0.196, so the rejection probability is P(Z > 1.46) + P(Z < -2.46), about 0.079. For n = 10,000 the standard error is 0.01 and the cutoff 0.0196, so it is about 0.9988. A simple null eventually rejects any fixed deviation, however small, so with enough data it reports misspecification nobody cares about.",
      hint: "Standardize each cutoff at the true mean: (0.196 - 0.05)/0.1 = 1.46 and (-0.196 - 0.05)/0.1 = -2.46.",
      conceptsExplored: ["data-science-tolerant-testing-tradeoff","data-hypothesis-testing"],
    },
    {
      instruction:
        "Make the null tolerant: H0 says |mu| <= 0.1. With n = 100, find the cutoff c for the rule 'reject when |sample mean| > c' such that the rejection probability is at most 0.05 at every mu in [-0.1, 0.1]. Which null point is least favourable, and how does this test treat mu = 0.05?",
      expectedOutcome:
        "The rejection probability rises with |mu|, so the boundary points mu = 0.1 and mu = -0.1 are least favourable. Solving 1 - Phi((c - 0.1)/0.1) + Phi((-c - 0.1)/0.1) = 0.05 gives c of about 0.2646, almost 0.1 + 1.645 x 0.1 because the far tail adds almost nothing. At mu = 0.05 this test rejects with probability about 0.017, and with n = 10,000 (cutoff about 0.1164) essentially never.",
      hint: "Choosing the radius is a scientific decision made before the data, much as severity asks after the data which discrepancies a test has actually probed.",
      conceptsExplored: ["data-science-tolerant-testing-tradeoff","data-science-severity-probative-test-capacity"],
    },
    {
      instruction:
        "Price the tolerance. With n = 100, compute the power at mu = 0.3 of the simple test (cutoff 0.196), of the tolerant test with radius 0.1 (cutoff 0.2646) and of the tolerant test with radius 0.2 (cutoff about 0.3645).",
      expectedOutcome:
        "Power is about 0.851, 0.638 and 0.260. Each widening of the neighbourhood raises the cutoff and lowers power against the same alternative: tolerance to misspecification is bought with power, and the size of that trade is what a tolerant-testing analysis quantifies.",
      hint: "Power at mu = 0.3 is about 1 - Phi((c - 0.3)/0.1); the lower tail is negligible here.",
      conceptsExplored: ["data-science-tolerant-testing-tradeoff","data-hypothesis-testing"],
    },
    {
      instruction:
        "Move to the Gaussian sequence model with 100 coordinates: X_i ~ N(theta_i, 1), and T = sum of X_i^2, which is noncentral chi-square with 100 degrees of freedom and noncentrality equal to the squared norm of theta. With scipy.stats.ncx2, find the 0.95 quantile of T at noncentrality 0 (the simple null) and at 20 and 40 (tolerant nulls with squared radius 20 and 40).",
      expectedOutcome:
        "The cutoffs are about 124.3, 148.8 and 172.5. Because T is stochastically increasing in the noncentrality, the least favourable null point again sits on the boundary of the neighbourhood, so each cutoff is the quantile at the boundary radius.",
      hint: "The normal approximation, with mean 100 + lambda and variance 200 + 4 lambda, gives 123.3, 147.5 and 171.2; use the exact quantiles for the next step.",
      conceptsExplored: ["data-science-tolerant-testing-tradeoff"],
    },
    {
      instruction:
        "Compute the power of each of the three cutoffs against an alternative with squared norm 60. Then compute the rejection probability of the squared-radius-20 test at squared norm 10, a point inside its neighbourhood.",
      expectedOutcome:
        "Exact power is about 0.963, 0.694 and 0.266 (the normal approximation gives 0.960, 0.724 and 0.297). At squared norm 10 the tolerant test rejects with probability about 0.011, below 0.05 as its level requires: inside the neighbourhood no level-0.05 test can have power above 0.05, so power is available only against alternatives outside it.",
      hint: "Use ncx2.sf(cutoff, 100, lam) with the exact cutoffs from the previous step.",
      conceptsExplored: ["data-science-tolerant-testing-tradeoff","data-science-overlap-obstruction-hypothesis-testability"],
    },
    {
      instruction:
        "Read the cited result (arXiv 2510.20717, 2025) and place your table in it.",
      expectedOutcome:
        "Kania, Manole, Wasserman and Balakrishnan characterize the information-theoretic trade-off between neighbourhood size and power: the optimal trade-off in the Gaussian sequence model under deviations measured in smooth and non-smooth norms, and they study nonparametric analogues in smooth regression and density models. They establish that the classical chi-squared statistic is sub-optimal for tolerant testing, and they study simple alternative tests. Your table was built for this exercise, not taken from the paper: it shows the trade-off of one sum-of-squares statistic, which need not be the optimal trade-off.",
      hint: "Treat the table as a baseline: a tolerant test with a better trade-off would reach the same power with a wider neighbourhood or against a closer alternative.",
      conceptsExplored: ["data-science-tolerant-testing-tradeoff","data-hypothesis-testing","data-science-robust-bayes-contamination-inference"],
    },
  ],
};
