/**
 * Self-Tuning Regulator try-session (September-2026 arXiv).
 *
 * @module departments/adaptive-systems/try-sessions/self-tuning-regulator
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const selfTuningRegulatorSession: TrySessionDefinition = {
  id: "adaptive-systems-self-tuning-regulator-first-steps",
  title: "Self-Tuning Regulator: Good Control Before Good Estimates",
  description:
    "Work a first-order plant by hand to see why certainty-equivalent control needs only a coefficient ratio and why closed-loop data starve the remaining direction, then read the rates proved by Zhaobo Liu (arXiv 2609.11831, 2026) as numbers.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the plant y(t+1) = a*y(t) + b*u(t) + w(t+1) with a = 0.5 and b = 2, where w is zero-mean noise that cannot be predicted from the past, and a reference of zero. With both coefficients known, choose u(t) to cancel the predictable part of y(t+1), and evaluate it at y(t) = 4.",
      expectedOutcome:
        "u(t) = -(a/b)*y(t) = -0.25*4 = -1, giving y(t+1) = 0.5*4 + 2*(-1) + w(t+1) = w(t+1). The output is the noise alone, and since w(t+1) cannot be predicted at time t, no controller using past data can make the output variance smaller: this is minimum variance control.",
      hint: "Set the predictable part a*y(t) + b*u(t) to zero and solve for u(t).",
      conceptsExplored: ["adaptive-systems-self-tuning-regulator"],
    },
    {
      instruction:
        "Now the coefficients are unknown and the controller uses estimates as if they were true: u(t) = -(a_hat/b_hat)*y(t). At y(t) = 4, compute u(t) and the predictable part of y(t+1) for the estimates (a_hat, b_hat) = (1, 4), then for (1, 2).",
      expectedOutcome:
        "For (1, 4): u = -0.25*4 = -1 and the predictable part is 2 - 2 = 0, exactly as with the true values, although both estimates are wrong by a factor of two. For (1, 2): u = -0.5*4 = -2 and the predictable part is 2 - 4 = -2, a closed-loop coefficient of 0.5 - 2*0.5 = -0.5. The zero-reference law depends on the estimates only through the ratio a_hat/b_hat, so every nonzero multiple of (0.5, 2) controls optimally.",
      hint: "Compare a_hat/b_hat with the true ratio a/b = 0.25 in each case.",
      conceptsExplored: ["adaptive-systems-self-tuning-regulator","adaptive-systems-consistent-model-chasing"],
    },
    {
      instruction:
        "Suppose the loop already runs the optimal feedback u(t) = -0.25*y(t). Write the regressor (y(t), u(t)) that least squares sees, form the 2x2 matrix of summed outer products, and find its determinant and the direction it cannot see.",
      expectedOutcome:
        "Every regressor is y(t)*(1, -0.25), so the matrix is the sum of y(t)^2 times [[1, -0.25], [-0.25, 0.0625]], with determinant 0.0625 - 0.0625 = 0 and eigenvalues 1.0625 and 0 times that sum. The null direction solves v1 - 0.25*v2 = 0, which is v = (0.5, 2): the true parameter vector itself. The data fix the ratio a/b and say nothing about the common scale, which is exactly the direction the controller did not need.",
      hint: "Collinear regressors give a rank-one matrix; its null vector is perpendicular to (1, -0.25).",
      conceptsExplored: ["adaptive-systems-self-tuning-regulator","stat-regression","adaptive-systems-functional-identifiability"],
    },
    {
      instruction:
        "Check this with noise-free records of the form (y, u, next y). Experiment A: (4, 0, 2) then (2, 1, 3). Experiment B, under the optimal feedback: (4, -1, 0). Solve next y = a*y + b*u for (a, b) in each experiment.",
      expectedOutcome:
        "A gives 4a = 2 and 2a + b = 3, so a = 0.5 and b = 2: two non-collinear regressors identify both coefficients. B gives 4a - b = 0, so b = 4a: only the ratio a/b = 0.25 is pinned, and (0.5, 2), (1, 4) and (0.25, 1) all fit. Any further record under the same feedback is a multiple of the same equation.",
      hint: "In B every later record has u = -0.25*y, so its equation is proportional to the first one.",
      conceptsExplored: ["adaptive-systems-self-tuning-regulator","stat-regression"],
    },
    {
      instruction:
        "Give the loop a nonzero reference r, so the law becomes u(t) = (r - a_hat*y(t))/b_hat. With estimates (1, 4), r = 2 and y(t) = 4, compute u(t) and the predictable part of y(t+1). Then list the regressors the true-parameter law produces at y = 4 and at y = 0 with r = 2.",
      expectedOutcome:
        "u = (2 - 4)/4 = -0.5 and the predictable part is 2 + 2*(-0.5) = 1, missing the reference by 1: a wrong scale that was invisible at zero reference now shows as tracking error. With the true parameters the regressors are (4, 0) and (0, 1), which are not collinear, so a reference with energy excites the direction that feedback alone leaves dark. The paper's bound for the full parameter estimate improves with reference energy.",
      hint: "With the right ratio the y terms cancel and what remains is (b/b_hat)*r = 0.5*2.",
      conceptsExplored: ["adaptive-systems-self-tuning-regulator"],
    },
    {
      instruction:
        "Simulate the loop: unit-variance Gaussian noise, zero reference, recursive least squares started at (a_hat, b_hat) = (0, 1) with initial covariance 100 times the identity, for 100000 steps. Log the running mean of y^2, the ratio error a_hat/b_hat - 0.25, the gain error b_hat - 2, and the two eigenvalues of the summed outer-product matrix at n = 1000 and n = 100000.",
      expectedOutcome:
        "The running mean of y^2 approaches 1, the noise variance, so tracking is close to the best possible (an early transient can leave the average a little above). The larger eigenvalue grows roughly in proportion to n, while the smaller one changes comparatively little between the two checkpoints. The ratio error is typically far smaller than the gain error, which can sit almost still for the whole run: the loop controls well long before it has identified the plant.",
      hint: "Clamp b_hat away from zero before dividing, and rerun with a few seeds, since single runs differ and an early transient can dominate short averages.",
      conceptsExplored: ["adaptive-systems-self-tuning-regulator","stat-regression"],
    },
    {
      instruction:
        "Read the paper's rates as numbers. Ignoring constants and using natural logs, evaluate log log n / n and log log log n / log n at n = 10^6 and n = 10^9, and compare how much each improves over that thousandfold increase in data. Then state the condition attached to the paper's stability and tracking result, and compute the input your law would demand at y = 4 with estimates (0.5, 0.01).",
      expectedOutcome:
        "At n = 10^6 the values are about 2.6e-6 for the ratios and 0.070 for the full estimate; at n = 10^9, about 3.0e-9 and 0.054. The ratio bound improves about 870-fold, the full-parameter bound about 1.3-fold. The paper (arXiv 2609.11831, 2026) proves these almost-sure squared-error rates for at least two estimated parameters and every bounded reference, shows the slower rate is sharp under zero reference, and establishes almost sure stability and optimal tracking provided that the gain estimates remain nonzero. With b_hat = 0.01 the law demands u = -0.5*4/0.01 = -200.",
      hint: "ln(10^6) = 13.816, the log of that is 2.626, and the log of that is 0.965.",
      conceptsExplored: ["adaptive-systems-self-tuning-regulator","adaptive-systems-controller-identifiability-regret"],
    },
  ],
};
