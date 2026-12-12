/**
 * Jeffreys Approximate Bayes Factor -- data-science concept (July-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2607.12132 (2026).
 *
 * @module departments/data-science/concepts/jeffreys-approximate-bayes-factor
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 42 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const jeffreysApproximateBayesFactor: RosettaConcept = {
  id: "data-science-jeffreys-approximate-bayes-factor",
  name: "Jeffreys Approximate Bayes Factor",
  domain: 'data-science',
  description:
    "A p-value measures how surprising the data are under the null hypothesis; a Bayes factor measures how much better one hypothesis predicted the data than the other. The Jeffreys approximate Bayes factor (JAB) connects them. Assume a point null, a regular model and, under the alternative, a unit-information prior on the effect (about as informative as one observation). Then the Bayes factor for the null is approximately sqrt(n) * exp(-z^2/2), with z the test statistic implied by the p-value and n the effective sample size, so a fixed p-value is weaker evidence against the null as n grows. The cited paper clarifies the core assumptions and boundary conditions and shows across 704 published t-tests and 39 comparisons of proportions that JAB approximates objective Bayes factors remarkably well; conventional verbal labels for p-values correspond to similarly graded Bayes factors only around n_eff of about 8, and in moderately sized to large samples p > .10 can amount to moderate or even strong evidence for the null (arXiv 2607.12132, 2026). Distinct from hypothesis testing, which reads a p-value against a fixed threshold, this concept converts it into sample-size-sensitive evidence for either hypothesis.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With scipy, z = scipy.stats.norm.isf(p / 2) recovers the test statistic from a two-sided p-value, and bf01 = np.sqrt(n_eff) * np.exp(-z**2 / 2) is the approximate Bayes factor for the null; 1 / bf01 favours the alternative. Evaluating it over np.logspace(1, 4, 50) values of n_eff shows one fixed p-value sliding from evidence against the null to evidence for it, and arrays of reported p-values and sample sizes convert in one line.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the inverse normal comes from Boost.Math: quantile(complement(boost::math::normal(), p / 2)) returns z for a two-sided p-value. The approximate Bayes factor for the null is std::sqrt(n_eff) * std::exp(-0.5 * z * z), better kept on the log scale as 0.5 * std::log(n_eff) - 0.5 * z * z so tiny p-values do not underflow. A small constexpr array of grade cutoffs then maps the result to a verbal label.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the conversion is a pure function from a p-value and an effective sample size to a Float: recover z with a hand-written rational approximation to the inverse normal, then multiply the square root of n_eff by exp of minus half z squared. A sum type with constructors ForNull and ForAlternative, each carrying a Float, puts the direction of the Bayes factor in the type, so a caller cannot confuse BF01 with BF10.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-hypothesis-testing",
      description: "The p-value produced by a hypothesis test is the input; the approximation re-expresses it, together with the effective sample size, as relative evidence for the null versus the alternative.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-sequential-testing-by-betting",
      description: "Both replace a fixed-sample p-value threshold with a graded measure of evidence; betting tests are built for anytime validity, and the cited paper reports that the approximate Bayes factor remains valid under optional stopping.",
    },
    {
      type: "dependency",
      targetId: "data-probability-basics",
      description: "A Bayes factor is the ratio of the probabilities that two hypotheses assign to the observed data, the factor by which Bayes rule turns prior odds into posterior odds.",
    },
    {
      type: "cross-reference",
      targetId: "log-epistemic-standards",
      description: "Bayesian belief revision asks how strongly evidence should shift belief; the approximate Bayes factor supplies that strength from routinely reported statistics, including evidence in favour of a null hypothesis.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-birnbaum-likelihood-principle",
      description: "The Jeffreys approximate Bayes factor estimates how much better one hypothesis predicted the data than the other; the Birnbaum likelihood principle instead states what counts as evidence, holding that observations with proportional likelihood functions are evidentially equal.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-improper-prior-proper-approximation",
      description: "The Jeffreys approximate Bayes factor assumes a unit-information prior, about as informative as one observation; improper prior proper approximation studies a prior of infinite total mass and tests whether its posterior is a limit of posteriors from proper priors.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-statistic-conditioned-credibility",
      description: "The Jeffreys approximate Bayes factor needs a point null, a regular model and a unit-information prior on the effect; statistic-conditioned credibility obtains prior-free Bayes factors even for composite hypotheses by applying Bayes' theorem to a chosen statistic instead of the full dataset.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
