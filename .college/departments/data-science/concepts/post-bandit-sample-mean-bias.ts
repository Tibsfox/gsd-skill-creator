/**
 * Post-Bandit Sample Mean Bias -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2608.01069 (2026).
 *
 * @module departments/data-science/concepts/post-bandit-sample-mean-bias
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 99 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const postBanditSampleMeanBias: RosettaConcept = {
  id: "data-science-post-bandit-sample-mean-bias",
  name: "Post-Bandit Sample Mean Bias",
  domain: 'data-science',
  description:
    "After a bandit experiment, an arm's sample mean is biased when the algorithm chose arms using rewards already seen. Every reward is an unbiased draw, yet how often an arm is pulled depends on those draws: an arm with an unlucky start is sampled less and keeps its low early average, while a lucky start is diluted by further pulls. Fixed-sample intervals and Z-tests can then miss their nominal coverage and error rates. The cited work (arXiv 2608.01069, 2026) analyzes this bias for stable index algorithms, including UCB1 and its generalizations, deriving sharp leading-order expressions for the sample-mean bias and expected Z-statistic at fixed horizon T, governed by a quantity it terms the effective exploration rate. Under UCB1 that rate is of order sqrt(log T), and the standardized bias of any arm that is not uniquely optimal decays at the extremely slow rate 1/sqrt(log T). More exploratory algorithms reduce bias but increase regret, and bias most severely distorts intervals and tests when the tested arm is one of the tied-optimal arms. Distinct from selective inference, which corrects for hypotheses chosen after seeing the data, this concept covers bias created when sampling itself depends on outcomes.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python a numpy simulation makes the bias visible: run UCB1 on two Bernoulli arms for horizon T over many replications, store each run's pull counts and reward sums in arrays, and average the per-arm sample means against the true means. Repeating for several T and for a more exploratory index, such as a larger bonus constant, traces the regret-bias trade-off, and the mean Z-statistic shows how far tests drift.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ suits the Monte Carlo study at scale: each replication keeps std::array counters of pulls and reward sums per arm, draws rewards with std::mt19937_64 and std::bernoulli_distribution, picks the arm maximizing the UCB1 index each round, and after T rounds adds the sample means to a running accumulator. Millions of replications on std::thread workers with independent seeds estimate the bias precisely enough to compare horizons.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a bandit policy is a pure function from the history, a List of (arm, reward) pairs, to the next arm, with randomness supplied by a seeded random-number ability handler, so a whole experiment is a reproducible value. Folding the policy over T rounds and mapping a sample-mean function over many seeds estimates the bias, and passing a more exploratory index function as the argument shows the trade-off.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-selective-inference-pvalue-fission",
      description: "Selective inference repairs error guarantees after hypotheses are chosen by looking at the data; post-bandit bias arises earlier, when the data themselves are collected by a rule that reacts to outcomes already seen.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-bernstein-von-mises-adaptive-data",
      description: "Both study inference from bandit-style adaptively collected data: that concept finds that the prior still washes out and Bayesian intervals become asymptotically equivalent to Wald-type intervals, while this one characterizes the bias of the sample means on which Wald-type intervals are centred.",
    },
    {
      type: "dependency",
      targetId: "data-confidence-intervals",
      description: "The usual interval, the sample mean plus or minus z standard errors, owes its repeated-sampling coverage to a sample whose size does not depend on the outcomes; adaptive sampling breaks that premise, and the sample-mean bias shifts and distorts the interval.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-sequential-testing-by-betting",
      description: "Under the null a test martingale's wealth is a nonnegative martingale, so its error guarantee survives optional stopping; a fixed-sample Z-test on post-bandit sample means carries no such protection.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
