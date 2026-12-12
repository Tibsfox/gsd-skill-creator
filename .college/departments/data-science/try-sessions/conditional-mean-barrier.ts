/**
 * Conditional Mean Barrier try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/conditional-mean-barrier
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const conditionalMeanBarrierSession: TrySessionDefinition = {
  id: "data-science-conditional-mean-barrier-first-steps",
  title: "The Conditional-Mean Barrier: When Squared Loss Erases Spread",
  description:
    "Build a one-to-many toy law, see that squared loss learns its conditional mean and penalizes any predicted spread, diagnose the barrier from residuals, and recover the spread with a likelihood.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Smallest case: for one fixed input, the outcome Y is +1 or -1 with probability 1/2 each. Compute the expected squared loss E[(Y - c)^2] of the constant prediction c for c = 0, 0.5 and 1. Which c minimizes it?",
      expectedOutcome:
        "E[(Y - c)^2] = Var(Y) + (E[Y] - c)^2 = 1 + c^2: 1 at c = 0, 1.25 at c = 0.5 and 2 at c = 1. The minimizer is c = 0, the conditional mean, a value Y never takes; its loss of 1 is the conditional variance, and no point prediction goes lower.",
      hint: "Check c = 1 directly: half the time the error is 0 and half the time it is (-1 - 1)^2 = 4.",
      conceptsExplored: ["data-science-conditional-mean-barrier","data-science-decision-induced-uncertainty-measures"],
    },
    {
      instruction:
        "Give the predictor randomness: let Yhat be drawn independently of Y with mean m and variance v. Show that E[(Y - Yhat)^2] = Var(Y) + v + m^2 here, then evaluate a perfect sampler that outputs +1 or -1 with probability 1/2 each.",
      expectedOutcome:
        "Expanding the square with Y and Yhat independent gives 1 + v + (0 - m)^2. The perfect sampler has m = 0 and v = 1, so it scores 2: matching outputs (half the time) cost 0 and mismatches cost 4. It reproduces the conditional law exactly yet scores twice as badly as the constant 0, so paired squared loss pushes any stochastic surrogate back toward the conditional mean.",
      hint: "The cross term E[(Y - E[Y])(Yhat - E[Yhat])] vanishes by independence.",
      conceptsExplored: ["data-science-conditional-mean-barrier"],
    },
    {
      instruction:
        "Add an input. Draw x uniform on [0, 1] and set Y = x + 1 or x - 1 with probability 1/2 each, for 10,000 points. Fit least-squares linear regression and plot the fitted line over the scatter.",
      expectedOutcome:
        "The fit is close to slope 1 and intercept 0, the conditional mean E[Y|x] = x, which runs between the two branches where no data point lies. The residual variance is close to 1, the conditional variance.",
      hint: "Every data point sits a distance 1 above or below the line, so each squared residual is about 1.",
      conceptsExplored: ["data-science-conditional-mean-barrier","stat-regression"],
    },
    {
      instruction:
        "Diagnostic, part one, residual-feature orthogonality: correlate the regression residuals with candidate features x, x^2 and sin(6x). Then do the same for a deliberately underfit model that always predicts 0.5.",
      expectedOutcome:
        "For the fitted line every correlation is near 0: the residual Y - E[Y|x] has conditional mean 0, so it is uncorrelated with any function of x. For the constant 0.5 the residual is (x - 0.5) + B with B = +1 or -1, and its correlation with x is (1/12)/sqrt((1/12)(13/12)) = 1/sqrt(13), about 0.28: leftover signal that a better deterministic fit would capture.",
      hint: "Var(x) = 1/12 for x uniform on [0, 1], and B is independent of x with variance 1.",
      conceptsExplored: ["data-science-conditional-mean-barrier"],
    },
    {
      instruction:
        "Diagnostic, part two, effect size: for the fitted line, compare the residual variance with the total variance of Y and compute R^2.",
      expectedOutcome:
        "Var(Y) = 1/12 + 1 = 13/12, about 1.083, and the residual variance is about 1, so R^2 is about (1/12)/(13/12) = 1/13, about 0.077. Residuals orthogonal to the features yet carrying over 90 percent of the variance mark irreducible conditional variability, the barrier, not deterministic underfitting.",
      hint: "Underfitting shows up as residuals that still correlate with some feature; the barrier shows up as large residuals that correlate with none.",
      conceptsExplored: ["data-science-conditional-mean-barrier","data-science-epistemic-aleatoric-uncertainty"],
    },
    {
      instruction:
        "Change the loss. With the mean fixed at the conditional mean x, score the Gaussian predictive law N(x, s^2) by its expected negative log-likelihood 0.5 log(2 pi s^2) + E[(Y - x)^2]/(2 s^2), and evaluate it at s^2 = 0.25, 1 and 4. Then train a mean head and a variance head with torch.nn.GaussianNLLLoss.",
      expectedOutcome:
        "With E[(Y - x)^2] = 1 the values are about 2.23, 1.42 and 1.74 nats, minimized at s^2 = 1, where the derivative 1/(2 s^2) - 1/(2 s^4) vanishes. Unlike squared loss, the likelihood rewards reporting the spread, and the trained variance head should settle near 1; a two-component mixture likelihood could also recover the two branches.",
      hint: "Squared loss scores only the mean; a likelihood scores the whole predictive law, so it has a reason to get the variance right.",
      conceptsExplored: ["data-science-conditional-mean-barrier","data-science-epistemic-aleatoric-uncertainty"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2605.28076): compare your diagnostic, your stochastic-output calculation and your change of loss with what its abstract reports.",
      expectedOutcome:
        "The paper formulates this limitation as the conditional-mean barrier and combines residual-feature orthogonality and effect-size diagnostics to distinguish deterministic underfitting from irreducible conditional variability. Stochastic outputs do not by themselves overcome the barrier, because the objective penalizes model variance, so when residual variability matters the loss must score richer features of the conditional law. Its studies on a controlled two-branch law and a two-scale Lorenz-96 closure problem show how the diagnostic identifies the barrier, how deterministic closures can suppress collective fluctuation statistics in rollout, and how a minimal likelihood-based stochastic-scale model can recover substantially more variability.",
      hint: "A closure that rolls out the conditional mean step after step loses fluctuations, which a forced-response or statistics check of the emulator would expose.",
      conceptsExplored: ["data-science-conditional-mean-barrier","data-science-forced-response-emulator-validation"],
    },
  ],
};
