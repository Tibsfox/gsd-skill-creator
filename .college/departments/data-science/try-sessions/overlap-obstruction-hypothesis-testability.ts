/**
 * Overlap Obstruction to Hypothesis Testability try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/overlap-obstruction-hypothesis-testability
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const overlapObstructionHypothesisTestabilitySession: TrySessionDefinition = {
  id: "data-science-overlap-obstruction-hypothesis-testability-first-steps",
  title: "Overlap Obstruction: When No Amount of Data Can Decide",
  description:
    "Work from a normal model in which only a sum is identifiable to a Gaussian mixture near its singular stratum, and see that testability depends on whether the hypotheses induce overlapping sets of distributions.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the model Y ~ N(a + b, 1) with parameters (a, b). Write the distribution induced by (a, b) = (1, 0), by (0, 1) and by (3, -2). Which function of (a, b) does the distribution determine, and which does it leave open?",
      expectedOutcome:
        "All three give N(1, 1), so the data distribution is the same for all three. The distribution determines the sum a + b, which is identifiable, but not a or b separately: a is a non-identifiable parameter function.",
      hint: "Two parameter values that induce the same distribution produce the same data in law, at every sample size.",
      conceptsExplored: ["data-science-overlap-obstruction-hypothesis-testability","adaptive-systems-functional-identifiability"],
    },
    {
      instruction:
        "Try to test H0: a = 0 against H1: a = 1 with b unrestricted. Write the set of distributions each hypothesis induces. Then take any test and let r be its rejection probability on n draws from N(1, 1). What is its type I error at that distribution, viewed as a member of H0, and its type II error at the same distribution, viewed as a member of H1?",
      expectedOutcome:
        "H0 induces {N(b, 1): b real} and H1 induces {N(1 + b, 1): b real}; both are the whole family of unit-variance normals, so they overlap completely. At N(1, 1) the type I error is r and the type II error is 1 - r, which sum to 1 for every n, so the worst-case errors cannot both tend to zero: no uniformly consistent test exists.",
      hint: "N(1, 1) belongs to H0 through (a, b) = (0, 1) and to H1 through (1, 0); the test sees the data, never the label.",
      conceptsExplored: ["data-science-overlap-obstruction-hypothesis-testability","data-hypothesis-testing"],
    },
    {
      instruction:
        "Restate the question on the identifiable observable mu = a + b and test H0: mu = 0 against H1: mu = 1. For two unit-variance normals whose means differ by d, the Bhattacharyya coefficient (the integral of the square root of the product of the densities) is exp(-d^2/8), and the summed error of the likelihood-ratio test on n draws is at most its n-th power. Compute the coefficient for d = 1 and the bound for n = 16, then the actual summed error of the test that rejects when the sample mean exceeds 0.5.",
      expectedOutcome:
        "The coefficient is exp(-1/8) ≈ 0.8825 and the bound for n = 16 is exp(-2) ≈ 0.135. The sample mean has standard deviation 1/4, so each error is P(Z > 2) ≈ 0.0228 and the summed error is about 0.0455, below the bound. Both shrink geometrically in n: this is the classical regime.",
      hint: "The bound follows from min(p, q) ≤ sqrt(pq) pointwise, and the coefficient for independent draws multiplies. In the convention squared Hellinger distance = 1 minus the coefficient, it is about 0.1175 here.",
      conceptsExplored: ["data-science-overlap-obstruction-hypothesis-testability","data-hypothesis-testing","data-normal-distribution"],
    },
    {
      instruction:
        "Move to the Gaussian mixture (1 - p) N(0, 1) + p N(m, 1). Test H0: p = 0.5 against H1: p = 0.2 with m unrestricted. Find one distribution that both hypotheses induce. What does this say about testing the weight p, and what changes if both hypotheses require |m| ≥ 1?",
      expectedOutcome:
        "Setting m = 0 in either hypothesis gives N(0, 1), so the induced sets overlap and no uniformly consistent test of the weight exists. On the stratum m = 0 the weight is non-identifiable, which is where this model is singular. Requiring |m| ≥ 1 removes the shared distribution, because a mixture putting weight 0.5 on N(0, 1) cannot equal one putting weight 0.8 on it when the other component sits away from 0.",
      hint: "At m = 0 both components coincide, so p can change without changing the distribution. Removing the common point is only the first step; whether the restricted sets are separated in Hellinger distance is the next thing to check.",
      conceptsExplored: ["data-science-overlap-obstruction-hypothesis-testability"],
    },
    {
      instruction:
        "Approach the singular stratum on purpose. Compare N(0, 1) with the alternative 0.5 N(0, 1) + 0.5 N(delta, 1), whose mean is delta/2. Using a test on the sample mean and taking the standard deviation as 1, find roughly how large n must be for the standardized shift sqrt(n) * delta / 2 to reach 3, for delta = 0.2 and for delta = 0.02.",
      expectedOutcome:
        "n ≈ 36/delta^2: about 900 observations at delta = 0.2 and about 90,000 at delta = 0.02. A tenfold step toward the stratum costs a hundredfold more data for this test, so whether the alternative can be detected depends on sample size and distance to the stratum together.",
      hint: "For any fixed n there is a delta small enough that the alternative and N(0, 1) are practically indistinguishable: separation collapses locally near the boundary.",
      conceptsExplored: ["data-science-overlap-obstruction-hypothesis-testability","data-hypothesis-testing"],
    },
    {
      instruction:
        "Connect to Plummer (arXiv 2602.24165), which classifies the hypotheses in singular models that are statistically meaningful. Sort the hypotheses of steps 2 to 5 into untestable and classically testable, and say how a ternary test for a partially identified causal query meets the same obstruction.",
      expectedOutcome:
        "Hypotheses on a, and on the weight with m free, are untestable because their induced sets overlap; hypotheses on mu = a + b are classically testable, and the paper states that when such regimes are separated in Hellinger distance, uniformly consistent tests exist and posterior contraction follows. The mixture near m = 0 shows scale-dependent detectability, governed jointly by sample size and distance to the singular stratum. A partially identified query is the same overlap for a causal effect, so a three-outcome test that can leave the question undecided fits it better than a binary one.",
      hint: "The paper places the obstruction not in singularity itself but in stating hypotheses on non-identifiable parameter quantities, and illustrates both kinds of hypothesis in Gaussian mixture models and reduced-rank regression.",
      conceptsExplored: ["data-science-overlap-obstruction-hypothesis-testability","data-science-ternary-tests-partial-identification","data-science-support-restriction-joint-outcome-identification"],
    },
  ],
};
