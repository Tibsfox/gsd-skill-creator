/**
 * Confidence Distribution Likelihood Combination -- data-science concept (November-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2611.35063 (2026).
 *
 * @module departments/data-science/concepts/confidence-distribution-likelihood-combination
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 73 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const confidenceDistributionLikelihoodCombination: RosettaConcept = {
  id: "data-science-confidence-distribution-likelihood-combination",
  name: "Confidence Distribution Likelihood Combination",
  domain: 'data-science',
  description:
    "A confidence distribution is a distribution function for a parameter, computed from the data, whose quantiles are the endpoints of confidence intervals at every level at once; evaluated at the true parameter value it is uniformly distributed, which gives each interval its stated coverage. No prior is assumed: the guarantee is frequentist coverage, and the whole curve reports more than a single 95% interval. Independent data are combined by adding log-likelihoods, so a past study reported as a confidence distribution must first be turned back into a likelihood. Schweder and Hjort (arXiv 2611.35063, 2026) propose using the likelihood directly as a vehicle for coherent learning: confidence distributions based on prior data are frequentist analogues to Bayesian priors, they can be converted to likelihoods if their probability bases are reported, and the confidence distributions from the integrated analysis, along with their probability bases, are the frequentist analogue to Bayesian posterior distributions; a new version of the Neyman-Pearson lemma is also provided. Distinct from the Birnbaum likelihood principle, which says the likelihood function carries the evidence, this adds the confidence distribution as the report and the conversion that lets past and new data combine.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With scipy.stats, the confidence distribution for a normal mean is a function C = lambda mu: norm.cdf((mu - est)/se), and norm.ppf gives every interval from its quantiles. To combine two studies, add their log-likelihoods on an np.linspace grid, or in closed form take the precision-weighted mean with se = (1/se1**2 + 1/se2**2)**-0.5. A simulation draws many datasets and confirms that C at the true mean has a flat histogram.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ a confidence distribution is a callable: a struct holding the estimate, the scale and the pivot's distribution, with operator() returning the cumulative confidence and a quantile() method returning interval endpoints. Storing the pivot distribution beside the curve, for example a boost::math::normal or boost::math::students_t object, is what lets a later program rebuild the log-likelihood and add it to that of new data.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a report is a record type holding a confidence curve of type Float -> Float together with the log-likelihood Float -> Float derived from its pivot. Combining two reports is a pure function that adds the log-likelihood fields pointwise and rebuilds the curve; because real addition is associative and commutative, folding a list of reports gives the same result in any order up to floating-point rounding, which a property test with a tolerance can check.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-birnbaum-likelihood-principle",
      description: "The likelihood principle says the likelihood function carries all the evidence in an observation; a confidence distribution is a coverage-based report that also depends on the sampling distribution, and it goes back to the likelihood when studies are combined.",
    },
    {
      type: "dependency",
      targetId: "data-confidence-intervals",
      description: "A confidence interval is one pair of quantiles of a confidence distribution at one level; the confidence distribution builds on the same coverage idea and reports the intervals for every level together.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-improper-prior-proper-approximation",
      description: "For a normal mean with known variance, the posterior under a flat improper prior coincides with the confidence distribution, which reaches the same curve from coverage alone without any prior measure.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-martingale-posterior-predictive-resampling",
      description: "Both deliver a distribution for a parameter without a prior: the martingale posterior starts from a one-step-ahead predictive rule, the confidence distribution from a statistic with known sampling distribution and frequentist coverage.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
