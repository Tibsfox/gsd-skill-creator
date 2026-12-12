/**
 * Dissipation Buys Information Reliability -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2605.29957 (2026).
 *
 * @module departments/adaptive-systems/concepts/dissipation-buys-information-reliability
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 102 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const dissipationBuysInformationReliability: RosettaConcept = {
  id: "adaptive-systems-dissipation-buys-information-reliability",
  name: "Dissipation Buys Information Reliability",
  domain: 'adaptive-systems',
  description:
    "A noisy system that carries information forward in time can be judged two ways: how much its present state predicts its future on average, and how reliably that prediction holds along a single trajectory. The pointwise mutual information between present and future state, its stochastic predictability, is a random variable whose mean is the mutual information and whose spread measures reliability. For an arbitrary Langevin dynamics, Nicoletti and Busiello show that the fluctuations of predictability obey a universal thermokinetic decomposition at short times: information fluctuations are suppressed by energy dissipation and become stronger with increased dynamical activity, while the average predictability, the short-time mutual information, does not carry any dependence on the underlying thermodynamic and kinetic features (arXiv 2605.29957, 2026). At short times dissipation does not enhance information but reduces its fluctuations, and such dissipative control is effective only when instantiated by nonlinear operations. In stochastic oscillators, energy consumption governs short- and long-time precision through structurally different mechanisms that can be independently tuned. Distinct from the thermodynamic lag bound, which says accurate tracking of a changing input needs dissipation or long memory, this concept separates mean information from its trajectory-level fluctuations and, at short times, assigns dissipation to the second alone.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, simulate many Langevin trajectories with numpy by Euler-Maruyama, pair each state x_t with x_(t+tau), and score each pair's pointwise mutual information as the log of the short-step Gaussian transition density (scipy.stats.norm) minus the log of a stationary density from scipy.stats.gaussian_kde. np.mean gives the mutual information and np.var its fluctuation, reported side by side.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, a std::mt19937 engine and std::normal_distribution drive an Euler-Maruyama loop over a std::vector<double> of particles; each step records the log ratio of the short-time Gaussian transition density to a histogram estimate of the stationary density. A Welford accumulator keeps the running mean and variance of that pointwise mutual information, so average information and its fluctuation come out separately.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, a sample is a cons of present and future state and a run is a list of such conses. A closure over the transition and stationary densities maps each pair to its pointwise mutual information, log p(future|present) minus log p(future); (reduce #'+ ...) over the list, divided by its length, gives the mean and a second pass gives the variance, two summaries of one list of trajectory-level values.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-thermodynamic-lag-error-bound",
      description: "The lag bound says accurate tracking of a changing input needs dissipation or long memory; this concept adds that at short times dissipation leaves average predictability unchanged and instead suppresses its trajectory-level fluctuations.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-predictive-record-maintenance-cost",
      description: "Both price information in energy: predictive record maintenance counts the cost of keeping a useful record and suppressing false ones between rare samples, while this concept says dissipation buys reliability of short-time predictability, not its average.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-graded-information-processing-capacity",
      description: "Information processing capacity grades which functions of a driven system's input history a linear readout of its state can reproduce; this concept asks a different question, how reliably information about the future holds along single trajectories.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-living-circuits-adaptive-dissipation",
      description: "In a living circuit each edge carries a flux, dissipates energy, and is strengthened or weakened; this concept states, for Langevin dynamics, what dissipation buys at short times: fewer information fluctuations rather than more average information.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
