/**
 * Local False Discovery Rate try-session (September-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/local-false-discovery-rate
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const localFalseDiscoveryRateSession: TrySessionDefinition = {
  id: "data-science-local-false-discovery-rate-first-steps",
  title: "Local False Discovery Rate: The Posterior Null Probability of One Test",
  description:
    "Compute a local false discovery rate by counting and then from two normal densities, contrast it with a p-value and a tail-area rate, apply a running-average rejection rule, and watch a covariate change the answer at a fixed test statistic.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start by counting. Of 1,000 hypotheses, 900 are true nulls and 100 are real effects. A narrow band of the test statistic catches 2% of the nulls and 30% of the real effects. How many of each do you expect in the band, and what fraction of the tests in the band are nulls?",
      expectedOutcome:
        "Expected nulls 900 * 0.02 = 18; expected real effects 100 * 0.30 = 30; 48 tests in the band. The null fraction is 18 / 48 = 0.375. This is the local false discovery rate of the band: pi0 f0 / f = (0.9 * 0.02) / (0.9 * 0.02 + 0.1 * 0.30) = 0.018 / 0.048.",
      hint: "It is Bayes' theorem with the null proportion 0.9 as the prior and the two band probabilities as the likelihoods.",
      conceptsExplored: ["data-science-local-false-discovery-rate","stat-conditional-probability"],
    },
    {
      instruction:
        "Shrink the band to a point. Let the null density f0 be normal with mean 0 and the non-null density f1 be normal with mean 3, both with variance 1, and keep pi0 = 0.9. Show that f1(z) / f0(z) = exp(3z - 4.5), so that fdr(z) = 1 / (1 + exp(3z - 4.5) / 9). Evaluate it at z = 2, 3 and 4.",
      expectedOutcome:
        "The density ratio is exp(-(z - 3)^2 / 2 + z^2 / 2) = exp(3z - 4.5): about 4.48, 90.0 and 1,808 at z = 2, 3 and 4. So fdr(2) is about 0.668, fdr(3) about 0.091 and fdr(4) about 0.005. A test at z = 2 is still more likely null than not; by z = 3 the null probability is under one in ten.",
      hint: "Divide the numerator and denominator of pi0 f0 / (pi0 f0 + (1 - pi0) f1) by pi0 f0; the prior odds against the null are 0.1 / 0.9 = 1 / 9.",
      conceptsExplored: ["data-science-local-false-discovery-rate","data-normal-distribution"],
    },
    {
      instruction:
        "Compare three numbers for a test at z = 2: the one-sided p-value under the null, P(Z at least 2) = 0.0228; the local fdr from step 2; and the tail-area rate for rejecting every test with z at least 2, which is 0.9 * 0.0228 / (0.9 * 0.0228 + 0.1 * 0.8413), where 0.8413 is the chance that a non-null statistic is at least 2.",
      expectedOutcome:
        "The p-value is 0.0228, significant at 0.05. The tail-area rate is 0.0205 / (0.0205 + 0.0841), about 0.196: roughly one in five of all tests at or beyond 2 is null. The local fdr at exactly z = 2 is 0.668. The test sitting on the boundary is far weaker evidence than the average test in the tail it belongs to.",
      hint: "A p-value conditions on the null and never asks how often the null is true. The tail-area rate averages over everything more extreme; the local rate uses the density at the observed value only.",
      conceptsExplored: ["data-science-local-false-discovery-rate","stat-multiple-testing","data-science-jeffreys-approximate-bayes-factor"],
    },
    {
      instruction:
        "Turn local rates into a rejection rule. Six tests have local fdr values 0.01, 0.03, 0.08, 0.20, 0.45 and 0.70. Compute the running mean of the sorted values and reject the longest prefix whose running mean is at most alpha = 0.10. Compare with the simpler rule that rejects every test whose own fdr is at most 0.10.",
      expectedOutcome:
        "Running means: 0.01, 0.02, 0.04, 0.08, 0.154, 0.245. The running-mean rule rejects the first four (mean 0.08), with 0.32 expected false discoveries among them; the fixed cut-off rejects three (mean 0.04). Both keep the posterior expected share of nulls among the rejections at or below 0.10; the first admits the 0.20 test because the stronger ones leave room.",
      hint: "The sum of local fdr values over a rejected set is the posterior expected number of true nulls in it, so the mean is the expected false discovery share. Both rules are standard textbook examples of simple rejection rules.",
      conceptsExplored: ["data-science-local-false-discovery-rate","stat-multiple-testing"],
    },
    {
      instruction:
        "Add a covariate. Suppose 20% of tests fall in a hot stratum with null proportion 0.6 and 80% in a cold stratum with null proportion 0.975, with the same f0 and f1 as before. Check that the overall null proportion is still 0.9. Then compute Pr(H = 0 | z, x) at z = 3 and at z = 2.5 in each stratum, using 1 / (1 + odds * exp(3z - 4.5)) with odds = (1 - pi0(x)) / pi0(x).",
      expectedOutcome:
        "Overall: 0.2 * 0.6 + 0.8 * 0.975 = 0.12 + 0.78 = 0.9. At z = 3: hot about 0.0164, cold about 0.3023, against a pooled 0.0909. At z = 2.5: hot about 0.0695, cold about 0.6601, against a pooled 0.3094. The same statistic is strong evidence in one stratum and weak in the other; the pooled value is a blend that describes neither.",
      hint: "The prior odds against the null are 0.4 / 0.6 in the hot stratum and 0.025 / 0.975 in the cold one; exp(3) is about 20.09 and exp(4.5) about 90.02. These hand-set strata stand in for a null proportion that varies with a covariate.",
      conceptsExplored: ["data-science-local-false-discovery-rate","stat-conditional-probability"],
    },
    {
      instruction:
        "Apply the running-mean rule at alpha = 0.10 to four tests, (z = 3, hot), (z = 3, cold), (z = 2.5, hot) and (z = 2.5, cold), once with the pooled values 0.0909, 0.0909, 0.3094, 0.3094 and once with the covariate-localized values 0.0164, 0.3023, 0.0695, 0.6601. Which tests does each version reject? Then score the pooled version's rejections with the covariate-localized values.",
      expectedOutcome:
        "Pooled: sorted running means 0.091, 0.091, 0.164, 0.200, so it rejects the two z = 3 tests. Localized: sorted values 0.0164, 0.0695, 0.3023, 0.6601 give running means 0.016, 0.043, 0.129, 0.262, so it rejects the two hot tests, with mean 0.043. Conditional on the covariates, the pooled pair has mean (0.0164 + 0.3023) / 2, about 0.159, although its pooled mean of 0.091 remains valid averaged over stratum.",
      hint: "This toy comparison is not the paper's result. The paper estimates Pr(H_i = 0 | z_i, x_i) from data with a nonparametric Gaussian mixture fitted by weight-localized predictive recursion (PRx), and reports increased power, tighter Bayesian FDR control, and more interpretable rejections in simulations and a real-data example.",
      conceptsExplored: ["data-science-local-false-discovery-rate","data-science-empirical-bayes-f-g-modeling"],
    },
  ],
};
