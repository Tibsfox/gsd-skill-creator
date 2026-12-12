/**
 * Post-Bandit Sample Mean Bias try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/post-bandit-sample-mean-bias
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const postBanditSampleMeanBiasSession: TrySessionDefinition = {
  id: "data-science-post-bandit-sample-mean-bias-first-steps",
  title: "Post-Bandit Bias: Why Adaptive Sampling Skews Sample Means",
  description:
    "Enumerate a two-round adaptive rule exactly to watch an unbiased reward stream yield a biased sample mean, add exploration to see the bias shrink and regret grow, and then read the cited UCB1 rates as ratios.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Arm 1 pays a Bernoulli reward with mean p = 1/2. Pull it once. If the reward is 1, pull it a second time; if the reward is 0, switch to arm 2 for good. List the possible reward sequences for arm 1, their probabilities and arm 1's sample mean in each, and compute the expected sample mean.",
      expectedOutcome:
        "Sequence (0): probability 1/2, mean 0. Sequence (1, 0): probability 1/4, mean 0.5. Sequence (1, 1): probability 1/4, mean 1. Expected sample mean = 0 + 0.125 + 0.25 = 0.375, below the true 0.5 by 0.125. Pulling arm 1 twice regardless of outcomes would give exactly 0.5.",
      hint: "Each individual reward still has mean 1/2; the bias comes from how many rewards enter the average on each path.",
      conceptsExplored: ["data-science-post-bandit-sample-mean-bias"],
    },
    {
      instruction:
        "Redo the calculation for a general mean p. Show that the expected sample mean is p(1 + p)/2 and find the bias. Evaluate it at p = 0.2 and p = 0.5.",
      expectedOutcome:
        "With probability p the mean is (1 + R2)/2 with expectation (1 + p)/2; with probability 1 - p it is 0. So E = p(1 + p)/2 and the bias is p(1 + p)/2 - p = -p(1 - p)/2: -0.08 at p = 0.2 and -0.125 at p = 0.5. The sample mean is S/N with N depending on the rewards, so an early failure is frozen into the average while an early success is diluted.",
      hint: "Write the bias over a common denominator: (p + p^2 - 2p)/2.",
      conceptsExplored: ["data-science-post-bandit-sample-mean-bias"],
    },
    {
      instruction:
        "Add exploration: after a failure, still pull arm 1 again with probability q. Show that the bias becomes -p(1 - p)(1 - q)/2 and evaluate it at p = 1/2 for q = 0, 0.5 and 1.",
      expectedOutcome:
        "The failure path now contributes (1 - p) x q x p/2 to the expectation, giving bias -p(1 - p)(1 - q)/2. At p = 1/2 the bias is -0.125 for q = 0, -0.0625 for q = 0.5 and 0 for q = 1, where the design no longer depends on outcomes.",
      hint: "On the explored failure path arm 1's mean is (0 + R2)/2 with expectation p/2.",
      conceptsExplored: ["data-science-post-bandit-sample-mean-bias"],
    },
    {
      instruction:
        "Let arm 2 be better, with mean 0.8, while arm 1 keeps p = 0.5. The chance that round 2 goes to arm 1 is p + (1 - p)q. Compute the regret incurred in round 2, (0.8 - 0.5) times that chance, for q = 0, 0.5 and 1, and line it up with the biases from the previous step.",
      expectedOutcome:
        "Round-2 regret is 0.3 x 0.5 = 0.15 at q = 0, 0.3 x 0.75 = 0.225 at q = 0.5 and 0.3 x 1 = 0.3 at q = 1, while the absolute bias falls from 0.125 to 0.0625 to 0. More exploration buys less bias at the price of more regret.",
      hint: "Exploring the worse arm is exactly what removes the outcome dependence of its sample size.",
      conceptsExplored: ["data-science-post-bandit-sample-mean-bias"],
    },
    {
      instruction:
        "The cited paper (arXiv 2608.01069, 2026) finds that under UCB1 the effective exploration rate is of order sqrt(log T) and the standardized bias of any arm that is not uniquely optimal decays at the rate 1/sqrt(log T). Treat this as a rate, not a value: by what factor does 1/sqrt(log T) shrink when the horizon grows from T = 10^4 to T = 10^8? Compare with the factor by which 1/sqrt(T) shrinks.",
      expectedOutcome:
        "Since log(10^8) = 2 log(10^4) in any base, 1/sqrt(log T) shrinks by a factor of sqrt(2), about 1.41, a drop of about 29%, while 1/sqrt(T) shrinks by a factor of 100. Ten thousand times more data barely shrinks this rate factor, which is why the abstract calls the rate extremely slow.",
      hint: "The constants in front of the rate are unknown here; only ratios at two horizons are meaningful.",
      conceptsExplored: ["data-science-post-bandit-sample-mean-bias"],
    },
    {
      instruction:
        "Plan the analysis of a finished UCB1 experiment in which you will test whether an arm's mean equals a benchmark. Which naive habit do you drop, which algorithm property governs how bad the problem is, and which arms need the most caution according to the cited work?",
      expectedOutcome:
        "You drop treating per-arm sample means and their Z-statistics as if from a fixed-size sample. The paper traces the bias to a key index-function-dependent quantity, the effective exploration rate, shows a regret-bias trade-off in which more exploratory algorithms reduce bias but increase regret, and finds that bias most severely distorts confidence intervals and hypothesis tests when the tested arm is one of the tied-optimal arms, so those tests deserve the most caution.",
      hint: "Selective inference fixes a different problem, the choice of hypothesis after seeing data; here the data collection itself reacted to outcomes.",
      conceptsExplored: ["data-science-post-bandit-sample-mean-bias","data-confidence-intervals","data-science-selective-inference-pvalue-fission","data-science-bernstein-von-mises-adaptive-data"],
    },
  ],
};
