/**
 * Local False Discovery Rate -- data-science concept (September-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2609.09471 (2026).
 *
 * @module departments/data-science/concepts/local-false-discovery-rate
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 52 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const localFalseDiscoveryRate: RosettaConcept = {
  id: "data-science-local-false-discovery-rate",
  name: "Local False Discovery Rate",
  domain: 'data-science',
  description:
    "In the two-groups model each of many test statistics z_i comes from a null density f0 with probability pi0 or a non-null density f1 otherwise, giving marginal density f = pi0 f0 + (1 - pi0) f1. The local false discovery rate is the posterior null probability of one test, Pr(H_i = 0 | z_i) = pi0 f0(z_i) / f(z_i): it uses the density at z_i, not a tail area. Its average over a rejected set is the posterior expected share of true nulls there, so rejecting the smallest values while their average stays at most alpha controls the Bayesian FDR at alpha. The cited paper extends the quantity to Pr(H_i = 0 | z_i, x_i) for a covariate x_i, encoding covariate-dependent testing as a nonparametric Gaussian mixture estimated by weight-localized predictive recursion (PRx); the extended quantity admits provable Bayesian FDR control properties under simple rejection rules, and simulations and a real-data example show increased power, tighter Bayesian FDR control, and more interpretable rejections (arXiv 2609.09471, 2026). Distinct from multiple testing, which controls family-wise error and FDR by correcting tail-area p-values, this concept adds the per-hypothesis posterior null probability from a two-groups mixture, conditioned on a covariate.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With scipy.stats.norm the two-groups local fdr is one vectorized expression: f0 = norm.pdf(z), f1 = norm.pdf(z, loc=3), fdr = pi0 * f0 / (pi0 * f0 + (1 - pi0) * f1). With s = np.sort(fdr), the running means are np.cumsum(s) / np.arange(1, s.size + 1), and the rule rejects the longest prefix whose mean is at most alpha. A covariate enters by making pi0 an array indexed by stratum, so the same line returns Pr(H = 0 | z, x).",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ an inline function computes the normal density with std::exp, and the fdr values fill a std::vector of double beside an index vector ordered by std::sort with a comparator on fdr, so rejections map back to hypotheses. One loop keeps a running sum and retains the largest k whose sum divided by k is at most alpha. A covariate-dependent null proportion is one array lookup by stratum when each fdr value is computed.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the local fdr is a pure function of a null proportion and a statistic, so a covariate changes only the argument: a Map from stratum to null proportion supplies it per test. Sorting the list of values and folding with List.foldLeft over a (count, sum) pair finds the longest prefix whose mean stays at or below alpha. A test watch expression pins a worked value, and content-addressed definitions keep its result cached.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "stat-multiple-testing",
      description: "Multiple testing controls family-wise error and FDR by correcting tail-area p-values across the whole family; the local false discovery rate answers the per-hypothesis question, the posterior probability that this one test is null.",
    },
    {
      type: "dependency",
      targetId: "data-science-empirical-bayes-f-g-modeling",
      description: "The null proportion and mixture density behind the local false discovery rate are not known in advance; they are estimated from the whole collection of test statistics, the empirical Bayes step of learning from many parallel cases.",
    },
    {
      type: "analogy",
      targetId: "data-science-jeffreys-approximate-bayes-factor",
      description: "Both replace a p-value, which measures surprise under the null alone, with a quantity that weighs the null against an alternative: a Bayes factor compares predictions, and the local false discovery rate adds prior odds.",
    },
    {
      type: "dependency",
      targetId: "stat-conditional-probability",
      description: "The local false discovery rate is Bayes' theorem applied to one test: the prior null probability times the null density at the observed statistic, divided by the marginal density of that statistic.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
