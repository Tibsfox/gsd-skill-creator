/**
 * Average Accuracy Masks Local Error -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2509.11381 (2025).
 *
 * @module departments/data-science/concepts/average-accuracy-masks-local-error
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 111 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const averageAccuracyMasksLocalError: RosettaConcept = {
  id: "data-science-average-accuracy-masks-local-error",
  name: "Average Accuracy Masks Local Error",
  domain: 'data-science',
  description:
    "An estimate of a function, such as a treatment effect that varies with covariates, can be judged by its integrated mean squared error, the squared error averaged over the covariate distribution, or by its uniform error, the largest error at any covariate value. The two can disagree sharply, because a large error confined to a region of small probability adds little to the average. Tree estimators are exposed to this: each leaf reports a mean of the observations it holds, so a leaf with few observations has high variance. Cattaneo, Klusowski and Yu (arXiv 2509.11381, 2025) establish lower bounds for causal trees built by adaptive recursive partitioning: even in a constant-effect benchmark with randomized treatment assignment, standard CART-type splitting rules can give uniform-norm errors that decrease more slowly than any power of the sample size, because greedy partitioning selects highly imbalanced splits with nonvanishing probability. Sample splitting (honesty) does not remove this, yet the estimators can have small integrated mean squared error. Distinct from sub-Gaussian confidence interval limits, which mark where a sub-Gaussian confidence interval for one mean cannot be constructed under heavy tails, this concept separates average from worst-case accuracy for an estimated function.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, simulate a constant effect with randomized treatment, form the transformed outcome Y(W-p)/(p(1-p)), whose conditional mean is the effect, and fit scikit-learn's DecisionTreeRegressor to it. On a fine covariate grid, np.mean of squared errors gives the integrated MSE and np.max of absolute errors the uniform error, while np.bincount(tree.apply(X)) exposes the tiny leaves behind the maximum.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, store covariates, treatment flags and outcomes as std::vector columns, sort indices once with std::sort, and scan cut points with prefix sums so each split's difference-in-means criterion costs O(1); recursion builds the tree as a vector of node structs. Evaluating the fit on a covariate grid gives integrated MSE as an average and uniform error as std::max_element over the absolute errors.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison, a tree can be an algebraic data type, a Leaf holding an effect estimate and its observation count or a Node holding a cut point and two subtrees, and fitting is a pure recursive function over a list of observations. Folding over a covariate grid gives integrated squared error as an average and uniform error as a maximum, and a helper that lists leaf counts exposes the tiny terminal nodes.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-sub-gaussian-confidence-interval-limits",
      description: "Sub-Gaussian interval limits mark where a variance-adaptive confidence interval of sub-Gaussian length for a single mean can no longer be constructed under heavy tails; this concept finds a different failure, an estimated effect function that is accurate on average but not uniformly.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-claim-design-guarantee-alignment",
      description: "Claim-design-guarantee alignment requires a method's formal guarantee to match the claim made; a small integrated mean squared error licenses claims about average accuracy, not about the effect at any particular covariate profile.",
    },
    {
      type: "analogy",
      targetId: "data-science-selective-inference-pvalue-fission",
      description: "Honest trees split the sample so one part chooses the partition and the other estimates leaf effects, the separation of selection from inference that p-value fission refines; here it removes selection effects but cannot enlarge a tiny leaf.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-target-trial-estimand-specification",
      description: "Target trial specification makes the causal estimand precise; when the estimand is an individualized effect function, the error norm used to judge its estimate, averaged or worst-case, also has to be specified.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
