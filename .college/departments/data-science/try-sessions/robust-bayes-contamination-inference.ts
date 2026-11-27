/**
 * Robust Bayes Contamination Inference try-session (July-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/robust-bayes-contamination-inference
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const robustBayesContaminationInferenceSession: TrySessionDefinition = {
  id: "data-science-robust-bayes-contamination-inference-first-steps",
  title: "Robust Bayes: A Posterior That Ignores the Outlier and Counts It",
  description:
    "Start from five numbers with one wild value, watch the likelihood-based posterior chase it, swap in a divergence-based loss with bounded influence, and finish with a joint posterior over the parameter and the contamination proportion, the object the 2026 paper constructs.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the data 1, 2, 3, 4, 100. Compute the mean and the median. Then do standard Bayes for a Normal(theta, 1) model with a flat prior: write down the posterior for theta and its central 95% interval. Finally move the outlier from 100 to 1000 and recompute the posterior mean.",
      expectedOutcome:
        "Mean 22, median 3. The posterior is Normal(22, 1/5): standard deviation 0.447 and 95% interval about (21.1, 22.9), a confident interval that contains none of the five observations. With the outlier at 1000 the posterior mean becomes 202. Every unit the outlier moves shifts the posterior mean by 0.2, without limit.",
      hint: "With a flat prior and known unit variance the posterior is Normal(sample mean, 1/n). The half-width is 1.96 x 0.447 = 0.88.",
      conceptsExplored: ["data-science-robust-bayes-contamination-inference","data-measures-of-center","data-probability-basics"],
    },
    {
      instruction:
        "Name what went wrong with a contamination model: each observation comes from the Normal(theta, 1) model with probability 1 - eps and from some other source with probability eps. Take theta = 2.5, eps = 0.2 and a contaminating source that always produces 100. What is the mean of this mixture, and what does the likelihood-based posterior from the first step therefore estimate?",
      expectedOutcome:
        "The mixture mean is 0.8 x 2.5 + 0.2 x 100 = 22. The Normal-likelihood posterior concentrates on the mean of whatever generated the data, so it targets 22, not the model parameter 2.5. More data would only make it more confident about the wrong number.",
      hint: "One outlier in five observations is an observed contamination fraction of 0.2, and 2.5 is the mean of the four clean values.",
      conceptsExplored: ["data-science-robust-bayes-contamination-inference","data-measures-of-center"],
    },
    {
      instruction:
        "Write the generalised posterior: prior times exp(-eta x sum of losses), with eta the temperature. Use the squared-error loss (x - theta)^2 / 2, which is the Normal negative log-likelihood up to a constant, and a flat prior. What is the posterior for eta = 1 and for eta = 0.5 on the five data points?",
      expectedOutcome:
        "The posterior is Normal(22, 1/(5 eta)). For eta = 1 it is the standard posterior with variance 0.2. For eta = 0.5 the variance doubles to 0.4 (standard deviation 0.632). The temperature rescales the spread but leaves the centre at 22: tempering alone does not make inference robust, the loss itself has to change.",
      hint: "exp(-eta x sum of (x_i - theta)^2 / 2) is a Gaussian in theta centred at the sample mean with precision eta x n.",
      conceptsExplored: ["data-science-robust-bayes-contamination-inference","data-probability-basics"],
    },
    {
      instruction:
        "Change the loss to one built from a robust divergence. For the Normal(theta, 1) model the density power divergence with power 1 gives, up to a positive scale and an additive constant, loss = -exp(-(x - theta)^2 / 2). Its minimiser is a weighted mean of the data with weights w_i = exp(-(x_i - theta)^2 / 2) evaluated at the solution. Check that theta = 2.5 solves it: compute the five weights at theta = 2.5 and the weighted mean.",
      expectedOutcome:
        "The weights are 0.325, 0.882, 0.882, 0.325 for the values 1, 2, 3, 4 and exp(-4753), zero to any printable precision, for 100. The weighted mean of 1, 2, 3, 4 with those symmetric weights is 2.5, so theta = 2.5 reproduces itself. The outlier was not deleted by hand; the loss simply gives it no say.",
      hint: "Residuals from 2.5 are -1.5, -0.5, 0.5, 1.5 and 97.5, with exp(-1.125) = 0.325 and exp(-0.125) = 0.882. The summed loss is -2.41 at 2.5 against -1.00 at a second, shallower dip near 100: bounded, redescending losses like this one are not convex.",
      conceptsExplored: ["data-science-robust-bayes-contamination-inference","math-bregman-projection"],
    },
    {
      instruction:
        "Measure influence. For the mean, an observation at residual r = x - theta pulls the estimate in proportion to r. For the robust loss of the previous step the pull is proportional to r x exp(-r^2 / 2). Evaluate that at r = 1, r = 3 and r = 97.5, and find where it is largest.",
      expectedOutcome:
        "The values are 0.607, 0.033 and effectively 0. The pull peaks at r = 1 with value exp(-1/2) = 0.607 and then falls back toward zero, so it is bounded: no single observation, however extreme, can pull harder than that. The pull of the mean, r itself, has no bound. A bounded influence function is the formal meaning of robustness here.",
      hint: "Differentiate r exp(-r^2 / 2): the derivative (1 - r^2) exp(-r^2 / 2) vanishes at r = 1. At r = 3 the value is 3 x exp(-4.5) = 3 x 0.0111.",
      conceptsExplored: ["data-science-robust-bayes-contamination-inference","data-measures-of-center"],
    },
    {
      instruction:
        "Now infer the contamination too. Suppose a joint posterior over (theta, contamination proportion) gives four draws: (2.5, 0.2), (2.5, 0.2), (2.7, 0.4), (2.3, 0.4). For this exercise let a draw with proportion eps flag the n x eps observations with the largest absolute residual from its theta. List the flagged observations for each draw and average the flags into a score per observation.",
      expectedOutcome:
        "The draws flag {100}, {100}, {100, 1} and {100, 4}: with theta = 2.7 the value 1 is second-farthest (residual 1.7 against 1.3 for the value 4), and with theta = 2.3 it is the value 4. Scores: 100 gets 4/4 = 1.0; 1 and 4 get 1/4 = 0.25 each; 2 and 3 get 0. The posterior mean contamination proportion is 0.3. Uncertainty in both theta and the proportion shows up in the scores.",
      hint: "n = 5, so proportions 0.2 and 0.4 flag 1 and 2 observations. The score of an observation is the fraction of draws in which it is flagged.",
      conceptsExplored: ["data-science-robust-bayes-contamination-inference"],
    },
    {
      instruction:
        "Connect to the paper. Its method applies the Hölder divergence to a scaled model to obtain a joint generalised posterior over model parameters and the contamination proportion, without specifying an outlier distribution. Match its stated results to what you computed, then test the limits: at theta = 2.5, what weight does the robust loss used above give an outlier at 4.5 instead of 100?",
      expectedOutcome:
        "The influence step is the toy version of the uniform boundedness of the posterior influence function; the temperature step is where the closed-form, data-driven temperature choice would enter; the flagging step mirrors posterior draws that flag least-compatible observations and average into outlier-detection scores. The paper also establishes a finite-sample n^{-1/2} bound on posterior-averaged excess risk and a Bernstein-von Mises theorem under fixed, non-negligible contamination. An outlier at 4.5 has residual 2 and weight exp(-2) = 0.135, not zero: outliers that overlap the tails of the model still bias the fit, the tail-overlap effect the abstract describes.",
      hint: "The toy loss here is a density power divergence, chosen because its weights are easy to compute by hand. The paper works with the Hölder divergence applied to a scaled model, and nothing in this hand calculation should be read as its formula.",
      conceptsExplored: ["data-science-robust-bayes-contamination-inference"],
    },
  ],
};
