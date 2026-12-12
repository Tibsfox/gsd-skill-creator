/**
 * Severity: Probative Test Capacity -- data-science concept (arXiv 18-month scan 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2612.12103 (2026).
 *
 * @module departments/data-science/concepts/severity-probative-test-capacity
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 89 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const severityProbativeTestCapacity: RosettaConcept = {
  id: "data-science-severity-probative-test-capacity",
  name: "Severity: Probative Test Capacity",
  domain: 'data-science',
  description:
    "Severity is a post-data measure of how well a test has probed a specific claim. Assume a statistical model and a test whose statistic measures how well the data fit a hypothesis. A claim passes with high severity when the data agree with it and, were the claim false, the test would with high probability have produced data agreeing with it less well; the severity of the claim is that probability, computed from the test's sampling distribution at the observed result. The resulting warrant is graded and attaches to particular claims, both after a rejection and after a failure to reject. A primer (arXiv 2612.12103, 2026) grounds severity in Popperian falsificationism and modus tollens and in the severity requirements established by Mayo, moves from a priori to post hoc severity assessments, and advances a confidence procedure that evaluates confidence intervals to warrant claims outside the interval and pairs them with power intervals to warrant claims inside it, across parametric and nonparametric distributions. Distinct from hypothesis testing, which reads a p-value against a threshold and names the two error types; severity adds a criterion for which specific claims a result warrants, for rejection and retention alike.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With scipy.stats.norm the one-sided normal-mean case takes a few lines: se = sigma/np.sqrt(n), then after a rejection sev = norm.cdf((xbar - mu1)/se) for the claim mu > mu1, and after a non-rejection sev = norm.sf((xbar - mu1)/se) for mu <= mu1. Evaluating either over np.linspace of mu1 values and plotting with matplotlib gives the severity curve; norm.sf(1.96 - mu1/se) gives the power.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the standard normal distribution function is 0.5*std::erfc(-z/std::sqrt(2.0)) from <cmath>. A small struct holds xbar, sigma and n; member functions return the severity of mu > mu1 and of mu <= mu1 as that function of (xbar - mu1)/se or its negative. Filling a std::vector<double> over a grid of mu1 tabulates the curve, and a bisection finds the mu1 at which severity equals 0.975.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a test result is a record of the observed mean, sigma and sample size, and severity is a pure function from that record and a threshold mu1 to a Float. The normal distribution function is defined once from a series or rational approximation, and List.map over a list of thresholds returns the severity table. The same record always yields the same table, so a reported warrant can be recomputed and checked.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-hypothesis-testing",
      description: "Hypothesis testing supplies the null and alternative hypotheses, the p-value and the two error types; severity reuses the same sampling distribution after the data are in to grade which specific parameter claims the result warrants.",
    },
    {
      type: "dependency",
      targetId: "data-confidence-intervals",
      description: "A one-sided confidence bound is the parameter value at which the claim that the parameter lies beyond it reaches severity equal to the confidence level, which is why interval endpoints can serve to warrant claims about values outside the interval.",
    },
    {
      type: "analogy",
      targetId: "data-science-confidence-distribution-likelihood-combination",
      description: "A confidence distribution reports confidence intervals at every level at once; a severity curve likewise reports, for every threshold value of the parameter, how strongly the observed result warrants the claim that the parameter exceeds it.",
    },
    {
      type: "cross-reference",
      targetId: "log-scientific-reasoning",
      description: "Scientific reasoning teaches the hypothetico-deductive method of deducing predictions and testing them; severity turns its falsificationist demand into a probability that the test would have exposed a false claim.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
