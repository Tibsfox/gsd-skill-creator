/**
 * Excursion Scaling Diffusion Test -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2601.06009 (2026).
 *
 * @module departments/data-science/concepts/excursion-scaling-diffusion-test
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 107 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const excursionScalingDiffusionTest: RosettaConcept = {
  id: "data-science-excursion-scaling-diffusion-test",
  name: "Excursion Scaling Diffusion Test",
  domain: 'data-science',
  description:
    "Assume one discretely sampled series that may come from a continuous semimartingale, such as an Ito diffusion, or from a deterministic system. For a continuous semimartingale the number N_eps of excursions of size at least eps grows like the quadratic variation [X]_T divided by eps squared as eps shrinks, whereas a smooth deterministic path has zero quadratic variation and its excursion count grows only like 1/eps. Comparing excursion counts across scales with the eps^-2 law tests, without a model, whether the record is diffusive. The authors build this test from classical excursion and crossing theorems (arXiv 2601.06009, 2026): the ratio K(eps) = N_eps^emp/N_eps^theory is summarized by a log-log slope deviation measuring the eps^-2 law. The scaling law holds universally for all continuous semimartingales with finite quadratic variation, including general Ito diffusions with nonlinear or state-dependent volatility, but fails sharply for deterministic systems, and the method is demonstrated on canonical stochastic systems, some periodic and chaotic maps, systems with additive white noise and the stochastic Duffing system. Distinct from reading causal structure off stochastic differential equations assumed to drive the data, this concept tests whether a series is diffusive at all.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy holds the series and a short loop counts excursions: keep an anchor, and when abs(x[i] - anchor) reaches eps add one and move the anchor. np.sum(np.diff(x)**2) estimates quadratic variation, so N_theory = rv/eps**2 and K = N_emp/N_theory over np.geomspace scales; np.polyfit on log eps and log N gives a slope near -2 for a random walk and near -1 for a sampled sine.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, the series lives in a std::vector of double and one linear pass per eps counts excursions with a running anchor, so a grid of scales costs O(n) each; std::inner_product over adjacent differences gives realized variance. A least-squares slope of log N on log eps, computed with the cmath header and plain loops, separates the two regimes, and std::mt19937 with std::normal_distribution simulates reference random walks.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison, the series is a List Float and the excursion count is a pure fold carrying the anchor and the count, so counting at a given eps is a deterministic function identified by its content hash. Realized variance is a second fold over adjacent pairs, and a test generates a random walk with the Random ability and checks that the fitted log-log slope lies near -2 while a sampled sine gives a slope near -1.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-causal-sde-sigma-separation",
      description: "Sigma-separation reads causal structure off stochastic differential equations assumed to generate the data; the excursion scaling test checks first, without any model, whether an observed series is diffusive at all.",
    },
    {
      type: "dependency",
      targetId: "data-hypothesis-testing",
      description: "The diffusion test is a hypothesis test whose null, a continuous semimartingale with positive quadratic variation, predicts excursion counts scaling as eps to the minus two; a log-log slope far from minus two counts against diffusive dynamics.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-piecewise-deterministic-markov-samplers",
      description: "Piecewise deterministic samplers move along deterministic paths between random velocity changes, so their continuous trajectories have finite variation and zero quadratic variation, and their small-scale excursion counts follow the deterministic one-over-eps pattern.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-lorenz-predictability-limit",
      description: "The Lorenz system looks random yet is deterministic; its trajectories are smooth with finite variation over any finite window, so finely sampled excursion counts break the eps to the minus two law that diffusions obey.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
