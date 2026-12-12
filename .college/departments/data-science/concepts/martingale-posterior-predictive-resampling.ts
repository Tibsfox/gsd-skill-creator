/**
 * Martingale Posterior Predictive Resampling -- data-science concept (July-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2607.24143, arXiv:2607.03927 (2026).
 *
 * @module departments/data-science/concepts/martingale-posterior-predictive-resampling
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 36 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const martingalePosteriorPredictiveResampling: RosettaConcept = {
  id: "data-science-martingale-posterior-predictive-resampling",
  name: "Martingale Posterior Predictive Resampling",
  domain: 'data-science',
  description:
    "A martingale posterior delivers Bayesian-style uncertainty without a prior or a likelihood. What is assumed is only a one-step-ahead predictive rule: a distribution for the next observation given those seen so far. Predictive resampling draws the next point from the rule, updates the rule, and repeats; when the predictive is a martingale (the sequence is conditionally identically distributed, c.i.d.) it settles on a random limit, and the spread of any functional of that limit (a mean, quantile, density or distribution function) across forward simulations is its posterior. With the empirical predictive this is the Bayesian bootstrap. Steiner and Steel apply the framework to full counterfactual outcome distributions, using predictive recursions based on a Dirichlet process mixture model and proving convergence through almost conditionally identically distributed sequences (arXiv 2607.24143, 2026). Christensen, Svardal and Rønneberg prove that kernel density estimate predictive measures converge weakly almost surely although their resampling sequences are neither c.i.d. nor almost c.i.d., and for Gaussian kernels derive credibility intervals (arXiv 2607.03927, 2026). Distinct from conformal prediction, which gives frequentist coverage for the next observation; this gives posterior uncertainty for any functional of the unseen population.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, predictive resampling is a loop: copy the n observed values to a list, repeatedly append rng.choice over the values so far (the empirical rule), and after N steps record np.mean or np.quantile of the completed sample. Running it B times gives B posterior draws, and np.percentile(draws, [2.5, 97.5]) is the credible interval. For this rule the result matches weights from rng.dirichlet(np.ones(n)), the Bayesian bootstrap.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps the sample in a std::vector<double> reserved to n + N; each step draws an index with std::uniform_int_distribution over the current size from a std::mt19937 and push_backs that element, one Polya-urn update. The functional is then std::accumulate for a mean or std::nth_element on a copy for a quantile (it reorders in place), the vector is resized back to n, and the loop repeats B times; sorting the B results gives the credible-interval endpoints.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a predictive rule is a function from the values so far to a sampler for the next one, and forward simulation is a recursion that requests randomness through the Random ability. A Random.splitmix handler fixes the seed, so each posterior draw is a pure function of data, rule and seed. The functional is an ordinary function on the completed List Float, and the hash of the rule records which predictive produced an interval.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-conformal-prediction",
      description: "Conformal prediction turns a predictor into frequentist coverage for the next observation under exchangeability; predictive resampling turns a predictive rule into a posterior for any functional of the whole unseen population.",
    },
    {
      type: "dependency",
      targetId: "data-probability-basics",
      description: "The Bayes-theorem update there builds a posterior from prior times likelihood; the martingale posterior arrives at the same kind of object from a predictive rule alone, so degree-of-belief updating is the prerequisite reading.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-epistemic-aleatoric-uncertainty",
      description: "The martingale posterior gives the epistemic term a concrete source, the observations not yet seen: imputing them by predictive resampling produces a spread in the estimand that shrinks as the observed sample grows.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-density-evolution",
      description: "Gaussian kernel density estimation appears there as a deterministic smoothing path over bandwidths; here the same estimator is run forward as a predictive rule, so its limit is random and supports credibility intervals for kernel density estimates.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-empirical-bayes-f-g-modeling",
      description: "Martingale posterior predictive resampling yields a posterior for any functional of its limit, read from the spread across forward simulations; empirical Bayes f-g modeling targets each parallel problem's posterior mean, seeking risk near that of the Bayes rule that knows the prior.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-forgetting-as-predictive-inconsistency",
      description: "The martingale posterior needs only a predictive rule for the next observation and reads uncertainty off forward resampling; forgetting as predictive inconsistency makes a learner's predictive distribution the place to measure lost information, and proves that exact Bayesian inference allows adaptation without forgetting.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
