/**
 * Black-Box Correction Phase Transition -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2606.25743 (2026).
 *
 * @module departments/data-science/concepts/black-box-correction-phase-transition
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 102 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const blackBoxCorrectionPhaseTransition: RosettaConcept = {
  id: "data-science-black-box-correction-phase-transition",
  name: "Black-Box Correction Phase Transition",
  domain: 'data-science',
  description:
    "When a fixed black-box predictor f0 is close to a regression target, a learner with n labeled examples can trust it, paying its squared distance delta^2 from the target, or learn a correction, paying the nonparametric estimation error, of order n^(-2beta/(2beta+d)) in the classical notation for smoothness beta and input dimension d. Which is better depends on whether delta lies below or above a threshold that shrinks as n grows, and because delta is unknown, a data-driven fallback must decide. The paper studies black-box assisted nonparametric regression, with the target f* within an unknown radius delta of f0 in L2(P_X), and gives a finite-sample minimax characterization with a phase transition at delta_c(n) of order n^(-beta/(2beta+d)) and leading risk min{delta^2, n^(-2beta/(2beta+d))} (arXiv 2606.25743, 2026). Its Safe Residual Estimator learns a correction around f0, initializes the residual head at zero and uses holdout selection to revert to f0 when validation data do not support the correction, avoiding negative transfer and matching the leading minimax term up to an additive validation-selection cost. Synthetic experiments verify the predicted phase transition. Distinct from data-science-prediction-powered-inference, which uses black-box predictions for valid inference on a parameter, this concept concerns the prediction risk of correcting the black box itself.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, compute residuals r = y - f0(X) on the training split and fit any scikit-learn regressor, such as KernelRidge, to them. On a holdout split compare mean_squared_error(y_val, f0(X_val)) with the error of f0 plus the fitted correction and keep the lower. In PyTorch, a residual head whose final nn.Linear weights and bias are set with torch.nn.init.zeros_ outputs exactly 0 at first, so f0 plus the head starts at f0.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, wrap the black box as a std::function<double(const Eigen::VectorXd&)> and store the residuals y - f0(x) in an Eigen::VectorXd. A ridge correction solves (Phi^T Phi + lambda I) w = Phi^T r with Eigen's LDLT decomposition, and a holdout pass compares squaredNorm() / m of both prediction errors before returning either the black box or the corrected predictor; w = 0 recovers f0 exactly.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the black box is a function value of type Float -> Float passed into a pure fitting function over a list of (input, residual) pairs. Selection is a pattern match on the two holdout errors that returns either the original function or its sum with the fitted correction, and a property test over seeded random data checks that the chosen predictor's holdout error never exceeds the black box's.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-prediction-powered-inference",
      description: "Both pair a black-box predictor with a small labeled sample; prediction-powered inference uses the labels to rectify inference on a parameter, while this concept uses them to decide whether and how to correct the predictor itself.",
    },
    {
      type: "dependency",
      targetId: "stat-regression",
      description: "The safe residual estimator is a regression of the residuals y - f0(x) on x judged by squared error, so an ordinary regression fit is the inner step whose estimation error sets the correction side of the trade-off.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-doubly-robust-judge-evaluation",
      description: "Both combine an imperfect model with labeled data to limit the damage of its errors; doubly robust estimation corrects the bias of an estimated average, while residual correction repairs predictions pointwise and reverts when unsupported.",
    },
    {
      type: "analogy",
      targetId: "data-science-empirical-bayes-f-g-modeling",
      description: "Both weigh a reference against noisy data: empirical Bayes shrinks each estimate toward a prior learned from parallel problems, and black-box correction keeps the reference predictor unless validation data show the learned residual improves on it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
