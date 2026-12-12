/**
 * Dangerous Middle Timescale Mismatch -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel D — Biological Roots wing).
 *
 * Source: arXiv:2512.05856 (2025).
 *
 * @module departments/adaptive-systems/concepts/dangerous-middle-timescale-mismatch
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 87 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const dangerousMiddleTimescaleMismatch: RosettaConcept = {
  id: "adaptive-systems-dangerous-middle-timescale-mismatch",
  name: "Dangerous Middle Timescale Mismatch",
  domain: 'adaptive-systems',
  description:
    "A population whose members become reproductive only after a fixed lag feeds its past into its growth: births now depend on individuals born at least one lag ago, while the birth rate fluctuates under multiplicative noise that is correlated in time. The lag is a life-history trait that selection can tune, and its value is judged against the environment's autocorrelation time; the failure mode is a mismatch between the two. Jorge Hidalgo, Lorenzo Fant, Rafael Rubio de Casas and Miguel A. Muñoz study a parsimonious delayed-logistic model (arXiv 2512.05856, 2025) with numerical integration, analytical calculations and evolutionary simulations. They find three regimes: rapid reproduction maximizes linear growth but amplifies fluctuations and extinction risk; delayed reproduction buffers environmental variability, substantially increasing mean extinction times despite slower growth; and a broad band of maladaptive intermediate life histories simultaneously reduces both growth and persistence, an effect arising generically from the mismatch between reproductive timing and environmental autocorrelation. Distinct from the delay-connectivity oscillation threshold, which treats a feedback delay as a deterministic stability parameter traded against coupling strength, this concept scores the delay against the timescale of environmental noise, where an intermediate band loses on both counts.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, keep the delayed state in a collections.deque whose length is the lag divided by the time step, and integrate a delayed-logistic model with an Euler-Maruyama loop in NumPy, driving the birth rate with an Ornstein-Uhlenbeck process of chosen correlation time. Sweep the lag over a grid, run a few hundred replicates per lag, and record the mean log growth rate and the mean time to fall below an extinction threshold.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, store the history in a fixed-size std::vector used as a ring buffer indexed modulo the lag length, draw colored noise as an AR(1) sequence from std::mt19937 and std::normal_distribution, and step the delayed update in a tight loop. Spread lags and replicates across threads with std::async, collecting per lag the first-passage times below an extinction threshold and the average growth rate.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp, hold the population history as a list whose head is the present and whose element at position tau is the reproducing cohort, so each step conses a value computed from (nth tau history) and the current noise. An AR(1) noise source is a closure over its last value, and (loop for tau in lags collect (cons tau (mean-extinction-time tau))) builds the lag-to-persistence table to compare across lags.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "adaptive-systems-delay-connectivity-oscillation-threshold",
      description: "The oscillation-threshold concept treats a feedback delay as a deterministic stability parameter traded against coupling strength; here a fixed delay is scored instead against the autocorrelation time of multiplicative environmental noise, by growth and by persistence.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-growth-extinction-hedging-tradeoff",
      description: "Both separate the strategy that maximizes growth from the one that best resists extinction in a fluctuating environment; the dangerous middle adds a band of reproductive lags that reduces growth and persistence simultaneously.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-thermodynamic-lag-error-bound",
      description: "Both judge an internal lag against how fast the outside world changes: a relaxing system answers late when its input moves faster than it equilibrates, and a reproductive lag helps or harms according to environmental autocorrelation.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-memory-induced-extreme-event-clustering",
      description: "Both show temporal correlation reshaping the timing of threshold crossings: long-term memory makes passage times non-exponential and correlated, while here correlated birth-rate noise together with reproductive lag sets the mean time to extinction.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
