/**
 * Debiased Inference Multiple Measurements -- data-science concept (August-2026 arXiv scan, Statistical Inference wing).
 *
 * Source: arXiv:2608.18294 (2026).
 *
 * @module departments/data-science/concepts/debiased-inference-multiple-measurements
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 48 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const debiasedInferenceMultipleMeasurements: RosettaConcept = {
  id: "data-science-debiased-inference-multiple-measurements",
  name: "Debiased Inference Multiple Measurements",
  domain: 'data-science',
  description:
    "Several error-prone measurements of one hidden label can calibrate each other without an answer key. Assume every unit has a latent true label and at least three measurements whose errors are independent given that label. The joint table of the measurements is then a mixture of rank-one tables, one per label value, and its tensor (CP) decomposition is generically unique up to relabeling, so the label prevalence and each measurement's misclassification rates are identified. Naoki Egami and Sooahn Shin propose debiased inference with multiple imperfect measurements (DMM), which combines multiple error-prone AI measurements to enable valid downstream inference without gold-standard labels (arXiv 2608.18294, 2026). DMM assumes independence conditional on the latent true label and observed unit-level features, lets unknown misclassification rates vary across annotation methods and across units, and is proved consistent and asymptotically normal, with diagnostics for the conditional independence assumption. The abstract warns that ignoring prediction errors leads to substantial bias and invalid confidence intervals even if AI measurement accuracy is high, e.g., above 90%. Distinct from prediction-powered inference, which debiases machine predictions using a gold-standard labeled sample, this identifies the error rates from the measurements' own pattern of disagreement.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In NumPy, three binary annotation columns m1, m2, m3 become a 2x2x2 joint-frequency tensor: T = np.bincount(4*m1 + 2*m2 + m3, minlength=8).reshape(2, 2, 2) / n. tensorly.decomposition.non_negative_parafac(T, rank=2) factors it into two rank-one terms; rescaling each factor column to sum to one leaves a class prevalence and per-annotator error rates, which a short script compares with the simulated truth.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the observed table is a std::array of eight counts indexed by the three annotation bits. An EM loop for the two-class latent model keeps a prevalence and per-annotator rates: the E-step computes each pattern's posterior probability of the positive class, and the M-step re-estimates prevalence and rates from those weights. Iterating until the log-likelihood stops rising prints error rates without reading one gold label.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the annotation table is a pure value, a Map from a tuple of three Booleans to a Nat count, and the moment estimator is a pure function from that map to a record of prevalence and error rates: a fold accumulates marginal, pairwise and triple frequencies, then Float arithmetic solves for the latent parameters. Simulated annotators draw through a Random ability, so a seeded handler makes each check reproducible.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-prediction-powered-inference",
      description: "Prediction-powered inference removes prediction bias with a rectifier measured on a gold-standard labeled sample; multiple-measurement debiasing pursues the same goal with no gold labels by assuming conditionally independent measurement errors instead.",
    },
    {
      type: "dependency",
      targetId: "data-science-d-separation",
      description: "The identifying assumption is a conditional independence that d-separation reads off a graph: when measurements are linked only through the latent label and observed features, conditioning on those two blocks every path between measurements.",
    },
    {
      type: "dependency",
      targetId: "stat-conditional-probability",
      description: "Misclassification rates are conditional probabilities of each reported label given the true one, and Bayes' theorem turns the estimated rates and prevalence into a posterior over each unit's latent label.",
    },
    {
      type: "analogy",
      targetId: "agent-correlated-failure-reliability-composition",
      description: "Both hinge on conditional independence among components: reliability bounds over-credit redundant agents that share a model, and annotators that share errors break the assumption that identifies misclassification rates here.",
    },
    {
      type: "analogy",
      targetId: "data-science-imperfect-detection-occurrence-models",
      description: "Error-prone measurements of a hidden label, calibrating each other without an answer key, have a species-survey parallel in imperfect detection occurrence models: without false positives, one site visit identifies only the product of occupancy and detection probability, while repeat visits separate them.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-repeated-judgment-intraclass-correlation",
      description: "Debiased inference with multiple measurements checks conditional independence with diagnostics; repeated judgment intraclass correlation finds such independence failing when one language model rates an item repeatedly: on a balanced split, ten ratings carried the information of only 1.07 to 1.81 independent ones.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
