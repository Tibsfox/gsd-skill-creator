/**
 * Calibration Guarantees Not Belief States -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2512.23308 (2025).
 *
 * @module departments/data-science/concepts/calibration-guarantees-not-belief-states
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 118 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const calibrationGuaranteesNotBeliefStates: RosettaConcept = {
  id: "data-science-calibration-guarantees-not-belief-states",
  name: "Calibration Guarantees Not Belief States",
  domain: 'data-science',
  description:
    "A calibration guarantee and a belief state answer different questions. Split conformal prediction assumes only exchangeable data and promises its set covers the next outcome with probability at least 1 - alpha, averaged over calibration and test draws; a belief state is a coherent probability law that can be conditioned on new data, combined across stages and used for expected-loss decisions. The paper argues that conformal prediction is a rank-calibrated descendant of the Fisher-Dempster-Hill fiducial/direct-probability tradition rather than Bayesian conditioning in disguise (arXiv 2512.23308, 2025). Canonical conformal sets can depend on the marginal design P(X) even when P(Y|X) is fixed; any finitely additive sequential extension preserving rank calibration is nonconglomerable, implying countable Dutch-book vulnerabilities; rank-calibrated updates cannot be realized as regular conditionals of any countably additive exchangeable law; and conformal and Bayesian kernels coincide only on a Baire-meagre subset of predictive laws. Rank- and proxy-based reductions are generically Blackwell-deficient relative to full-data experiments, and prediction-powered estimators can be valid as confidence devices while failing to define transportable belief states. Distinct from conformal prediction, which states the finite-sample marginal coverage guarantee, this concept states what that guarantee does not license: reading the set as a posterior or composing it across sequential updates and decisions.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy draws a heteroscedastic sample, computes the split conformal threshold with np.quantile at the finite-sample level, and estimates coverage inside each region of x with boolean masks; changing only the mixing weight of the regions moves the threshold although Y given X is unchanged. A second short script simulates the two-point uniform interval and tabulates its coverage by observed range.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the simulation keeps calibration scores in a std::vector<double>, finds the conformal order statistic with std::nth_element, and draws data with std::mt19937 and std::normal_distribution. Counters keyed by region of x report marginal against conditional coverage, showing a guarantee averaged over the design rather than a conditional probability that holds at each x.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a calibrated set and a belief state can be distinct types: a conformal predictor maps a calibration list to a set-valued function, while a belief type offers conditioning and expectation. The typechecker then refuses to pass a coverage device where a posterior is expected, and a seeded random-number handler makes each coverage simulation reproducible from its content-addressed code.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-conformal-prediction",
      description: "Conformal prediction supplies the finite-sample marginal coverage guarantee under exchangeability; this concept builds on it and shows that the guarantee is a confidence statement that cannot be read as a posterior or composed across stages.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-prediction-powered-inference",
      description: "Prediction-powered inference gives valid intervals from a small labeled sample plus many predictions; the separation result says such bias-corrected estimators can be valid confidence devices without defining belief states that transport across stages or shifts.",
    },
    {
      type: "analogy",
      targetId: "data-science-confidence-distribution-likelihood-combination",
      description: "A confidence distribution resembles a posterior but is built so that its quantiles are confidence limits at every level; like a conformal set it is calibrated by construction rather than obtained by conditioning a joint law.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-single-predictor-conformal-coverage",
      description: "The conformal guarantee averages over the calibration draw, so one fitted predictor has random coverage; both concepts warn against reading a nominal level as a probability statement about the particular set in hand.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
