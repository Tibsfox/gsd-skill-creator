/**
 * Sub-Gaussian Confidence Interval Limits -- data-science concept (October-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2610.15799 (2026).
 *
 * @module departments/data-science/concepts/sub-gaussian-confidence-interval-limits
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 59 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const subGaussianConfidenceIntervalLimits: RosettaConcept = {
  id: "data-science-sub-gaussian-confidence-interval-limits",
  name: "Sub-Gaussian Confidence Interval Limits",
  domain: 'data-science',
  description:
    "Estimating a mean well and certifying how well are different problems. Assume an i.i.d. sample from a distribution with unknown mean and finite but unknown variance sigma squared. Chebyshev's inequality bounds the sample mean's error by sigma divided by the square root of n times delta at confidence 1 - delta, while estimators such as median-of-means reach the sub-Gaussian order, sigma times the square root of log(1/delta) over n. Both bounds contain sigma, which the data may not reveal, so neither is yet a confidence interval. Ilyes Hammouda, Stanislav Minsker and Mohamed Ndaoud show that this gap can be bridged by a parameter the abstract describes as characterizing the effective sample size available for uncertainty quantification: it interpolates between easy cases where sub-Gaussian confidence intervals exist and hard cases where their construction is impossible, and with it they design confidence intervals of optimal length that are fully adaptive to the unknown variance (arXiv 2610.15799, 2026). Distinct from the classical confidence interval, whose width follows sample size and variability; this adds the heavy-tailed, non-asymptotic case and the limit past which no sub-Gaussian interval can be constructed.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy, median-of-means is three calls: np.array_split(x, k) cuts the sample into k blocks, a list comprehension takes each block mean, and np.median returns the estimate; on nine values with one outlier it gives 5 where x.mean() gives 15. A loop over rng.pareto(2.5, 50) + 1 samples then counts how often scipy.stats.t.interval contains the true mean 5/3, about 0.86 of the time instead of 0.95.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ computes median-of-means over a std::vector of doubles: std::accumulate sums each run of n/k consecutive entries into a small buffer of block means, and std::nth_element places the middle one without a full sort. A coverage counter draws heavy-tailed samples by the inverse-CDF transform pow(1 - u, -1 / alpha) on std::mt19937_64 output and reports how often a candidate interval contains the known mean.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the estimator is a function medianOfMeans taking a block count and a list of Float, built from block splitting, List.map over block means and a sort, while an interval is a separate function from a sample to a pair of bounds, so estimating and certifying are different definitions with different hashes. A Random ability handler replays one seeded heavy-tailed stream through both and a fold counts coverage.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-confidence-intervals",
      description: "The classical interval sets its width from sample size and observed variability; under heavy tails the observed variability misleads, and this concept asks when a variance-adaptive interval of sub-Gaussian length can exist at all.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-conformal-prediction",
      description: "Conformal prediction earns finite-sample coverage for a future observation from exchangeability alone; an interval for a mean has no such free guarantee, because a rare large value can shift the mean yet be absent from the sample.",
    },
    {
      type: "dependency",
      targetId: "math-tail-integral-moment-representation",
      description: "Which moments exist is read from how fast the survival function decays; here only the second moment is assumed finite, the weakest setting where an error bound scaled by the standard deviation makes sense.",
    },
    {
      type: "analogy",
      targetId: "data-science-instrumental-variable-predictive-inference-limits",
      description: "Both mark a boundary of inference, not one more estimator: one locates where distribution-free prediction sets stop being available without further assumptions, the other where sub-Gaussian intervals for a heavy-tailed mean cannot be constructed.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-average-accuracy-masks-local-error",
      description: "Sub-Gaussian interval limits separate estimating a mean well from certifying how well; average accuracy masks local error separates average from worst-case accuracy instead, showing that causal trees can have uniform errors shrinking more slowly than any power of sample size.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
