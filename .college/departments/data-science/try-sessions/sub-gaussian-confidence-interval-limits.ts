/**
 * Sub-Gaussian Confidence Interval Limits try-session (October-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/sub-gaussian-confidence-interval-limits
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const subGaussianConfidenceIntervalLimitsSession: TrySessionDefinition = {
  id: "data-science-sub-gaussian-confidence-interval-limits-first-steps",
  title: "A Good Estimate Is Not Yet a Confidence Interval",
  description:
    "Compare Chebyshev and sub-Gaussian error widths, compute a median-of-means by hand, then watch the scale estimate, not the location estimate, break under heavy tails. The session ends with what the cited paper says about where valid sub-Gaussian intervals exist.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Suppose sigma = 1 is known and n = 100. For failure probability delta = 0.05 compute two error widths for a mean estimate: the Chebyshev width sigma / sqrt(n delta) and the Gaussian-tail width sigma sqrt(2 ln(2 / delta) / n). Repeat for delta = 0.001 and take the ratio of the two widths each time.",
      expectedOutcome:
        "At delta = 0.05 the widths are 0.447 and 0.272, a ratio of about 1.65. At delta = 0.001 they are 3.162 and 0.390, a ratio of about 8.11. The Chebyshev width grows like one over the square root of delta and the sub-Gaussian width only like the square root of its logarithm, so the gap widens as the confidence demanded rises.",
      hint: "ln(40) is about 3.689 and ln(2000) is about 7.601.",
      conceptsExplored: ["data-science-sub-gaussian-confidence-interval-limits","data-confidence-intervals"],
    },
    {
      instruction:
        "Take the nine values 4, 6, 5, 3, 7, 5, 4, 6, 95 in that order. Compute the sample mean. Then split them into three consecutive blocks of three, average each block, and take the median of the three block means.",
      expectedOutcome:
        "The sum is 135, so the sample mean is 15. The block means are 5, 5 and 35, and their median is 5. One wild value drags the sample mean to 15 but can spoil only one block, so the median-of-means stays at 5. This is the mechanism behind estimators that reach sub-Gaussian error with only a finite variance assumed.",
      hint: "The last block is 4, 6, 95, which sums to 105.",
      conceptsExplored: ["data-science-sub-gaussian-confidence-interval-limits","data-measures-of-center"],
    },
    {
      instruction:
        "Now try to attach a width to that estimate. Compute the sample standard deviation of the first eight values, then of all nine.",
      expectedOutcome:
        "The first eight values have mean 5 and squared deviations summing to 12, so the sample variance is 12/7 = 1.71 and the standard deviation is 1.31. With the ninth value the mean is 15, the squared deviations sum to 7212, the variance is 7212/8 = 901.5 and the standard deviation is 30.0. The median-of-means stayed at 5, the mean of the eight ordinary values, but the scale estimate that any width needs changed by a factor of about 23.",
      hint: "The ninth deviation is 95 - 15 = 80, and 80 squared is 6400.",
      conceptsExplored: ["data-science-sub-gaussian-confidence-interval-limits","data-measures-of-spread"],
    },
    {
      instruction:
        "Measure the damage by simulation. Draw 40,000 samples of size 50 from a Pareto distribution with shape 2.5 and minimum 1, whose mean is 5/3 and whose variance is finite. For each sample form the usual 95 percent t interval, record whether it contains 5/3, and when it misses, on which side.",
      expectedOutcome:
        "Coverage is about 0.86, not 0.95. Nearly all misses are intervals lying entirely below the true mean: about 0.137 of samples, against about 0.001 lying above. When no large value happens to be drawn, the sample mean is too low and the sample standard deviation too small at once, so the interval is both misplaced and overconfident.",
      hint: "In numpy, rng.pareto(2.5, 50) + 1 draws this distribution; the t critical value for 49 degrees of freedom is about 2.01.",
      conceptsExplored: ["data-science-sub-gaussian-confidence-interval-limits","data-confidence-intervals"],
    },
    {
      instruction:
        "See why a width read off the observed spread cannot always be trusted. Let P be standard normal. Let Q equal a draw from P with probability 0.9999 and the value 1,000,000 with probability 0.0001. Compute the mean of Q, its standard deviation, and the probability that a sample of 100 draws from Q contains no draw of 1,000,000.",
      expectedOutcome:
        "The mean of Q is 0.0001 times 1,000,000 = 100 and its standard deviation is about 10,000. A sample of 100 contains no large draw with probability 0.9999 to the power 100, about 0.990. So 99 percent of the time the data look exactly like standard normal data, with sample standard deviation near 1, while the true mean is 100: in those samples any interval whose width is set by the observed spread must miss. An error bound that scales with the true sigma of about 10,000 remains true for Q; what fails is learning sigma from the sample.",
      hint: "The second moment of Q is about 0.0001 times 10 to the power 12, which is 10 to the power 8.",
      conceptsExplored: ["data-science-sub-gaussian-confidence-interval-limits"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2610.15799. State the gap it names, the object it introduces to close the gap, the two kinds of case that object separates, and what the numerical experiments are said to confirm. Relate each to a step above.",
      expectedOutcome:
        "The gap: estimators possessing strong deviation guarantees are well known, but no data-dependent non-asymptotic upper bounds for their performance exist in general (steps 2 and 3). The object: a parameter that characterizes the effective sample size available for uncertainty quantification; the abstract gives no formula for it. It interpolates between easy cases where sub-Gaussian confidence intervals exist and hard cases where their construction is impossible (step 5 shows why impossibility can arise at all). With it the authors design confidence intervals of optimal length that are fully adaptive to the unknown variance, and numerical experiments confirm that the approach maintains nominal coverage even in asymmetric and heavy-tailed regimes where other existing methods fail. Step 4 is your own example of a standard interval losing coverage in such a regime; the abstract does not name the methods compared.",
      hint: "Keep two questions apart: how close is the estimate, and how do you know.",
      conceptsExplored: ["data-science-sub-gaussian-confidence-interval-limits","data-confidence-intervals"],
    },
  ],
};
