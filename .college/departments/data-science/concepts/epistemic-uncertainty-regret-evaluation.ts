/**
 * Epistemic Uncertainty Regret Evaluation -- data-science concept (arXiv 18-month scan 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2607.14817 (2026).
 *
 * @module departments/data-science/concepts/epistemic-uncertainty-regret-evaluation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 86 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const epistemicUncertaintyRegretEvaluation: RosettaConcept = {
  id: "data-science-epistemic-uncertainty-regret-evaluation",
  name: "Epistemic Uncertainty Regret Evaluation",
  domain: 'data-science',
  description:
    "The regret of a predictor at an input is its excess expected error over the Bayes-optimal predictor: the part of the risk that better knowledge could remove, while the remainder is aleatoric. Given a predictor, a loss and an uncertainty score, what the score is meant to estimate fixes how it should be judged. Evaluating Epistemic Uncertainty: Beyond OOD Detection and Active Learning (arXiv 2607.14817, 2026) observes that common epistemic scores, such as mutual information or the variance of the predictions, estimate the regret, and evaluates them by their ability to identify regret. Benchmarking against out-of-distribution detection, active learning and selective prediction on datasets with repeated human labels reveals that the tasks rank the methods differently, including pairwise rank inversions. Formulating selective prediction as a constrained optimization over coverage, expected risk, and regret, the authors prove that the optimal score is a convex combination of the ground-truth aleatoric and epistemic uncertainties, so that selective prediction and the regret task are the two endpoints of one family of tasks. Distinct from decision-induced uncertainty measures, which derive an uncertainty measure from a decision problem; this concept concerns how an estimate of epistemic uncertainty is evaluated, and shows that the verdict depends on the downstream task.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, hold ensemble predictions as an array of shape (members, inputs, classes). Mutual information is the entropy of the mean prediction minus the mean member entropy; the variance score is np.var over the member axis. With repeated human labels, estimate the label distribution per input, compute the regret of the mean prediction under a proper loss, and rank-correlate each score with it using scipy.stats.spearmanr.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ store per-input records in a std::vector of structs holding the score, the estimated risk and the estimated regret. std::sort by score, then one pass with running sums yields the risk-coverage curve and the regret retained at each coverage. Running the same loop with the score replaced by w*aleatoric + (1-w)*epistemic for several w shows the ordering of inputs change with the weight.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the evaluation is a pure function from a list of (score, risk, regret) triples to a curve: sort by score, then take running means over the prefixes. Each task, regret identification or selective prediction, is a separate function with its own name and content hash, so a reported ranking of uncertainty methods can cite the exact task definition it was computed under.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-decision-induced-uncertainty-measures",
      description: "Decision-induced measures define the uncertainty of a distribution as the smallest expected loss attainable in a decision problem; regret evaluation asks how an estimate of the epistemic part should be scored, and finds the answer is task-dependent.",
    },
    {
      type: "dependency",
      targetId: "data-science-epistemic-aleatoric-uncertainty",
      description: "The split of predictive uncertainty into an aleatoric and an epistemic term is the starting point; regret evaluation identifies the epistemic term with excess risk over the Bayes-optimal predictor and tests estimators against it.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-prediction-calibration",
      description: "Calibration checks stated probabilities against observed outcome frequencies; regret evaluation checks an uncertainty score against excess risk, which needs an estimate of the true label distribution such as repeated labels.",
    },
    {
      type: "analogy",
      targetId: "data-science-benchmark-convergent-discriminant-validity",
      description: "Both ask whether a measurement tracks the concept it is named for: convergent and discriminant validity test it through correlations among instruments, regret evaluation by comparing tasks that claim to grade epistemic uncertainty.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
