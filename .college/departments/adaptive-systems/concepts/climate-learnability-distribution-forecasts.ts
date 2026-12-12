/**
 * Climate Learnability Distribution Forecasts -- adaptive-systems concept (arXiv 18-month scan 3 2025-2026, Panel C — Physical-Systems Roots wing).
 *
 * Source: arXiv:2512.15530 (2025).
 *
 * @module departments/adaptive-systems/concepts/climate-learnability-distribution-forecasts
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 105 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const climateLearnabilityDistributionForecasts: RosettaConcept = {
  id: "adaptive-systems-climate-learnability-distribution-forecasts",
  name: "Climate Learnability Distribution Forecasts",
  domain: 'adaptive-systems',
  description:
    "A forecasting model of a chaotic system can fail at predicting states and still succeed at predicting statistics. Nearby initial states separate exponentially, so any model error ruins point forecasts after a finite horizon, but an ensemble described by a probability density is carried forward by the transfer operator, and under a mixing measure that density forgets the fine detail point forecasts depend on. Learning the climate means replicating this long-term statistical behaviour, a task closely related to accurate distribution forecasts. Louw and Ortega study it rigorously for state-space systems (arXiv 2512.15530, 2025). Their main result: if the data-generating process is structurally stable and possesses a mixing or an attracting measure, then a sufficiently regular initial probability distribution remains close to the true future distribution at arbitrarily long time horizons when forecasted by a C^1-close state-space proxy, so learning the climate with a universal family of state-space systems is feasible with arbitrarily high accuracy. C^1-closeness matches derivatives as well as values. Distinct from the Lorenz predictability limit, which says only statistical forecasts survive past the chaotic horizon, this concept states when a learned proxy provably delivers them.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the doubling map 2x mod 1 and a learned proxy that adds eps*np.sin(2*np.pi*x) are vectorized numpy expressions applied to an array of 100,000 initial states drawn from a smooth density. Iterating both shows the pointwise gap np.abs(a - b) rising to the level of random guessing within a few steps, while np.histogram bin frequencies of the two clouds stay close, a direct check of distribution forecasts against point forecasts.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the ensemble is a std::vector<double> of states advanced in place by two templated step functors, the true map and the proxy, with std::mt19937 sampling a smooth initial density. A std::array<long, 10> histogram per model, filled after each step, gives the total variation distance between the two forecast distributions, which stays small while the per-particle gap grows to order one within a few steps.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a map is a function value, so with a small helper (iterate f n x) that applies f n times, (mapcar (lambda (x) (iterate f n x)) states) forecasts an ensemble, and the proxy is a closure (lambda (x) (mod (+ (funcall f x) (* eps (sin (* 2 pi x)))) 1)). A small (histogram states bins) returning a vector lets the learner fold over bin differences with reduce, separating the quick failure of point forecasts from the persistent success of distribution forecasts.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "adaptive-systems-lorenz-predictability-limit",
      description: "Builds on the Lorenz result that point forecasts of a chaotic flow fail past a finite horizon while statistical forecasts remain possible, adding conditions under which a C^1-close learned proxy reproduces those statistics at arbitrarily long horizons.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-forced-response-emulator-validation",
      description: "Climate learnability guarantees that a C^1-close proxy keeps long-run distributions of the unforced system; forced-response validation warns that matching the stationary distribution leaves the response to a push unverified, so the two checks complement each other.",
    },
    {
      type: "dependency",
      targetId: "math-perron-frobenius-flow-semigroup",
      description: "Distribution forecasts are densities moved by the Perron-Frobenius semigroup rather than points moved by the flow; climate learnability asks when a proxy's semigroup carries a regular initial density close to the true one at every horizon.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-equation-discovery-attractor-equivalence",
      description: "Equation discovery finds many symbolic models that nearly agree on the attractor region; climate learnability says what such non-unique fits can still be trusted for: distribution forecasts from a sufficiently regular start, when the fit is C^1-close and the true system is structurally stable with a mixing or attracting measure.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
