/**
 * Inference Under Performativity try-session (Q4-2026 arXiv picks scan).
 *
 * @module departments/data-science/try-sessions/inference-under-performativity
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const inferenceUnderPerformativitySession: TrySessionDefinition = {
  id: "data-science-inference-under-performativity-first-steps",
  title: "Inference Under Performativity: When Yesterday's Error Shapes Today's Data",
  description:
    "Work through a one-number feedback loop in which the published estimate moves the next round's data, and see why confidence intervals must carry variance inherited from earlier deployments.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Outcomes respond to a published score theta: under deployment theta, next period's outcome Y is normal with mean 2 + 0.5*theta and standard deviation 1. Deploy the fixed value theta_0 = 0, draw n = 100 outcomes and set theta_1 to their sample mean. Find the mean, variance and standard error of theta_1, and the half-width of the usual 95% interval.",
      expectedOutcome:
        "theta_1 has mean 2 + 0.5*0 = 2, variance 1/100 = 0.01 and standard error 0.1, so the 95% interval is theta_1 plus or minus 1.96*0.1 = 0.196. Because theta_0 was fixed in advance and the outcomes are normal, this first-round interval has exactly its nominal 95% coverage.",
      hint: "Only one source of randomness exists so far: the 100 draws in round one.",
      conceptsExplored: ["data-science-inference-under-performativity","data-confidence-intervals"],
    },
    {
      instruction:
        "Now retrain repeatedly: theta_(t+1) is the sample mean of 100 outcomes drawn under theta_t. With infinite data the population iterates follow thetabar_(t+1) = 2 + 0.5*thetabar_t from thetabar_0 = 0. Compute thetabar_1 to thetabar_4, then find the stable point, the value that equals the mean of the distribution it induces.",
      expectedOutcome:
        "thetabar_1 = 2, thetabar_2 = 3, thetabar_3 = 3.5, thetabar_4 = 3.75. The stable point solves theta = 2 + 0.5*theta, so theta* = 2/(1 - 0.5) = 4, and the population iterates approach it geometrically, halving the gap each round.",
      hint: "Under squared loss the best constant for a distribution is its mean, so stability means theta equals the mean it causes.",
      conceptsExplored: ["data-science-inference-under-performativity","adaptive-systems-self-consistent-adaptive-equilibrium"],
    },
    {
      instruction:
        "Track the error e_t = theta_t - thetabar_t. Show that e_(t+1) = 0.5*e_t + (fresh sampling error of round t+1), with the two terms independent. Write the variance recursion and evaluate it for rounds 1, 2 and 3 and in the long run.",
      expectedOutcome:
        "Var(e_(t+1)) = 0.01 + 0.25*Var(e_t). Round 1: 0.01; round 2: 0.01 + 0.25*0.01 = 0.0125; round 3: 0.01 + 0.25*0.0125 = 0.013125; long run: 0.01/(1 - 0.25), about 0.01333. The first term is current-round sampling variation and the second is uncertainty inherited from earlier deployments.",
      hint: "The round-(t+1) sample mean equals 2 + 0.5*theta_t plus noise of variance 0.01, and thetabar_(t+1) = 2 + 0.5*thetabar_t; subtract.",
      conceptsExplored: ["data-science-inference-under-performativity"],
    },
    {
      instruction:
        "Suppose an analyst ignores the inherited term and reports theta_t plus or minus 0.196 as a 95% interval for thetabar_t. Using a normal approximation, find its actual coverage at round 2 and in the long run. Repeat the long-run calculation when the feedback slope is 0.8 instead of 0.5.",
      expectedOutcome:
        "Round 2: true standard deviation sqrt(0.0125), about 0.1118, so 0.196/0.1118 is about 1.75 and coverage is about 92%. Long run: standard deviation about 0.1155, ratio about 1.70, coverage about 91%. With slope 0.8 the long-run variance is 0.01/(1 - 0.64), about 0.0278, standard deviation about 0.167, ratio about 1.18, coverage about 76%.",
      hint: "Coverage is P(|Z| < 0.196/sd) = 2*Phi(0.196/sd) - 1. The naive interval is valid for the mean of the current round's distribution given the realized deployment, which is not the population iterate.",
      conceptsExplored: ["data-science-inference-under-performativity","data-confidence-intervals"],
    },
    {
      instruction:
        "The recursion needs the feedback slope, which is unknown in practice. Deploy theta and theta + 1 to two separate groups of 100 and take the difference of their sample means as the slope estimate. Find the standard error of this estimate, and say what happens to it if the perturbation is 0.5 instead of 1.",
      expectedOutcome:
        "The difference of means has variance 0.01 + 0.01 = 0.02, so with a perturbation of 1 the slope estimate has standard error sqrt(0.02), about 0.141. With a perturbation of 0.5 the difference is divided by 0.5, so the standard error doubles to about 0.283: a smaller nudge disturbs the system less but identifies the feedback less precisely.",
      hint: "The slope estimate is (mean_2 - mean_1)/delta, so its variance is 0.02/delta^2.",
      conceptsExplored: ["data-science-inference-under-performativity"],
    },
    {
      instruction:
        "Connect the toy loop to the cited paper (arXiv 2611.00438, 2026). Match each piece of your calculation to a piece of its framework, and say where the prediction-powered extension would enter.",
      expectedOutcome:
        "The variance recursion is a scalar version of the covariance recursions the paper derives for repeated risk minimization and repeated gradient descent, which combine current-round sampling variation with uncertainty inherited from earlier deployments; the perturbation step mirrors its covariance estimators based on policy perturbations and score matching; the 76% coverage mirrors its finding that ignoring propagated uncertainty can lead to substantial undercoverage even after repeated retraining. Prediction-powered inference enters through the paper's extension of it to this dynamic setting, which combines labeled observations with predictions on additional unlabeled data to improve statistical efficiency.",
      hint: "The paper gives confidence regions both for the population iterates and for the performative stable point.",
      conceptsExplored: ["data-science-inference-under-performativity","data-science-prediction-powered-inference","data-science-induced-distribution-evaluation-estimands"],
    },
  ],
};
