/**
 * Anytime-Valid Distribution Function Bands -- data-science concept (October-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2610.36149 (2026).
 *
 * @module departments/data-science/concepts/anytime-valid-distribution-function-bands
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 66 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const anytimeValidDistributionFunctionBands: RosettaConcept = {
  id: "data-science-anytime-valid-distribution-function-bands",
  name: "Anytime-Valid Distribution Function Bands",
  domain: 'data-science',
  description:
    "A confidence band for a cumulative distribution function (CDF) is a pair of curves containing the whole function, at every point, with probability at least 1 - alpha. The classical fixed-sample band assumes independent, identically distributed data and one sample size chosen in advance. An anytime-valid band holds at all sample sizes simultaneously, so a stream can be monitored and stopped at will. When observations depend on the past there need not be one CDF to estimate; the target becomes the time-averaged conditional CDF, the running average of each observation's distribution given its history. The cited paper develops bands valid simultaneously over all times and all points, even when each observation may depend arbitrarily on the past, shows how their widths are determined by the depth of a binary search tree, and gives a framework for any indexed family of time-averaged distribution functions, illustrated on importance-weighted, right-censored and multivariate CDFs (arXiv 2610.36149, 2026). Distinct from sequential testing by betting, which covers an anytime-valid test of one null hypothesis, this concept adds a time-uniform band for a whole function and names its estimand under dependence.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy the running empirical CDF on a grid is np.cumsum(x[:, None] <= grid, axis=0) divided by the step count. A short script simulates a stream whose next draw depends on the past, computes the time-averaged conditional CDF from the simulator's conditional probabilities, adds a time-uniform half-width, and reports the share of runs in which the band misses at any time or grid point; it should not exceed alpha beyond sampling noise.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the stream in a hand-written binary search tree whose nodes hold a value, a subtree count and their depth, so inserting an observation and reading the empirical CDF at any point both cost O(depth). A short program reads values one at a time, tracks the maximum depth with std::max, and prints the running empirical CDF at each node with a half-width a user-supplied function computes from node depth and current time.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes the band as a pure fold, step : BandState -> Float -> BandState, over an immutable tree of thresholds, with observations requested through an ability so one definition serves simulated and recorded data. Definitions are content-addressed, so the band after any prefix is a reproducible value, and a test can replay each prefix of a simulated stream and check its band contains the simulator's time-averaged conditional CDF.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-sequential-testing-by-betting",
      description: "Sequential testing by betting gives anytime-valid evidence against one null hypothesis through a test martingale; this concept needs the same kind of time-uniform control, extended from a single hypothesis to every point of a distribution function.",
    },
    {
      type: "dependency",
      targetId: "data-confidence-intervals",
      description: "The elementary confidence interval is a range that contains one population parameter with stated confidence; an anytime-valid band keeps that coverage meaning but demands it for a whole function and at every sample size simultaneously.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-conformal-prediction",
      description: "Conformal prediction earns distribution-free coverage for a prediction set from exchangeability; anytime-valid distribution function bands give up exchangeability, allow arbitrary dependence on the past, and cover a time-averaged conditional CDF instead of the next outcome.",
    },
    {
      type: "analogy",
      targetId: "math-generic-chaining-majorizing-measures",
      description: "Generic chaining says the supremum of a process over an index set depends on the set's geometry, not its cardinality; a band uniform over all points of a domain faces the same supremum problem for distribution functions.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
