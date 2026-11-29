/**
 * Improper Prior Proper Approximation -- data-science concept (October-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2610.26422 (2026).
 *
 * @module departments/data-science/concepts/improper-prior-proper-approximation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 62 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const improperPriorProperApproximation: RosettaConcept = {
  id: "data-science-improper-prior-proper-approximation",
  name: "Improper Prior Proper Approximation",
  domain: 'data-science',
  description:
    "An improper prior is a prior measure with infinite total mass, such as a flat density on the real line: not a probability distribution, yet multiplying it by the likelihood and normalizing can still give a proper posterior. Assumed is a likelihood; tested is whether that posterior is the limit of posteriors from proper priors approximating it, for instance the prior cut to an increasing sequence of compact sets; the hoped-for guarantee is coherence between Bayesian and frequentist assessments, which posterior propriety alone does not ensure. The cited paper introduces monotone q-vague convergence, which ensures pointwise Kullback-Leibler (KL) convergence of the posteriors, and studies expected KL (EKL) convergence with its total variation counterpart (ETV), showing that EKL convergence can depend on the sequence of compact sets used. Its main result is that strong inconsistency prevents both ETV and EKL convergence for any proper-prior approximation, so KL-permissible and TV permissible priors cannot be strongly inconsistent (arXiv 2610.26422, 2026). Distinct from disintegration, which repairs Bayes' rule when the observation has probability zero, and from the Jeffreys approximate Bayes factor, which assumes a unit-information prior: this concept concerns a prior that is not a probability measure.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With SciPy, for a normal observation x and a flat prior the posterior is scipy.stats.norm(x, 1), while a proper prior N(0, tau^2) gives norm(s*x, np.sqrt(s)) with s = tau^2/(1 + tau^2), and the KL divergence between the two has a closed form to print as tau grows. scipy.stats.truncnorm gives the posterior under a prior cut to an interval, and scipy.integrate.quad averages a discrepancy over observations.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores each posterior as a struct of mean, variance and truncation bounds and evaluates divergences in closed form with std::log and std::erfc, since the standard normal distribution function is 0.5*erfc(-z/sqrt(2)). A loop over a std::vector of prior scales prints the KL divergence at a fixed observation; a second over a grid of observations averages it by the trapezoid rule, contrasting pointwise with averaged convergence.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a prior can be a type with two constructors, Proper for a density that integrates to one and Improper for an unnormalized weight function, so code that normalizes a prior must pattern match on the case. A function from a truncation level n to a posterior summary, mapped with List.map over a list of levels, yields the sequence whose limit is in question, and content-addressed definitions make each term reproducible by hash.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-disintegration-measure-zero-conditioning",
      description: "Both test a limiting justification for a formal Bayes update: disintegration handles an observation of probability zero, where neighborhood limits can mislead, and this concept handles a prior of infinite mass approached by proper priors.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-jeffreys-approximate-bayes-factor",
      description: "The Jeffreys approximate Bayes factor fixes a proper unit-information prior under the alternative to turn a p-value into evidence; this concept asks what can be trusted when the prior is not a probability measure.",
    },
    {
      type: "cross-reference",
      targetId: "data-confidence-intervals",
      description: "A confidence interval is the frequentist assessment an improper-prior posterior is checked against: under a flat prior on a normal mean with known variance, the 95% posterior interval and the 95% confidence interval coincide.",
    },
    {
      type: "dependency",
      targetId: "stat-conditional-probability",
      description: "Bayes' theorem as stated there updates a prior that is a probability; this concept builds on it by asking what the same formula means when the prior has infinite total mass.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
