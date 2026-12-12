/**
 * Selective Inference P-Value Fission -- data-science concept (November-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2611.07459 (2026).
 *
 * @module departments/data-science/concepts/selective-inference-pvalue-fission
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 72 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const selectiveInferencePvalueFission: RosettaConcept = {
  id: "data-science-selective-inference-pvalue-fission",
  name: "Selective Inference P-Value Fission",
  domain: 'data-science',
  description:
    "Selective inference asks for error guarantees that hold conditional on a hypothesis having been chosen by looking at the data. A p-value is uniform on (0, 1) under its null, but among p-values kept because they were small it no longer is, so reusing it after selection overstates the evidence: the file drawer problem and the winner's curse. The remedy is to separate the information used to select from the information used to infer, by conditioning on the selection event or by splitting the data with auxiliary randomization, as data thinning and data fission do. Perry and Witten (arXiv 2611.07459, 2026) give a simple procedure that decomposes a p-value into two components, one for inference and one for selection, that are independent under the null hypothesis, and develop tests that control the Type 1 error rate conditional on selection using only the p-values, not the full data, with confidence intervals that attain the nominal conditional coverage; in those problems and sequential testing they show theoretical and empirical advantages over existing randomized and non-randomized approaches. Distinct from multiple testing, which controls an error rate across a whole family of p-values, this keeps each selected test and interval valid given that it was selected.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With scipy.stats.norm, turn each one-sided p-value into z = norm.isf(p), draw w = rng.standard_normal(z.shape), and form z1 = (z + w)/np.sqrt(2) and z2 = (z - w)/np.sqrt(2); under the null norm.sf(z1) and norm.sf(z2) are independent uniforms. Select with a boolean mask on the first, test the second, and check by simulation that the rejection rate among selected nulls stays near alpha. This Gaussian split is a standard illustration.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds the p-values in a std::vector<double> and draws the auxiliary noise from std::normal_distribution with a seeded std::mt19937_64, because the randomization is part of the procedure and must be reproducible. A normal quantile routine such as boost::math::quantile maps each p to a z-score; std::partition moves the selected hypotheses to the front, and only their inference components are compared with alpha.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the split is a function from a p-value and a noise draw to a pair (selection, inference), with the noise requested through a random-number ability so the pure core can be tested under a fixed-seed handler. Selection is a List.filter on the first component and the test reads only the second; giving the two components distinct types stops code from reusing the selection part for inference by accident.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "stat-multiple-testing",
      description: "Multiple testing corrections control an error rate such as the family-wise error rate over all hypotheses tested; p-value fission instead guarantees the error rate of each test conditional on that hypothesis having been selected.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-local-false-discovery-rate",
      description: "The local false discovery rate handles many tests by modelling all test statistics with a two-groups mixture; p-value fission needs no mixture model and corrects each selected p-value through a component independent of selection under the null.",
    },
    {
      type: "dependency",
      targetId: "data-hypothesis-testing",
      description: "The construction rests on the basic property of a p-value from hypothesis testing, uniformity under the null, which selection destroys and which the inference component restores conditional on selection.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-sequential-testing-by-betting",
      description: "Both keep a test valid when what gets reported depends on the data already seen: betting uses a test martingale valid at any stopping time, fission an inference component independent of the selection component under the null.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-post-bandit-sample-mean-bias",
      description: "Selective inference separates the information used to select a hypothesis from that used to infer; post-bandit sample mean bias concerns data collected adaptively, where an arm's pull count reacts to its earlier rewards, so fixed-sample intervals and Z-tests can miss nominal coverage.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
