/**
 * Black-Box Correction Phase Transition try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/black-box-correction-phase-transition
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const blackBoxCorrectionPhaseTransitionSession: TrySessionDefinition = {
  id: "data-science-black-box-correction-phase-transition-first-steps",
  title: "When to Correct a Black Box: A Phase Transition in Sample Size",
  description:
    "Start from a one-number warm-up, move to nonparametric rates, locate the threshold below which a black-box predictor should be left alone, and finish with the zero-initialized, holdout-guarded residual correction the cited paper analyzes.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Warm up with one number. You must estimate a mean mu from n = 25 observations with standard deviation 1, and a black box offers the guess m0, off by delta. Compare the squared error of using m0, delta^2, with the mean squared error of the sample mean, 1/25, for delta = 0.1 and delta = 0.3, and find the delta at which they tie.",
      expectedOutcome:
        "The sample mean has risk 0.04. At delta = 0.1 the guess has risk 0.01, four times smaller; at delta = 0.3 it has risk 0.09, 2.25 times larger. They tie at delta = 0.2 = 1/sqrt(25). The better of the two has risk min{delta^2, 1/n}, so the distance up to which the guess should be trusted shrinks like 1/sqrt(n).",
      hint: "The variance of a sample mean is sigma^2/n; a fixed guess has no variance, only bias.",
      conceptsExplored: ["data-science-black-box-correction-phase-transition"],
    },
    {
      instruction:
        "Move to a whole function. In the classical theory, learning a regression function of smoothness beta in d input dimensions from n labels has squared error of order n^(-2beta/(2beta+d)). Taking constants as 1, with beta = 2 and d = 1, compute this rate and its square root, the threshold delta_c(n) = n^(-beta/(2beta+d)), for n = 100 and n = 10,000.",
      expectedOutcome:
        "The rate is n^(-0.8): about 0.0251 at n = 100 and about 0.00063 at n = 10,000. The threshold is n^(-0.4): about 0.158 at n = 100 and about 0.0251 at n = 10,000. A hundredfold increase in labels cuts the threshold by a factor of about 6.3.",
      hint: "n^(-0.8) = 10^(-0.8 log10 n), so for n = 100 it is 10^(-1.6), and for n = 10,000 it is 10^(-3.2).",
      conceptsExplored: ["data-science-black-box-correction-phase-transition","stat-regression"],
    },
    {
      instruction:
        "Apply the comparison to a black box at RMS distance delta = 0.1 from the target, so delta^2 = 0.01. Decide, to leading order with constants taken as 1, whether to trust it or correct it at n = 100 and at n = 10,000, and find the n at which the two risks tie.",
      expectedOutcome:
        "At n = 100, 0.01 is below 0.0251, so the black box alone is better; at n = 10,000, 0.01 is far above 0.00063, so learning a correction pays. The tie is where 0.1 = n^(-0.4), that is n = 0.1^(-2.5), about 316 labels. The same black box should be trusted or corrected depending only on how many labels you hold: that is the phase transition.",
      hint: "Solve n^(-0.4) = delta for n: n = delta^(-2.5).",
      conceptsExplored: ["data-science-black-box-correction-phase-transition"],
    },
    {
      instruction:
        "Build the correction as a residual. Regress r_i = y_i - f0(x_i) on x_i and predict with f0 + g_hat. Explain what initializing the residual head at zero buys: what is the predictor before any training step, and how large is the function the correction has to learn when delta is small?",
      expectedOutcome:
        "With the head at zero, g_hat is identically 0 and the predictor equals f0 before training, so training starts from the black box. The correction targets f* - f0, whose L2(P_X) norm is delta, so a small delta means a small function to learn rather than the whole regression function.",
      hint: "In PyTorch, zeroing the final layer's weights and bias with torch.nn.init.zeros_ makes the head output exactly 0.",
      conceptsExplored: ["data-science-black-box-correction-phase-transition","stat-regression"],
    },
    {
      instruction:
        "Guard against negative transfer, meaning doing worse than the black box alone. Hold out m = 200 labeled points. In run A the holdout mean squared error is 0.300 for f0 and 0.270 for f0 + g_hat; in run B it is 0.300 for f0 and 0.330 for f0 + g_hat. Decide what to deploy in each run and say what the guard costs.",
      expectedOutcome:
        "Run A keeps the correction, which lowers holdout error by 0.030; run B reverts to f0, so the deployed predictor's holdout error is never above the black box's. The cost is that the 200 holdout labels are not used for fitting and that holdout errors are noisy, so the choice can be wrong when the two errors are close: an additive validation-selection cost.",
      hint: "The rule is a minimum over two candidates, f0 and f0 + g_hat, both evaluated on data the correction never saw.",
      conceptsExplored: ["data-science-black-box-correction-phase-transition"],
    },
    {
      instruction:
        "Simulate the transition. Take x uniform on [0, 1], f*(x) = sin(2 pi x), noise standard deviation 0.5, and f0 = f* + 0.1 sqrt(2) sin(6 pi x). Confirm the RMS distance between f0 and f*, then for n from 50 to 20,000 compare the test error of f0 alone, a correction fitted to the residuals, and the holdout-guarded choice.",
      expectedOutcome:
        "The RMS distance is 0.1, since the mean of 2 sin^2(6 pi x) over [0, 1] is 1. For small n the fitted correction is noisier than f0 and the black box wins or ties; past some n the correction wins. The guarded choice follows the lower of the two curves up to holdout noise, the min{delta^2, rate} shape seen empirically.",
      hint: "Test error includes the noise variance 0.25 for every method, so compare the excess over 0.25.",
      conceptsExplored: ["data-science-black-box-correction-phase-transition"],
    },
    {
      instruction:
        "Connect to the cited paper (arXiv 2606.25743, 2026). State its setting, its minimax result and what its Safe Residual Estimator achieves.",
      expectedOutcome:
        "In black-box assisted nonparametric regression the learner observes labeled samples and can query a fixed predictor f0, with the target within an unknown radius delta of f0 in L2(P_X). The paper gives a finite-sample minimax characterization with a phase transition at delta_c(n) of order n^(-beta/(2beta+d)) and leading risk min{delta^2, n^(-2beta/(2beta+d))}. Its Safe Residual Estimator learns a correction around f0, initializes the residual head at zero and uses holdout selection to revert to f0, matching the leading minimax term up to an additive validation-selection cost. Synthetic experiments verify the transition, and CIFAR-100 with CLIP and AG News with Qwen3-8B give practice-facing evidence.",
      hint: "Steps 1 to 3 are the leading-order trade-off with constants set to 1; the paper states its characterization up to constants.",
      conceptsExplored: ["data-science-black-box-correction-phase-transition","data-science-prediction-powered-inference"],
    },
  ],
};
