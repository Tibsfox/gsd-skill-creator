/**
 * Monte Carlo Test Validity -- data-science concept (July-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2607.23010 (2026).
 *
 * @module departments/data-science/concepts/monte-carlo-test-validity
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 39 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const monteCarloTestValidity: RosettaConcept = {
  id: "data-science-monte-carlo-test-validity",
  name: "Monte Carlo Test Validity",
  domain: 'data-science',
  description:
    "A Monte Carlo test compares the observed statistic with the same statistic computed on m simulated copies of the data and reports the empirical p-value (1 + number of copies at least as extreme)/(m + 1). When, under the null, the data and its copies are jointly exchangeable, as with exact null simulation, the rank of the observed statistic is uniform absent ties and the type-I error is at most alpha for every m. Common samplers break this: parallel MCMC chains started at the observed data give copies that may each be marginally null and pairwise exchangeable with the observation without the collection being jointly exchangeable. The cited paper (arXiv 2607.23010, 2026) gives finite-sample guarantees for this regime: if, under the null, the data X and a copy X' drawn from P(. | X) are conditionally i.i.d. given a latent variable, then for any prespecified statistic and any finite number m of conditionally independent copies, P{p_m <= alpha} <= 2 alpha, with no mixing conditions. Distinct from conformal prediction, which earns finite-sample rank-based coverage from joint exchangeability: this concept covers simulation-based p-values when joint exchangeability fails and prices the failure at a factor of two.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In NumPy the test is three lines: t_obs = stat(x); t_sim = np.array([stat(c) for c in copies]); p = (1 + np.sum(t_sim >= t_obs)) / (m + 1). scipy.stats.monte_carlo_test and scipy.stats.permutation_test wrap the exactly exchangeable cases. To audit validity, repeat the whole procedure over many null datasets and compare np.mean(pvals <= alpha) with alpha and with 2 * alpha.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ each parallel chain owns a std::mt19937_64 seeded from a std::seed_seq, started at the observed data, and writes its statistic into a preallocated std::vector<double>. The p-value is (1.0 + std::count_if(t.begin(), t.end(), [&](double s) { return s >= t_obs; })) / (m + 1.0). An outer loop over simulated null datasets estimates the rejection rate at a chosen alpha.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the empirical p-value is a pure function from the observed statistic and a List of simulated statistics to a Float: count the entries at least as large, add one, divide by the list size plus one. Copies are drawn through a Random ability, so the sampler's type records that it uses randomness and a seeded handler makes every Monte Carlo run reproducible; pinning the statistic by content hash documents that it was prespecified.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-conformal-prediction",
      description: "Both rest on the rank of one score among exchangeable scores being uniform; conformal prediction turns that into coverage, and this concept asks what survives of the p-value guarantee when joint exchangeability fails.",
    },
    {
      type: "dependency",
      targetId: "data-hypothesis-testing",
      description: "A Monte Carlo test is a hypothesis test whose null distribution is simulated instead of known in closed form, so its validity is a statement about the type-I error of the resulting p-value.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-sequential-testing-by-betting",
      description: "Both give finite-sample type-I error control without asymptotics: betting tests stay valid at any data-dependent stopping time, while this guarantee holds for any fixed number of Monte Carlo copies.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-martingale-posterior-predictive-resampling",
      description: "Both simulate new data from a distribution conditioned on the observed data; the martingale posterior uses such draws to express uncertainty, while this concept asks when data-conditioned copies still calibrate a p-value.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-plasmode-benchmark-validity-limits",
      description: "Monte Carlo test validity prices failed joint exchangeability of data and simulated copies at a factor of two in type-I error, whereas plasmode benchmark validity limits concern semi-synthetic estimator benchmarks whose difficulty is set by regularity and projection.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
