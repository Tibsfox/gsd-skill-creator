/**
 * Conditional Mean Barrier -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2605.28076 (2026).
 *
 * @module departments/data-science/concepts/conditional-mean-barrier
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 108 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const conditionalMeanBarrier: RosettaConcept = {
  id: "data-science-conditional-mean-barrier",
  name: "Conditional Mean Barrier",
  domain: 'data-science',
  description:
    "Assume a target Y that keeps a spread of values given inputs X, because coarse graining or partial observation made the task one-to-many. Under squared loss the best predictor is the conditional mean E[Y|X], whose expected loss, the conditional variance, no point prediction can reduce; a surrogate trained this way learns that well-defined object and loses the conditional spread. The paper formulates this limit as the conditional-mean barrier and develops a diagnostic framework for fitted scientific machine-learning surrogates combining residual-feature orthogonality and effect-size diagnostics to distinguish deterministic underfitting from irreducible conditional variability (arXiv 2605.28076, 2026). Stochastic outputs do not by themselves overcome the barrier, because paired squared loss penalizes model variance and drives the predictor back to the conditional mean; when residual variability matters, the loss must score richer features of the conditional law. Studies on a controlled two-branch law and a two-scale Lorenz-96 closure problem show how deterministic closures can suppress collective fluctuation statistics in rollout and how a minimal likelihood-based stochastic-scale model can recover substantially more variability. Distinct from splitting predictive variance into aleatoric and epistemic parts, this concept shows the training loss decides whether aleatoric spread survives.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, numpy simulates a two-branch law (y equals x plus or minus 1), sklearn LinearRegression fits the conditional mean, and np.corrcoef of the residuals against features such as x, x**2 and np.sin(6*x) checks orthogonality, while residual variance over np.var(y) gives the effect size. A torch model with a mean head and a positive variance head trained with torch.nn.GaussianNLLLoss recovers the spread that MSELoss removes.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, Eigen's colPivHouseholderQr solves the least-squares fit of a linear surrogate, the conditional-mean estimate; a loop accumulates residual-feature covariances in double and the residual-to-total variance ratio. Replacing squared error by a Gaussian negative log-likelihood with a mean and a log-variance per input, updated by plain gradient steps, shows the predicted variance rising to the conditional variance.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison, a surrogate is a pure function and a loss is a function from prediction and outcome to Float, so a squared loss and a Gaussian negative log-likelihood can be swapped inside one training fold over a List of (x, y) pairs. A test checks the algebra behind the barrier by enumerating the four equally likely outcome-prediction pairs: the mean prediction 0 scores 1, and a random plus-or-minus-1 prediction scores 2.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-epistemic-aleatoric-uncertainty",
      description: "Builds on the law of total variance: the aleatoric term, the expected conditional variance of Y, is exactly the expected squared loss of the conditional mean, the spread a squared-loss surrogate cannot represent.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-forced-response-emulator-validation",
      description: "Both diagnose learned surrogates of dynamical systems: forced-response validation catches an emulator that matches stationary statistics but misreads perturbations, while the barrier explains a closure that suppresses fluctuation statistics in rollout.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-decision-induced-uncertainty-measures",
      description: "Under squared loss the smallest attainable expected loss of a distribution is its variance, so the decision-induced uncertainty of the conditional law is exactly the residual floor a conditional-mean surrogate leaves unexplained.",
    },
    {
      type: "dependency",
      targetId: "stat-regression",
      description: "Least-squares regression estimates the conditional mean; the barrier explains why, once residuals are orthogonal to every feature, the remaining residual variance is conditional variability the regression cannot reproduce, not error it can fix.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
