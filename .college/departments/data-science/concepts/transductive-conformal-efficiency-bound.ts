/**
 * Transductive Conformal Efficiency Bound -- data-science concept (arXiv 18-month scan 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2509.04631 (2025).
 *
 * @module departments/data-science/concepts/transductive-conformal-efficiency-bound
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 87 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const transductiveConformalEfficiencyBound: RosettaConcept = {
  id: "data-science-transductive-conformal-efficiency-bound",
  name: "Transductive Conformal Efficiency Bound",
  domain: 'data-science',
  description:
    "Transductive conformal prediction issues one prediction set for the outcomes of several test points at once, required to contain all the true outcomes with a prescribed confidence; its efficiency is the size of that set. The idea is a converse: when labels keep some randomness given the features, no method can keep the joint set small, because a set capturing most of the probability of n uncertain outcomes must hold a number of label sequences that grows exponentially in n. The cited paper (arXiv 2509.04631, 2025) derives a strict finite-sample bound showing that any non-trivial confidence level leads to exponential growth in prediction set size for data with inherent uncertainty; the exponent scales linearly with the number of samples and is proportional to the conditional entropy of the data, with a second-order term, dispersion, defined as the variance of the log conditional probability distribution. It shows that transductive methods based on the approximate conditional distribution can approach this bound, and introduces a practical transductive prediction algorithm that surpasses Bonferroni methods. Distinct from conformal set-size information, which reads the shrinkage of a single-point conformal set as an information gain; this concept adds a lower limit on set size for joint prediction of many points.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy and itertools, enumerate all label sequences for n points under a known conditional distribution, compute each sequence probability as a product, sort in decreasing order and count how many are needed for the cumulative sum to reach the confidence level. Plot log2 of that count against n and compare its slope with the conditional entropy from scipy.stats.entropy(p, base=2).",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ group sequences by their number of minority labels instead of enumerating them: a loop over k adds the binomial count times the per-sequence probability, held in long double, until the confidence level is reached, giving the smallest joint set size for n in the hundreds. Printing std::log2 of the size divided by n shows the rate settle toward the conditional entropy per sample.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the conditional distribution is a List of Float probabilities, and entropy and dispersion are pure functions over it: the mean and the variance of the negative log probability. A function from the number of points and the confidence level to the smallest joint set size composes them with a counting loop over Nat, and each of these definitions is stored under the hash of its content.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-conformal-set-size-information",
      description: "Conformal set-size information reads the size of a single-point conformal set as uncertainty; the transductive bound says how small a joint set over many points can possibly be, with conditional entropy as the rate.",
    },
    {
      type: "dependency",
      targetId: "data-science-conformal-prediction",
      description: "Split conformal prediction guarantees marginal coverage for one test point under exchangeability; the transductive setting asks for all test points to be covered at once and the bound prices that stronger guarantee.",
    },
    {
      type: "analogy",
      targetId: "stat-multiple-testing",
      description: "Simultaneous coverage of many points is the prediction counterpart of family-wise error control over many tests: demanding one joint guarantee forces each individual statement to become more conservative.",
    },
    {
      type: "analogy",
      targetId: "data-science-instrumental-variable-predictive-inference-limits",
      description: "Both are limit results for predictive inference sets with a stated coverage probability: one concerns what is attainable when outcomes are missing, the other how large a joint set must be.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
