/**
 * Conformal Set-Size Information -- data-science concept (Q4-2026 arXiv picks scan, Statistical Inference wing).
 *
 * Source: arXiv:2610.08785 (2026).
 *
 * @module departments/data-science/concepts/conformal-set-size-information
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 81 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const conformalSetSizeInformation: RosettaConcept = {
  id: "data-science-conformal-set-size-information",
  name: "Conformal Set-Size Information",
  domain: 'data-science',
  description:
    "A conformal prediction set at miscoverage level alpha contains the true label with probability at least 1 - alpha under exchangeability, and its size is commonly read as uncertainty, since fewer labels are needed when the model knows more. The idea is that the shrinkage of the set when information such as a new feature is added is an information gain. The cited paper (arXiv 2610.08785, 2026) grounds this in a decision-theoretic generalization of entropy tailored to set-valued prediction, a family of generalized information measures built from the size and coverage of conformal sets. Shannon mutual information admits an exact integral representation in terms of these measures. In standard classification settings, the reduction in conformal set size from additional information is sandwiched between calibration-dependent members of the family and obeys a data processing inequality, both up to finite-sample calibration and model error terms. The theory is validated across 11 classification settings, and set-size reduction and Shannon mutual information can rank features differently in a greedy feature selection experiment. Distinct from conformal prediction, which guarantees only that the set covers the label, this concept reads the change in set size as a measure of what added information is worth.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy turns a classifier's predicted probabilities into conformal sets: the calibration score is one minus the probability of the true class, q is np.quantile of those scores at level ceil((n+1)(1-alpha))/n with method='higher', and each set keeps labels whose probability is at least 1 - q. Mean set size with and without a feature, set beside sklearn's mutual_info_classif, ranks features both ways.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, each test example's label set is a std::vector<bool> mask over classes, built by thresholding a probability row against the calibrated quantile, which std::nth_element finds on the calibration scores without a full sort. std::count gives set sizes, and an entropy routine over a joint count table stored as nested std::vector<double> gives a plug-in mutual information to set beside the mean set-size reduction.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison, a prediction set is a Set Nat of class indices returned by a pure function from a probability list and a threshold, so the same calibration always yields the same sets. Mean set size before and after adding a feature is a fold over test examples, and a Map of joint label-feature counts feeds a plug-in mutual information function, compared with the size reduction in a test> watch expression.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-conformal-prediction",
      description: "Builds on split conformal prediction sets and their finite-sample coverage; that concept guarantees coverage at a fixed level, while this one compares set sizes with and without added information.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-decision-induced-uncertainty-measures",
      description: "Both derive uncertainty from a decision problem: decision-induced measures take the smallest expected loss over a general set of acts, while set-size information rests on a decision-theoretic generalization of entropy tailored to set-valued prediction, built from the size and coverage of prediction sets.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-epistemic-aleatoric-uncertainty",
      description: "Set size mixes reducible and irreducible uncertainty; the reduction from added information measures only the part that information removes, which connects it to the reducible share the decomposition isolates.",
    },
    {
      type: "analogy",
      targetId: "data-science-bayesian-optimal-experimental-design",
      description: "Optimal experimental design ranks experiments by expected information gain, a mutual information; set-size reduction ranks features in the same greedy way but by coverage-based shrinkage, and the two rankings can differ.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-transductive-conformal-efficiency-bound",
      description: "Conformal set-size information values added information by how much a conformal set shrinks; the transductive conformal efficiency bound shows that a joint set over many uncertain outcomes must grow exponentially, at a rate proportional to conditional entropy.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
