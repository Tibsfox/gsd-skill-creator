/**
 * Debiased Inference Multiple Measurements try-session (August-2026 arXiv scan).
 *
 * @module departments/data-science/try-sessions/debiased-inference-multiple-measurements
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const debiasedInferenceMultipleMeasurementsSession: TrySessionDefinition = {
  id: "data-science-debiased-inference-multiple-measurements-first-steps",
  title: "Three Imperfect Annotators and No Answer Key",
  description:
    "Work one small table by hand: see a 95%-accurate annotator bias a prevalence estimate, count why three measurements are the minimum, recover the error rates from observable moments alone, and watch the method fail when two annotators share their errors.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with one annotator. Suppose 30% of 10,000 texts truly carry a label (prevalence 0.30) and an AI annotator has sensitivity 0.95 and specificity 0.95. Compute the fraction of texts it marks positive, then the naive 95% confidence interval for prevalence that treats its marks as the truth.",
      expectedOutcome:
        "Marked-positive rate = 0.30 x 0.95 + 0.70 x 0.05 = 0.285 + 0.035 = 0.32, a bias of +0.02. The standard error is sqrt(0.32 x 0.68 / 10000), about 0.0047, so the naive interval is roughly 0.311 to 0.329 and excludes the true 0.30. An accuracy of 95% did not make the interval valid.",
      hint: "False positives come from the large negative group: 5% of 7,000 is 350 texts, more than the 150 true positives the annotator misses.",
      conceptsExplored: ["data-science-debiased-inference-multiple-measurements","data-confidence-intervals"],
    },
    {
      instruction:
        "Count what the data can tell you. With binary labels the unknowns are the prevalence plus a sensitivity and a specificity for each annotator. The observable joint table of k annotators has 2^k cells that sum to one. Compare the number of unknowns with the number of free cells for k = 1, 2 and 3.",
      expectedOutcome:
        "k = 1: 3 unknowns against 1 free cell. k = 2: 5 unknowns against 3 free cells. k = 3: 7 unknowns against 7 free cells. Three is the smallest number of measurements for which the counts match, so one or two annotators cannot pin down their own error rates; for example, a perfect annotator at prevalence 0.32 produces the same observed rate as the annotator of step 1.",
      hint: "Unknowns number 1 + 2k and free cells number 2^k - 1. Matching counts are necessary, not sufficient: each annotator must also be informative about the label.",
      conceptsExplored: ["data-science-debiased-inference-multiple-measurements"],
    },
    {
      instruction:
        "Now use three annotators, each with sensitivity and specificity 0.95, whose errors are independent given the true label. Compute the probability of four response patterns: all three positive, one specific pattern with exactly two positive, one specific pattern with exactly one positive, and none positive. Check that the eight cells sum to one.",
      expectedOutcome:
        "All three positive: 0.30 x 0.95^3 + 0.70 x 0.05^3 = 0.2573. A given two-positive pattern: 0.0152. A given one-positive pattern: 0.0323. None positive: 0.6002. Total 0.2573 + 3 x 0.0152 + 3 x 0.0323 + 0.6002 = 1. The table is a sum of two rank-one tables, one weighted 0.30 and one weighted 0.70, which is a rank-2 CP decomposition.",
      hint: "Given the true label the three marks are independent, so within each label group multiply the three per-annotator probabilities, then mix the two groups with weights 0.30 and 0.70.",
      conceptsExplored: ["data-science-debiased-inference-multiple-measurements","stat-conditional-probability"],
    },
    {
      instruction:
        "Forget the true parameters and work only from that table. Compute an annotator's positive rate m, the pairwise covariance c = P(both positive) - m^2, and the third central moment t = P(all positive) - 3 m P(both positive) + 2 m^3. For conditionally independent marks, c = v d^2 and t = v (1 - 2p) d^3, where p is the prevalence, v = p(1 - p) and d = sensitivity + specificity - 1. Solve t^2 / c^3 = (1 - 4v) / v for v, then find p, d and the error rates.",
      expectedOutcome:
        "m = 0.32, P(both positive) = 0.2573 + 0.0152 = 0.2725, c = 0.2725 - 0.1024 = 0.1701, t = 0.2573 - 0.2616 + 0.065536 = 0.061236. Then t^2 / c^3 = 16/21, about 0.762, giving v = 0.21, so p = 0.30 or 0.70; d^2 = c / v = 0.81, so d = 0.9. With p = 0.30 the false-positive rate is m - d p = 0.32 - 0.27 = 0.05, so specificity is 0.95 and sensitivity is 0.05 + 0.9 = 0.95: every parameter recovered with no gold labels.",
      hint: "The two roots for p are one solution with the label names swapped. Assuming annotators beat chance (d positive), the positive sign of t selects p below one half. With unequal annotators, use c12 c13 / c23 = v d1^2 for each annotator in turn.",
      conceptsExplored: ["data-science-debiased-inference-multiple-measurements"],
    },
    {
      instruction:
        "Compare with majority vote, the usual way to combine annotators. Using the table from step 3, compute the fraction of texts on which at least two of the three annotators say positive, and compare it with the true prevalence 0.30 and with the answer of step 4.",
      expectedOutcome:
        "Majority-positive rate = 0.2573 + 3 x 0.0152 = 0.3029. Voting shrinks the bias from +0.02 to +0.0029 but does not remove it, because the vote is still treated as the truth. Step 4 returned exactly 0.30 because it estimates the error rates and corrects for them.",
      hint: "The majority is right with probability 0.95^3 + 3 x 0.95^2 x 0.05 = 0.99275, so it behaves like one better annotator and repeats step 1 on a smaller scale.",
      conceptsExplored: ["data-science-debiased-inference-multiple-measurements"],
    },
    {
      instruction:
        "Break the assumption. Let annotator 3 be an exact copy of annotator 2 (the same model run twice), so their marks always agree. Compute the covariance between annotators 2 and 3, and ask which model with conditionally independent errors reproduces a pair that never disagrees. What prevalence does that model report?",
      expectedOutcome:
        "Now c23 is the variance of one mark, 0.32 x 0.68 = 0.2176, instead of 0.1701. A pair that never disagrees is fitted exactly by treating both annotators as error-free, with the latent label equal to their shared mark, so the fitted prevalence is their raw positive rate 0.32: the bias of step 1 returns in full while the model reproduces the table perfectly. Shared errors do not show up as lack of fit, which is why the assumption needs diagnostics of its own.",
      hint: "With d2 = d3 = 1 the formula c23 = v d2 d3 gives v = 0.2176 = 0.32 x 0.68, so p = 0.32. In graph terms, the copy adds a path between annotators 2 and 3 that conditioning on the label does not block.",
      conceptsExplored: ["data-science-debiased-inference-multiple-measurements","agent-correlated-failure-reliability-composition","data-science-d-separation"],
    },
    {
      instruction:
        "Connect to the paper. From the abstract of arXiv 2608.18294, list what DMM adds to the hand calculation: what the measurements are conditioned on, what may vary, what is proved about the estimator, and what is offered for the assumption you broke in step 6. Then say what prediction-powered inference would have required that this route does not.",
      expectedOutcome:
        "You note that DMM assumes the measurements are independent conditional on the latent true label and observed unit-level features, such as text features represented by embeddings, lets unknown misclassification rates vary across annotation methods and across units, proves the estimator consistent and asymptotically normal using semiparametric inference theory, reports simulations in which adding accurate, though imperfect, measurements can improve efficiency, and develops diagnostics to assess the conditional independence assumption. Prediction-powered inference would instead need a gold-standard labeled sample to measure its rectifier.",
      hint: "Conditioning on features as well as the label permits a dependence the label-only version forbids: two annotators may both struggle on the same hard texts, provided the observed features account for that shared difficulty.",
      conceptsExplored: ["data-science-debiased-inference-multiple-measurements","data-science-prediction-powered-inference"],
    },
  ],
};
