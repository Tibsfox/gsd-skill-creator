/**
 * Stochastic Behavioral Predictive Control try-session (July-2026 arXiv).
 *
 * @module departments/adaptive-systems/try-sessions/stochastic-behavioral-predictive-control
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const stochasticBehavioralPredictiveControlSession: TrySessionDefinition = {
  id: "adaptive-systems-stochastic-behavioral-predictive-control-first-steps",
  title: "Stochastic Behavioral Predictive Control: Predict by Conditioning, Then Optimize",
  description:
    "Work a one-step and a two-step forecast from a trajectory covariance by hand, turn the forecast into a convex control problem, and see where finite data makes a controller optimistic. The scalar system used here is a textbook toy, not an example from the paper.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with the smallest case. A past output p and a future output f are zero-mean and jointly Gaussian with Var(p) = 2, Var(f) = 2 and Cov(p, f) = 1. You measure p = 2. Compute the conditional mean and the conditional variance of f.",
      expectedOutcome:
        "The conditional mean is (1/2)(2) = 1 and the conditional variance is 2 - (1)(1)/2 = 1.5. No model equation was needed: the covariance of the pair plus the measured part fixed both the forecast and its uncertainty.",
      hint: "For a zero-mean Gaussian pair, E[f | p] = (Cov(p, f)/Var(p)) p and Var(f | p) = Var(f) - Cov(p, f)^2/Var(p).",
      conceptsExplored: ["adaptive-systems-stochastic-behavioral-predictive-control","data-normal-distribution"],
    },
    {
      instruction:
        "Add an input. Windows w = (y0, u0, y1), holding the current output, the current input and the next output, are zero-mean Gaussian with covariance rows (2, 0, 1), (0, 1, 1), (1, 1, 2). Condition y1 on the known part (y0, u0) = (2, 1): compute the gain row, the predicted mean and the predicted variance.",
      expectedOutcome:
        "The known block is diag(2, 1), so the gain is (1/2, 1/1) = (0.5, 1). The predicted mean is 0.5(2) + 1(1) = 2 and the predicted variance is 2 - (0.5(1) + 1(1)) = 0.5. Knowing the input cut the variance from 1.5 to 0.5, and the covariance of trajectory windows did the work of a model.",
      hint: "Gain = (cross-covariance row) times (inverse of the known block); the known block is diagonal, so invert entry by entry. Variance = Var(y1) minus gain times the cross-covariance column.",
      conceptsExplored: ["adaptive-systems-stochastic-behavioral-predictive-control","stat-regression"],
    },
    {
      instruction:
        "Turn the predictor into a controller. With y0 = 2 measured, choose the input u0 to minimize the expected cost E[(y1 - 3)^2] + u0^2, using the predicted mean 1 + u0 and the predicted variance 0.5 from the gain you found.",
      expectedOutcome:
        "The expected cost is (u0 - 2)^2 + 0.5 + u0^2, a convex quadratic in u0. Setting the derivative 2(u0 - 2) + 2 u0 to zero gives u0 = 1, a predicted mean of 2 and an expected cost of 1 + 0.5 + 1 = 2.5. The variance 0.5 is a constant here, so a controller using only the mean prediction would pick the same input.",
      hint: "E[(y1 - 3)^2] = (mean - 3)^2 + variance. The mean is affine in u0, which is what keeps the problem convex.",
      conceptsExplored: ["adaptive-systems-stochastic-behavioral-predictive-control"],
    },
    {
      instruction:
        "Extend the horizon to two steps by applying the gain (0.5, 1) twice. Write the error in the forecast of y2 in terms of the one-step errors e0 and e1, independent and each of variance 0.5. Compare its variance when u1 is fixed in advance (feedforward) with the policy u1 = v + k e0, which reacts to the first error once y1 has been measured.",
      expectedOutcome:
        "Feedforward: the error is 0.5 e0 + e1 with variance 0.25(0.5) + 0.5 = 0.625. With u1 = v + k e0 the error is (0.5 + k) e0 + e1 with variance 0.5(0.5 + k)^2 + 0.5, smallest at k = -0.5 where it equals 0.5. The outputs stay affine in (v, k), so the expected quadratic cost is still convex in the policy parameters.",
      hint: "y2 = 0.5 y1 + u1 + e1 and y1 = (its predicted mean) + e0. Collect the terms that multiply e0.",
      conceptsExplored: ["adaptive-systems-stochastic-behavioral-predictive-control"],
    },
    {
      instruction:
        "Now admit that the covariance is estimated. Suppose the gain was fitted from N independent recorded windows. By the least-squares prediction-variance formula, the extra variance caused by gain error at the point (y0, u0) is about 0.5 (y0^2/2 + u0^2)/N for large N. Evaluate it at (2, 1) for N = 50 and for N = 5000, and add the noise floor of 0.5.",
      expectedOutcome:
        "At (2, 1) the bracket is 4/2 + 1 = 3, so the extra variance is about 1.5/N: about 0.03 for N = 50 (total about 0.53) and about 0.0003 for N = 5000 (total about 0.5003). The 0.5 floor is aleatoric and does not shrink with more data; the 1.5/N term is epistemic and does.",
      hint: "Least squares gives prediction variance sigma^2 (1 + x' (X'X)^-1 x), and X'X is close to N times the known block diag(2, 1) when N is large.",
      conceptsExplored: ["adaptive-systems-stochastic-behavioral-predictive-control","data-science-epistemic-aleatoric-uncertainty","stat-regression"],
    },
    {
      instruction:
        "Check the estimate in code. Draw y0 with variance 2, u0 with variance 1 and noise e with variance 0.5, all independent zero-mean Gaussians, and set y1 = 0.5 y0 + u0 + e. Collect N = 50 windows, form the sample covariance with np.cov, and compute the gain. Repeat 1000 times and measure the spread of the two gain entries.",
      expectedOutcome:
        "The fitted gains scatter around (0.5, 1) with standard deviations of roughly 0.07 and 0.1, close to sqrt(0.25/50) and sqrt(0.5/50). No single data set of 50 windows returns the exact gain, so a forecast built from it carries error beyond the noise floor.",
      hint: "Stack the windows as rows and call np.cov(W, rowvar=False). The gain is the cross-covariance row times the inverse of the top-left 2 by 2 block.",
      conceptsExplored: ["adaptive-systems-stochastic-behavioral-predictive-control","data-science-epistemic-aleatoric-uncertainty"],
    },
    {
      instruction:
        "Compare two candidate inputs at y0 = 2 with N = 50: u0 = 1 and u0 = 3. Compute the epistemic term 0.5 (2 + u0^2)/N for each. Then say what a controller that scores candidates by the mean prediction alone gets wrong, and relate this to what the paper reports about subspace predictive control and data-enabled predictive control.",
      expectedOutcome:
        "The epistemic term is about 0.5(3)/50 = 0.03 at u0 = 1 and 0.5(11)/50 = 0.11 at u0 = 3: it grows with the size of the action, so ignoring it flatters aggressive inputs. The paper (arXiv 2607.15949, 2026) recovers subspace predictive control when only the mean prediction is used, shows that data-enabled predictive control accounts for prediction uncertainty in an optimistic fashion, and derives a finite-sample confidence bound covering aleatoric and epistemic uncertainty that feeds a robust control method with a tractable convex upper bound.",
      hint: "At y0 = 2 the term y0^2/2 equals 2, so only the u0^2 part changes between the two candidates.",
      conceptsExplored: ["adaptive-systems-stochastic-behavioral-predictive-control","data-science-epistemic-aleatoric-uncertainty"],
    },
  ],
};
