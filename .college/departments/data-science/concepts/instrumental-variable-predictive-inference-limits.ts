/**
 * Instrumental Variable Predictive Inference Limits -- data-science concept (October-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2610.35605 (2026).
 *
 * @module departments/data-science/concepts/instrumental-variable-predictive-inference-limits
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 65 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const instrumentalVariablePredictiveInferenceLimits: RosettaConcept = {
  id: "data-science-instrumental-variable-predictive-inference-limits",
  name: "Instrumental Variable Predictive Inference Limits",
  domain: 'data-science',
  description:
    "Distribution-free predictive inference asks for a set that contains an unseen outcome with a stated probability, assuming nothing about the data distribution beyond how outcomes come to be observed. When outcomes are missing completely at random, conformal prediction is valid; when they are missing at random, weighted conformal prediction is valid; when they are missing not at random, inference is generally not possible without additional assumptions. The cited paper stays within the distribution-free framework but adds an instrumental variable, and establishes that the possibility of predictive inference is characterized by a parameter the authors refer to as the identification index (arXiv 2610.35605, 2026). When the index is not sufficiently large, any distribution-free approach fails to provide informative inference; when it is sufficiently large, a practical method built on sharp instrumental-variable bounds for the quantiles of the missing outcome achieves informative inference, with a double robustness property in the coverage guarantee. Distinct from the existing conformal prediction concept, which earns finite-sample coverage from exchangeability of fully observed calibration outcomes, this concept marks where that guarantee stops under informative missingness and when an instrument makes informative sets possible again.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy keep outcomes in an array with np.nan for missing values and a boolean mask r. Missing completely at random: np.quantile of the observed calibration errors gives the split conformal half-width. Missing at random: the same quantile with weights from a sklearn LogisticRegression for r. Missing not at random: a script can only compute worst-case quantile bounds per instrument level, reporting np.inf when none is finite.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ store outcomes as std::vector<std::optional<double>> so missingness is in the type, with a parallel vector of instrument levels. Under the textbook assumption that the instrument does not change the outcome, a program computes each level's observation rate, takes the order statistic at level q divided by that rate with std::nth_element, and returns an infinite bound from std::numeric_limits when the ratio exceeds one.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a possibly missing outcome is an Optional Float and a bound is a sum type with cases Finite Float and Unbounded. Each rung of the missingness ladder is a pure function from a list of (instrument, Optional Float) pairs to a bound. Pattern matching makes every caller handle Unbounded, the uninformative answer, and content-addressed definitions tie each reported bound to the exact rule that produced it.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-conformal-prediction",
      description: "Split conformal prediction earns finite-sample coverage from exchangeability of observed calibration scores; this concept begins where outcomes are missing not at random and that exchangeability is no longer available.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-invalid-instrument-plurality-identification",
      description: "Both rely on an instrumental variable, but there the instrument identifies a causal effect when treatment and outcome share unmeasured causes, while here it serves predictive coverage for an outcome that is missing not at random.",
    },
    {
      type: "analogy",
      targetId: "data-science-dynamic-treatment-regime-sharp-bounds",
      description: "Both are partial-identification concepts built on sharp bounds: that one bounds the value of a dynamic treatment regime, a causal quantity, and this one bounds the quantiles of a missing outcome for prediction.",
    },
    {
      type: "analogy",
      targetId: "data-science-sub-gaussian-confidence-interval-limits",
      description: "Both pair a guarantee with a stated limit governed by one parameter: there a parameter capturing the effective sample size available for uncertainty quantification, here the identification index.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
