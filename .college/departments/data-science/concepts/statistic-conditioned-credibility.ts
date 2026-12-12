/**
 * Statistic-Conditioned Credibility -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2601.17621 (2026).
 *
 * @module departments/data-science/concepts/statistic-conditioned-credibility
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 121 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const statisticConditionedCredibility: RosettaConcept = {
  id: "data-science-statistic-conditioned-credibility",
  name: "Statistic-Conditioned Credibility",
  domain: 'data-science',
  description:
    "Statistic-conditioned credibility keeps Bayesian credibility's betting sense, that reported probabilities can be acted on coherently, but applies Bayes' theorem to a chosen statistic, not the full dataset. Assumed is a prior over the parameter of interest only and a statistic whose distribution is known, or can be bounded, for each value of that parameter; posteriors and Bayes factors then need no prior over nuisance parameters. Ritmeester (arXiv 2601.17621, 2026) places this between the schools: one should assign p% belief to a p% Bayesian credible set after observing both the dataset and the interval, can generally assign it to a p% frequentist set only before observing either, and can assign it to the proposed sets after observing the set, but not necessarily after inspecting the full dataset. Such a statistic yields prior-free Bayes factors even for composite hypotheses and non-parametric credible sets with priors only over the parameter of interest; any frequentist test gives a Bayes factor of the power over the size of the test, and anytime-validity of E-process-based tests can be carried over to it. Distinct from the Jeffreys approximate Bayes factor, which converts a p-value under a unit-information prior, this concept drops the nuisance prior by conditioning on a statistic.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, scipy.stats does the arithmetic: binom.sf gives a test's size and power as binomial tail probabilities, so the power-over-size Bayes factor is one division, and scipy.stats.beta gives the posterior for p = P(X > m0) from the sign count alone under a uniform prior. A short simulation from several skewed shapes sharing the same p shows that the count's distribution, and so the posterior, ignores the shape.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the conditioning statistic is a std::count_if over a std::vector<double> of observations above m0, and the binomial tails that give a test's size and power are summed from log binomial coefficients built with std::lgamma. Updating a grid of values of p with the count's likelihood and normalising yields a credible interval for p, while the Bayes factor for a rejection is the ratio of two tail sums.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the statistic is a pure function from a List Float to a Nat, built with List.filter and List.size, and the binomial probability of each count is computed in Float arithmetic from a small factorial helper. A test> watch checks that power over size for the sign test rejecting at 9 or more of 10 is about 35 at p = 0.8, and content hashes record exactly which statistic each Bayes factor was conditioned on.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-jeffreys-approximate-bayes-factor",
      description: "The Jeffreys approximation turns a p-value into a Bayes factor under a unit-information prior; statistic-conditioned credibility instead reads a Bayes factor from a test's power over its size, with no prior on nuisance parameters.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-sequential-testing-by-betting",
      description: "The paper carries the anytime-validity of e-process-based tests, such as the test martingales of testing by betting, over to its power-over-size Bayes factor, linking sequential betting evidence to statistic-conditioned credibility.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-birnbaum-likelihood-principle",
      description: "The likelihood principle places all evidence in the full-data likelihood; statistic-conditioned credibility deliberately conditions on less than the full data and licenses belief for an agent who has seen the statistic, not the whole dataset.",
    },
    {
      type: "cross-reference",
      targetId: "data-confidence-intervals",
      description: "A 95% confidence interval earns 95% belief only before the data are seen, while a statistic-conditioned credible set earns it after the set is seen, a middle ground between confidence and Bayesian credible intervals.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
