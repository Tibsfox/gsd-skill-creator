/**
 * Jeffreys Approximate Bayes Factor try-session (July-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/jeffreys-approximate-bayes-factor
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const jeffreysApproximateBayesFactorSession: TrySessionDefinition = {
  id: "data-science-jeffreys-approximate-bayes-factor-first-steps",
  title: "From a p-Value to a Bayes Factor with One Square Root",
  description:
    "Derive the approximate Bayes factor from the BIC, watch a fixed p-value change meaning as the sample grows, read a non-significant result as evidence for the null, and check the approximation against an exact case.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Derive the approximation. For two nested models that differ by one parameter, BIC = -2 ln L + k ln n, and the Bayes factor for the null is approximately exp((BIC1 - BIC0)/2). The extra parameter adds ln n to BIC1 and the better fit subtracts z^2, the squared test statistic. Write BF01 in terms of n and z, then evaluate it for a two-sided p = .05 (z = 1.96) with n = 100.",
      expectedOutcome:
        "BIC1 - BIC0 = ln n - z^2, so BF01 is approximately sqrt(n) * exp(-z^2/2). With z = 1.96, z^2/2 = 1.9208 and exp(-1.9208) = 0.1465, so at n = 100, BF01 = 10 * 0.1465 = 1.465 and BF10 = 0.68. A result that is just significant at the .05 level here leaves the data slightly better predicted by the null than by the alternative.",
      hint: "exp(ln n / 2) = sqrt(n). The BIC approximation corresponds to a unit-information prior, a prior on the effect about as informative as a single observation.",
      conceptsExplored: ["data-science-jeffreys-approximate-bayes-factor","data-hypothesis-testing"],
    },
    {
      instruction:
        "Hold the p-value fixed at .05 and change the sample size. Compute BF10 = exp(z^2/2) / sqrt(n) for n = 8, 100, 1000 and 10000, and find the n at which BF10 = 1.",
      expectedOutcome:
        "exp(1.9208) = 6.826, so BF10 = 2.41 at n = 8, 0.68 at n = 100, 0.22 at n = 1000 and 0.068 at n = 10000. Equivalently BF01 = 4.63 at n = 1000 and 14.65 at n = 10000. BF10 = 1 when sqrt(n) = 6.826, that is at n of about 47. The same p-value moves from weak evidence for an effect to strong evidence for the null as the sample grows.",
      hint: "Each hundredfold increase in n divides BF10 by 10. A fixed z at a larger n means a smaller observed effect, one that the unit-information alternative did not predict well.",
      conceptsExplored: ["data-science-jeffreys-approximate-bayes-factor","data-hypothesis-testing"],
    },
    {
      instruction:
        "Grade the evidence. Use the common scale on which a Bayes factor above 3 is moderate, above 10 strong and above 30 very strong. Compute BF10 at n = 8 and at n = 100 for p = .05 (z = 1.96), p = .01 (z = 2.576) and p = .001 (z = 3.291).",
      expectedOutcome:
        "At n = 8: 2.41, 9.76 and 79.5. At n = 100: 0.68, 2.76 and 22.5. At n = 8 the p-value thresholds .05 and .01 sit a little under the grade boundaries 3 and 10, and .001 is well into very strong. At n = 100 the same p-values are worth much less: p = .01 falls short of moderate, and p = .001 is strong but no longer very strong.",
      hint: "exp(z^2/2) is 6.83, 27.6 and 224.8 for the three p-values; divide by sqrt(8) = 2.83 or by sqrt(100) = 10.",
      conceptsExplored: ["data-science-jeffreys-approximate-bayes-factor"],
    },
    {
      instruction:
        "Read a non-significant result. Compute BF01 = sqrt(n) * exp(-z^2/2) for p = .20 (z = 1.282) at n = 100 and n = 1000, and for p = .50 (z = 0.674) at n = 100 and n = 400.",
      expectedOutcome:
        "For p = .20, exp(-0.8218) = 0.4397, giving BF01 = 4.40 at n = 100 (moderate evidence for the null) and 13.90 at n = 1000 (strong). For p = .50, exp(-0.2271) = 0.7968, giving BF01 = 7.97 at n = 100 and 15.94 at n = 400. A p-value above .10 is not merely an absence of evidence: with enough data it can be positive evidence that the effect is absent.",
      hint: "A threshold test can only fail to reject. The Bayes factor can favour the null because the null made the sharper prediction and it came true.",
      conceptsExplored: ["data-science-jeffreys-approximate-bayes-factor","data-hypothesis-testing"],
    },
    {
      instruction:
        "Effective sample size. Two groups of 50 are compared and the test gives p = .05. The standardized mean difference has standard error sqrt(1/50 + 1/50). Find the n_eff for which 1/sqrt(n_eff) equals that standard error, then compute BF01 with n_eff and, for contrast, with the total N = 100.",
      expectedOutcome:
        "sqrt(1/50 + 1/50) = sqrt(0.04) = 0.2 = 1/sqrt(25), so n_eff = 25, which equals n1*n2/(n1 + n2). Then BF01 = 5 * 0.1465 = 0.73 (BF10 = 1.37) with n_eff, against 1.465 with N = 100. Using the total sample size doubles BF01 and flips the direction of the evidence. The n that matters is the one that measures how precisely the effect was estimated.",
      hint: "Put a standard normal prior on the standardized difference: it carries one unit of information on the scale where the estimate has variance 1/n_eff.",
      conceptsExplored: ["data-science-jeffreys-approximate-bayes-factor"],
    },
    {
      instruction:
        "Check the approximation. In the simplest model, a normal mean with known variance and a unit-information normal prior under the alternative, the exact Bayes factor is BF01 = sqrt(n + 1) * exp(-(z^2/2) * n/(n + 1)). Evaluate it at z = 1.96 for n = 8, 100 and 1000 and compare with sqrt(n) * exp(-z^2/2).",
      expectedOutcome:
        "Exact: 0.544, 1.500 and 4.644. Approximate: 0.414, 1.465 and 4.632. The approximation is 24% low at n = 8, 2.4% low at n = 100 and 0.2% low at n = 1000. In this toy model the gap is largest in small samples and vanishes as n grows: the formula is a large-sample approximation.",
      hint: "At n = 8 the exponent is multiplied by 8/9 and the root is sqrt(9) = 3; both corrections vanish as n grows.",
      conceptsExplored: ["data-science-jeffreys-approximate-bayes-factor"],
    },
    {
      instruction:
        "Connect to the cited paper (arXiv 2607.12132). State in two or three sentences what the paper reports about this approximation and which of your results from steps 2 to 4 each statement corresponds to.",
      expectedOutcome:
        "You state something like: the paper revisits the Jeffreys approximate Bayes factor, which under a unit-information prior requires only the p-value and the effective sample size, clarifies its core assumptions and boundary conditions, and shows across 704 published t-tests and 39 comparisons of proportions that it approximates objective Bayes factors remarkably well. It reports that conventional verbal labels for p-values correspond to similarly graded Bayes factors only around n_eff of about 8 (step 3), that for larger samples the same p-value implies weaker evidence (step 2), that in moderately sized to large samples p > .10 can amount to moderate or even strong evidence for the null (step 4), and that the measure remains valid even under optional stopping.",
      hint: "The inputs are routinely reported statistics, so the conversion can be applied to published results without access to the raw data.",
      conceptsExplored: ["data-science-jeffreys-approximate-bayes-factor","data-science-sequential-testing-by-betting"],
    },
  ],
};
