/**
 * Confidence Distribution Likelihood Combination try-session (November-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/confidence-distribution-likelihood-combination
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const confidenceDistributionLikelihoodCombinationSession: TrySessionDefinition = {
  id: "data-science-confidence-distribution-likelihood-combination-first-steps",
  title: "Confidence Distributions: Every Interval at Once, and How Two Studies Add",
  description:
    "Read all confidence intervals off one curve, see why a 95% interval alone is an incomplete report, then convert curves to log-likelihoods and add them to combine a past study with new data.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A past study reports an estimate of 10 with standard error 2 for a mean, with a normal sampling distribution. Write the confidence distribution C(mu) = Phi((mu - 10)/2). Read off its median and the 50%, 90% and 95% confidence intervals from its quantiles.",
      expectedOutcome:
        "The median is 10. The 50% interval runs between the 25% and 75% quantiles, 10 +/- 0.674 x 2, about [8.65, 11.35]; the 90% interval is 10 +/- 1.645 x 2, about [6.71, 13.29]; the 95% interval is 10 +/- 1.96 x 2 = [6.08, 13.92]. One curve holds them all.",
      hint: "A central interval of level 1 - a runs from the a/2 quantile to the 1 - a/2 quantile of C.",
      conceptsExplored: ["data-science-confidence-distribution-likelihood-combination","data-confidence-intervals"],
    },
    {
      instruction:
        "Evaluate C(8) and interpret it as a one-sided test. Then simulate: fix a true mean of 9, draw 10000 estimates from N(9, 2^2), compute C(9) for each draw, and plot the histogram.",
      expectedOutcome:
        "C(8) = Phi(-1), about 0.159, which is the one-sided p-value for the hypothesis that the mean is at most 8. In the simulation C evaluated at the true mean has a flat histogram on (0, 1), so it falls between 0.025 and 0.975 in about 95% of draws: that is the coverage of the 95% interval.",
      hint: "C(9) = Phi((9 - estimate)/2), and (estimate - 9)/2 is standard normal.",
      conceptsExplored: ["data-science-confidence-distribution-likelihood-combination","data-confidence-intervals","data-hypothesis-testing"],
    },
    {
      instruction:
        "Suppose all you were told is the 95% interval [6.08, 13.92]. Rebuild the 99% interval twice: once assuming the normal pivot of step 1, once assuming a Student t pivot with 4 degrees of freedom (97.5% quantile 2.776, 99.5% quantile 4.604).",
      expectedOutcome:
        "Normal: 10 +/- 2.576 x 2, about [4.85, 15.15]. Student t: the scale is 3.92/2.776, about 1.412, so the 99% interval is 10 +/- 4.604 x 1.412, about [3.50, 16.50]. The same 95% interval belongs to two different confidence distributions, so the single interval is an incomplete report and the distribution behind the curve matters.",
      hint: "Both curves pass through the same points at confidence 0.025, 0.5 and 0.975 and differ elsewhere.",
      conceptsExplored: ["data-science-confidence-distribution-likelihood-combination","data-confidence-intervals"],
    },
    {
      instruction:
        "Convert and combine. For the normal pivot of step 1 the log-likelihood is -(mu - 10)^2/8. A new independent study gives estimate 13 with standard error 1, so its log-likelihood is -(mu - 13)^2/2. Add the two, find the maximizing mu and the combined standard error, and write the combined confidence distribution and its 95% interval.",
      expectedOutcome:
        "The sum is maximized at the precision-weighted mean (10/4 + 13/1)/(1/4 + 1) = 15.5/1.25 = 12.4, with standard error 1/sqrt(1.25), about 0.894. The combined confidence distribution is Phi((mu - 12.4)/0.894) and its 95% interval is about [10.65, 14.15]. The numbers match a Bayesian update from a N(10, 2^2) prior, but no prior distribution on mu was assumed: the past study entered as a likelihood component.",
      hint: "Precisions (1 over squared standard error) add: 0.25 + 1 = 1.25.",
      conceptsExplored: ["data-science-confidence-distribution-likelihood-combination","data-science-birnbaum-likelihood-principle"],
    },
    {
      instruction:
        "See why conversion is a real step. For n = 5 exponential waiting times with rate lam and total S = 10, the pivot 2 x lam x S has a chi-squared distribution with 10 degrees of freedom, so C(lam) is that chi-squared distribution function at 20 lam. Differentiate to get the confidence density up to a constant, find its peak, and compare with the likelihood lam^5 exp(-10 lam) and its peak.",
      expectedOutcome:
        "The confidence density is proportional to lam^4 exp(-10 lam), peaking at 4/10 = 0.4; the likelihood lam^5 exp(-10 lam) peaks at 5/10 = 0.5. They differ by a factor of lam, so the confidence density is not the likelihood. Knowing the pivot and its distribution recovers the likelihood: it is the density of S implied by the pivot, read as a function of lam.",
      hint: "A chi-squared density with 10 degrees of freedom is proportional to x^4 exp(-x/2); substitute x = 20 lam.",
      conceptsExplored: ["data-science-confidence-distribution-likelihood-combination","data-science-birnbaum-likelihood-principle"],
    },
    {
      instruction:
        "Combine a second exponential study with n = 10 and S = 25. Add the two log-likelihoods and find the maximum; state the pivot behind the combined confidence distribution. Then see what goes wrong if the two confidence densities are multiplied as though they were likelihoods.",
      expectedOutcome:
        "The combined log-likelihood is 15 log(lam) - 35 lam, maximized at 15/35, about 0.429. The combined pivot is 2 x lam x 35 = 70 lam, chi-squared with 30 degrees of freedom, so the combined confidence distribution is that distribution function at 70 lam. Multiplying confidence densities gives lam^13 exp(-35 lam), peaking at 13/35, about 0.371: one factor of lam is lost per study.",
      hint: "The sum of 15 independent exponential times, multiplied by twice the rate, is chi-squared with 30 degrees of freedom.",
      conceptsExplored: ["data-science-confidence-distribution-likelihood-combination"],
    },
    {
      instruction:
        "Map the session onto the vocabulary of arXiv 2611.35063. Which object played the role of a prior, which the role of a posterior, and what had to be reported with each confidence distribution so that the next study could be added? (The session used the pivot and its distribution for that purpose; the abstract calls what must be reported the probability base.)",
      expectedOutcome:
        "The past study's confidence distribution is the frequentist analogue of a Bayesian prior; converted to a likelihood it becomes what the abstract terms a prior likelihood component, and log-likelihoods are added. The confidence distribution from the integrated analysis, reported along with its probability base, is the frequentist analogue of the posterior. The abstract states that the conversion can be done if the probability bases are reported, that a confidence distribution is a more complete report than a 95% interval, and that the paper also provides a new version of the Neyman-Pearson lemma.",
      hint: "Steps 3 and 5 showed two ways a bare curve or a bare interval falls short of what the next analyst needs.",
      conceptsExplored: ["data-science-confidence-distribution-likelihood-combination","data-confidence-intervals"],
    },
  ],
};
