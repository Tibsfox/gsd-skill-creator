/**
 * Tolerant Testing Tradeoff -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2510.20717 (2025).
 *
 * @module departments/data-science/concepts/tolerant-testing-tradeoff
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 113 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const tolerantTestingTradeoff: RosettaConcept = {
  id: "data-science-tolerant-testing-tradeoff",
  name: "Tolerant Testing Tradeoff",
  domain: 'data-science',
  description:
    "A tolerant test replaces the simple null that data come from a candidate distribution with a composite null: they come from some distribution within a stated distance of the candidate. The level must hold throughout that neighbourhood, so the critical value is set by its least favourable member, typically on the boundary, and power is measured against alternatives farther away. Widening the neighbourhood buys tolerance to small misspecification, which a consistent test of the simple null rejects with probability approaching one as the sample grows, but it costs power. Kania, Manole, Wasserman and Balakrishnan (arXiv 2510.20717, 2025) characterize this information-theoretic trade-off between neighbourhood size and power in several canonical models: the optimal trade-off in the Gaussian sequence model under deviations measured in smooth and non-smooth norms, and nonparametric analogues in smooth regression and density models. They also establish the sub-optimality of the classical chi-squared statistic for tolerant testing and study simple alternative tests. Distinct from basic hypothesis testing, which tests a single candidate distribution and names the two error types, this concept makes the null a neighbourhood whose size trades tolerance to misspecification against a quantifiable cost in power.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, NumPy draws the Gaussian sequence X = theta + noise and sums X**2, whose exact law is scipy.stats.ncx2 with d degrees of freedom and noncentrality equal to the squared norm of theta. The tolerant critical value is ncx2.ppf(0.95, d, eps**2), the quantile at the boundary of the null, and ncx2.sf(cutoff, d, lam) gives power at an alternative, so a short loop over eps traces the tolerance-power trade-off for this statistic.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, Boost.Math's non_central_chi_squared distribution supplies quantile() and cdf() for the sum of squares, so the tolerant critical value is the 0.95 quantile at noncentrality eps squared and power is cdf(complement(...)) at an alternative noncentrality. A std::vector<double> grid of radii fills the trade-off table, and a Monte Carlo check with std::normal_distribution confirms the size at the null boundary is at most alpha.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison, a tolerant test is a record holding the candidate, the radius and a critical value computed at the least favourable null point, and the decision is a pure function from data to Boolean. Tests over seeded simulated samples check its two promises separately: rejection rate at most alpha at boundary points of the neighbourhood, and the rejection rate at a stated alternative, giving one row of the trade-off table per radius.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-hypothesis-testing",
      description: "Tolerant testing keeps the level-and-power logic of testing a null hypothesis but replaces the single null distribution with a neighbourhood around the candidate, so the level must hold uniformly across that neighbourhood.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-severity-probative-test-capacity",
      description: "Both separate a detectable discrepancy from a meaningful one: severity grades after the data how well a test has probed a specific claim, while a tolerant test fixes before the data a radius of deviations that do not count.",
    },
    {
      type: "analogy",
      targetId: "data-science-robust-bayes-contamination-inference",
      description: "Both accept that the model holds only approximately: robust generalised Bayes replaces the log-likelihood with a divergence-based loss in estimation, while tolerant testing widens a goodness-of-fit null to a neighbourhood of the candidate.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-overlap-obstruction-hypothesis-testability",
      description: "Overlap obstruction says two hypotheses admit a uniformly consistent test only if their sets of distributions do not overlap; a tolerant null is such a set, so a level-alpha tolerant test has power above alpha only outside it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
