/**
 * Repeated Judgment Intraclass Correlation try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/repeated-judgment-intraclass-correlation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const repeatedJudgmentIntraclassCorrelationSession: TrySessionDefinition = {
  id: "data-science-repeated-judgment-intraclass-correlation-first-steps",
  title: "Ten Samples, Fewer Than Two Votes: Pricing Repeated Judgments",
  description:
    "Starting from two ratings of one item, derive the intraclass correlation and the effective number of ratings, see why intervals that ignore it are too narrow, and connect the beta-binomial fix and Youden's J to what the paper reports for repeated LLM judgments.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A model rates items as acceptable or not. Half of the items it accepts with probability 0.9 on every sample, the other half with probability 0.1. Draw a random item and rate it twice. Compute P(accept), P(both accept), and the correlation between the two ratings.",
      expectedOutcome:
        "P(accept) = 0.5. P(both accept) = 0.5 x 0.81 + 0.5 x 0.01 = 0.41, against 0.25 if the ratings were independent. Covariance 0.41 - 0.25 = 0.16 and variance of one rating 0.5 x 0.5 = 0.25, so the correlation is 0.16 / 0.25 = 0.64. That is the intraclass correlation: the share of rating variance due to differences between items.",
      hint: "Equivalently, rho = Var(p_i) / (mu(1 - mu)) with p_i the item's acceptance probability: Var(p_i) = (0.81 + 0.01)/2 - 0.25 = 0.16.",
      conceptsExplored: ["data-science-repeated-judgment-intraclass-correlation","data-correlation"],
    },
    {
      instruction:
        "Now rate each item n = 10 times and average. Show that the variance of the item mean is sigma^2 (1 + (n - 1) rho) / n, with sigma^2 = 0.25 and rho = 0.64. How many independent ratings is the average worth, and what is the limit as n grows without bound?",
      expectedOutcome:
        "The variance is (n sigma^2 + n(n - 1) rho sigma^2) / n^2 = 0.25 x 6.76 / 10 = 0.169, against 0.025 for ten independent ratings. The effective number is n / (1 + (n - 1) rho) = 10 / 6.76, about 1.48, and as n grows it approaches 1 / rho = 1.5625: no number of resamples of the same item buys more than about 1.56 independent ratings.",
      hint: "Check 0.169 another way: Var(p_i) + E[p_i(1 - p_i)] / n = 0.16 + 0.09 / 10.",
      conceptsExplored: ["data-science-repeated-judgment-intraclass-correlation","data-measures-of-spread"],
    },
    {
      instruction:
        "The paper reports that on the balanced split intraclass correlations lie between 0.50 and 0.93, so ten ratings carry the information of between 1.07 and 1.81 independent ratings. Invert the design-effect formula, rho = (n / n_eff - 1) / (n - 1), for n = 10 and both endpoints. Then compute n_eff directly for rho = 0.50.",
      expectedOutcome:
        "n_eff = 1.07 gives rho = (9.346 - 1) / 9, about 0.927, and n_eff = 1.81 gives rho = (5.525 - 1) / 9, about 0.503; both round into the reported range 0.50 to 0.93. Directly, rho = 0.50 gives 10 / 5.5, about 1.82, so the reported 1.81 sits at a correlation just above 0.50.",
      hint: "Small rounding differences at the second decimal are expected when both ends of a range are rounded separately.",
      conceptsExplored: ["data-science-repeated-judgment-intraclass-correlation"],
    },
    {
      instruction:
        "Suppose an analyst ignores the correlation and builds a nominal 95% interval for an average rate as plus or minus 1.96 times the independent-ratings standard error. With n = 10 and rho = 0.64, by what factor is that standard error too small, and what is the interval's true coverage under a normal approximation?",
      expectedOutcome:
        "The true standard error is larger by sqrt(1 + 9 x 0.64) = sqrt(6.76) = 2.6. The interval therefore spans only 1.96 / 2.6, about 0.754, true standard errors each side, and covers 2 x Phi(0.754) - 1, about 0.55, not 0.95. The paper finds worse than mis-sized width for a binomial latent class model: its nominal 95% intervals for the false acceptance rate contained the human-label value in none of 42 settings, and it underestimated the total error rate in all 42, so it was biased as well as miscalibrated.",
      hint: "Phi(0.75) is about 0.773 and Phi(0.76) about 0.776.",
      conceptsExplored: ["data-science-repeated-judgment-intraclass-correlation","data-confidence-intervals"],
    },
    {
      instruction:
        "Model the dependence directly. Let each item's acceptance probability be p_i ~ Beta(a, b) and its accept count out of n be Binomial(n, p_i). Using mean mu = a / (a + b) and rho = 1 / (a + b + 1), find a and b for mu = 0.5 and rho = 0.64, and compare the count variance n mu (1 - mu)(1 + (n - 1) rho) with the binomial variance for n = 10.",
      expectedOutcome:
        "a + b + 1 = 1 / 0.64 = 1.5625, so a + b = 0.5625 and a = b = 0.28125. The beta-binomial count variance is 10 x 0.25 x 6.76 = 16.9 against 2.5 for the binomial, a factor of 6.76, the same design effect as before. One extra correlation parameter carries the whole dependence; the paper's beta-binomial latent class model uses a single correlation parameter and establishes identifiability for it and for extensions to covariates, treatment effects and partially labeled data.",
      hint: "The two-point mixture of step 1 is not a Beta, but it has the same mean and intraclass correlation, which is all the variance formula uses.",
      conceptsExplored: ["data-science-repeated-judgment-intraclass-correlation","data-science-debiased-inference-multiple-measurements"],
    },
    {
      instruction:
        "Compare two judges at prevalence 0.3. Judge A accepts truly positive items at rate 0.9 and truly negative items at rate 0.2; judge B at rates 0.6 and 0.5. Compute each judge's Youden's J (the gap between the two acceptance rates) and overall acceptance rate, then the prevalence estimate (rate - acceptance rate on truly negative items) / J, and how much a 0.01 error in the observed rate moves it.",
      expectedOutcome:
        "Judge A: J = 0.7, rate 0.3 x 0.9 + 0.7 x 0.2 = 0.41, estimate (0.41 - 0.2) / 0.7 = 0.30. Judge B: J = 0.1, rate 0.18 + 0.35 = 0.53, estimate (0.53 - 0.5) / 0.1 = 0.30. A 0.01 error shifts A's estimate by about 0.014 and B's by 0.10, since errors are multiplied by 1 / J. The paper finds that recovery of the latent state is governed by this gap, which predicts recovery almost monotonically (Spearman correlation 0.96).",
      hint: "Dividing by J is why a judge barely better than chance makes every downstream estimate fragile.",
      conceptsExplored: ["data-science-repeated-judgment-intraclass-correlation","data-science-prediction-powered-inference"],
    },
    {
      instruction:
        "Write the reporting rule you would follow for an evaluation that samples a model ten times per item, and explain why a labeled subset helps judge B's prevalence estimate but not its verdict on any single item.",
      expectedOutcome:
        "Report the intraclass correlation and the effective number of ratings, and fit a model that allows within-item correlation, such as the beta-binomial latent class model, which on the balanced split raised coverage of nominal 95% intervals for the prevalence and the false acceptance rate to 0.90. Labels pin down the acceptance rates that enter the prevalence formula, but with a small gap the accept fractions of positive and negative items overlap, so individual items stay hard to classify; the paper reports that when the gap is small a labeled subset improves estimates of prevalence but not the classification of individual items.",
      hint: "Population quantities average over many items; a single item's verdict depends on how far apart the two classes' acceptance rates are.",
      conceptsExplored: ["data-science-repeated-judgment-intraclass-correlation","data-science-judge-agreement-measurement-protocol","data-science-generalizability-theory-benchmark-reliability"],
    },
  ],
};
