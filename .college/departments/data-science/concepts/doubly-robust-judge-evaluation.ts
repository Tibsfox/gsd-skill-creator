/**
 * Doubly Robust Judge Evaluation -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2509.22957 (2025).
 *
 * @module departments/data-science/concepts/doubly-robust-judge-evaluation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 98 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const doublyRobustJudgeEvaluation: RosettaConcept = {
  id: "data-science-doubly-robust-judge-evaluation",
  name: "Doubly Robust Judge Evaluation",
  domain: 'data-science',
  description:
    "A doubly robust estimator of a target-population mean combines two working models: an outcome model that predicts outcomes from observed features, and a weighting model that corrects for how units entered the labeled sample. It averages the outcome model's predictions over the target, adds a weighted average of labeled residuals, and stays consistent if either model is right, provided selection depends only on observed features and every target unit could have been labeled. The cited work (arXiv 2509.22957, 2025) applies this to the external validity of generative-AI evaluations, where the source sample of human raters and system outputs differs from the deployment distribution. It uses persona ratings, produced by prompting an LLM-as-a-judge to behave as a human rater with specific sociodemographic characteristics, and shows valid system quality estimates when either a model predicting human ratings from persona ratings or a reweighting model correcting the sampling bias is of sufficient quality. Distinct from prediction-powered inference, which corrects model predictions with labeled data drawn from the same distribution as the target, this concept handles a selection-biased labeled sample and stays valid if either of its two models is adequate.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, scikit-learn covers both models: a regressor of human rating on persona ratings and item features fitted to the labeled source rows, and a classifier of target versus source membership whose odds, times the source-to-target size ratio, give weights. The estimate is the mean prediction over target items plus the weighted mean residual on labeled rows, with a bootstrap for its interval.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ suits a streaming evaluator: labeled source rows sit in a std::vector of structs {features, persona score, human rating, weight}, the fitted outcome model is applied through a std::function, and one pass accumulates the target mean of predictions and the weighted residual sum in long double. A second pass gives each summand's variance; adding each variance divided by its sample size approximates the squared standard error.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the two working models are ordinary functions passed to one estimator, so replacing a misspecified outcome model or weight model is a change of argument while everything else stays hashed and cached. A property test that breaks one model at a time on simulated strata and checks that the estimate stays at the true target mean states the double robustness guarantee as executable code.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-prediction-powered-inference",
      description: "Prediction-powered inference adds the labeled mean residual to the mean prediction; the doubly robust estimator weights those residuals by the sampling correction and reduces to that form when labeled and target distributions match.",
    },
    {
      type: "dependency",
      targetId: "data-sampling-bias",
      description: "Sampling bias is the problem this estimator repairs: a lab sample of raters and outputs that differs systematically from deployment, corrected by reweighting, by an outcome model, or by both together.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-causal-density-ratio",
      description: "The weighting arm of a doubly robust estimator is a density ratio between the target and source distributions, the same kind of object the causal density ratio studies between observational and interventional laws.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-induced-distribution-evaluation-estimands",
      description: "Both insist that an evaluation score is a mean over a stated target distribution, so an estimate taken from a differently sampled population answers a different question unless it is corrected.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
