/**
 * Single Predictor Conformal Coverage try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/single-predictor-conformal-coverage
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const singlePredictorConformalCoverageSession: TrySessionDefinition = {
  id: "data-science-single-predictor-conformal-coverage-first-steps",
  title: "One Predictor's Coverage: How Far It Strays at Small n",
  description:
    "Start from the split conformal threshold on 19 calibration scores, derive the distribution of the coverage of the one predictor you fitted, and see why a guarantee on that distribution is the informative one when calibration sets are small.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Fix alpha = 0.1 and n = 19 calibration scores. Compute the rank k = ceil((n + 1)(1 - alpha)) of the score used as the threshold, and the marginal coverage k/(n + 1) that split conformal delivers for continuous scores with no ties.",
      expectedOutcome:
        "k = ceil(20 x 0.9) = 18, so the threshold is the 18th smallest of the 19 scores, and marginal coverage is 18/20 = 0.9 exactly: averaged over calibration sets and test points, the set covers 90% of the time.",
      hint: "The extra 1 in n + 1 counts the test point, which joins the n calibration scores as one more exchangeable score.",
      conceptsExplored: ["data-science-single-predictor-conformal-coverage","data-science-conformal-prediction"],
    },
    {
      instruction:
        "Now freeze one calibration set. Let F be the continuous CDF of the score. The fitted predictor covers a fresh test point exactly when its score is at most the threshold, so its coverage is F(threshold). Use the fact that F applied to each i.i.d. calibration score is Uniform(0, 1) to name the distribution of this coverage.",
      expectedOutcome:
        "Coverage equals the 18th smallest of 19 independent Uniform(0, 1) values, which has a Beta(18, 2) distribution. Its mean 18/20 = 0.9 recovers the marginal guarantee, but for one calibration set the coverage is a random number, not 0.9.",
      hint: "The k-th smallest of n independent uniforms is Beta(k, n + 1 - k); here k = 18 and n + 1 - k = 2.",
      conceptsExplored: ["data-science-single-predictor-conformal-coverage"],
    },
    {
      instruction:
        "Measure the spread. Using the Beta(18, 2) variance ab/((a + b)^2 (a + b + 1)) and the closed-form CDF x^18 (19 - 18x), compute the standard deviation of coverage and the probabilities that one fitted predictor covers less than 0.9 and less than 0.8.",
      expectedOutcome:
        "The variance is 36/(400 x 21), about 0.00429, so the standard deviation is about 0.065. P(coverage < 0.9) = 0.9^18 x 2.8, about 0.420, and P(coverage < 0.8) = 0.8^18 x 4.6, about 0.083: roughly 42% of calibration draws give a predictor below nominal, and about 1 in 12 gives one below 80%.",
      hint: "For Beta(a, 2) the CDF is (a + 1)x^a - a x^(a + 1); factor out x^a.",
      conceptsExplored: ["data-science-single-predictor-conformal-coverage"],
    },
    {
      instruction:
        "Check by simulation. In Python, draw 10,000 calibration sets of 19 absolute values of standard normal residuals, take each set's 18th smallest value q, compute each predictor's true coverage P(|Z| <= q) = 2 Phi(q) - 1, and plot the histogram with the Beta(18, 2) density on top.",
      expectedOutcome:
        "The histogram matches Beta(18, 2): its average is close to 0.9, its standard deviation close to 0.065, and the fraction of predictors with coverage below 0.9 close to 0.42. The marginal guarantee holds on average while individual predictors scatter widely.",
      hint: "Because coverage is F(q), the Beta law holds for any continuous score distribution; swapping normal residuals for another continuous score changes nothing.",
      conceptsExplored: ["data-science-single-predictor-conformal-coverage","data-science-conformal-prediction"],
    },
    {
      instruction:
        "Grow the calibration set to n = 999. Find k, the mean and standard deviation of the Beta(k, n + 1 - k) coverage, and the probability of coverage below 0.88. Then explain why the chance of coverage below 0.9 does not fall toward zero.",
      expectedOutcome:
        "k = ceil(1000 x 0.9) = 900, coverage is Beta(900, 100) with mean 0.9 and standard deviation about 0.0095, and P(coverage < 0.88) is about 0.021. P(coverage < 0.9) is about 0.49, no smaller than the 0.42 at n = 19, because the mean sits exactly at 0.9; what changes with n is the spread, which narrows from about 0.065 to about 0.0095, so large shortfalls become rare.",
      hint: "The spread behaves like sqrt(alpha(1 - alpha)/n): sqrt(0.09/1000) is about 0.0095.",
      conceptsExplored: ["data-science-single-predictor-conformal-coverage"],
    },
    {
      instruction:
        "Ask for a guarantee on the single predictor: coverage at least 0.9 with probability at least 0.9 over the calibration draw. Even the most conservative choice, the largest score (k = n, coverage Beta(n, 1) with CDF x^n), may not reach it. Compute P(coverage < 0.9) for n = 19 and find the smallest n that meets the target.",
      expectedOutcome:
        "With k = 19 the shortfall probability is 0.9^19, about 0.135, above the 0.1 allowed, so 19 calibration points cannot certify this guarantee at any rank. Solving 0.9^n <= 0.1 gives n >= 21.85, so n = 22 is the smallest size, with 0.9^22 about 0.098.",
      hint: "Take logarithms: n >= ln(0.1)/ln(0.9). This is the standard order-statistic calculation, not a result taken from the cited paper.",
      conceptsExplored: ["data-science-single-predictor-conformal-coverage","data-confidence-intervals"],
    },
    {
      instruction:
        "Connect to the cited paper (arXiv 2512.04566, 2025). Explain why small calibration sets arise in surrogate modelling and what the authors' guarantee changes.",
      expectedOutcome:
        "Surrogate modelling often quantifies error at different regions, so calibration sets are small and, as the abstract says, the dispersion of the coverage distribution around its average often yields coverages below the expected value. The authors propose a new guarantee that offers probabilistic information for the coverage of a single conformal predictor; it converges to the standard conformal solution for large calibration sets, still offers relevant information at small sizes, is validated in a suite of examples, and is implemented as open-access software usable alongside common conformal prediction libraries.",
      hint: "Steps 2 to 6 give the textbook reason the marginal statement is weak at small n; the paper states its own guarantee, so do not equate it with the Beta calculation without reading it.",
      conceptsExplored: ["data-science-single-predictor-conformal-coverage","data-science-conformal-prediction","data-science-calibration-guarantees-not-belief-states"],
    },
  ],
};
