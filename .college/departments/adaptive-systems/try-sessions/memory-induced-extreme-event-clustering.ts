/**
 * Memory-Induced Extreme Event Clustering try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/memory-induced-extreme-event-clustering
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const memoryInducedExtremeEventClusteringSession: TrySessionDefinition = {
  id: "adaptive-systems-memory-induced-extreme-event-clustering-first-steps",
  title: "Memory-Induced Extreme Event Clustering: When the Last Gap Predicts the Next",
  description:
    "Start from memoryless waiting times, where successive gaps are independent, build a small hidden-regime model whose gaps are correlated, and finish with the passage-time analysis of non-Markovian Gaussian processes in arXiv 2512.15479.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take memoryless rare events at rate 0.1 per day, so the waiting time T is exponential with mean 10 days. Compute P(T > 10) and P(T > 20 | T > 10).",
      expectedOutcome:
        "P(T > 10) = e^-1 ≈ 0.368 and P(T > 20 | T > 10) = e^-2 / e^-1 = e^-1 ≈ 0.368. Having already waited 10 days changes nothing: the exponential law is memoryless, which is the Arrhenius picture of rare-event timing.",
      hint: "For an exponential law P(T > t) = exp(-rate × t); divide the two survival probabilities.",
      conceptsExplored: ["adaptive-systems-memory-induced-extreme-event-clustering"],
    },
    {
      instruction:
        "Now take two successive waiting times T1 and T2, independent and each exponential with mean 10 days. Write down Cov(T1, T2), E[T2 | T1 = 1] and E[T2 | T1 = 20], and compute P(T2 < 2).",
      expectedOutcome:
        "Cov(T1, T2) = 0 and E[T2 | T1 = 1] = E[T2 | T1 = 20] = 10 days, because T2 ignores T1. P(T2 < 2) = 1 - e^-0.2 ≈ 0.181 whatever the previous gap was, so no clustering is possible.",
      hint: "Independence makes every conditional expectation equal to the unconditional one.",
      conceptsExplored: ["adaptive-systems-memory-induced-extreme-event-clustering","math-expected-value"],
    },
    {
      instruction:
        "Add memory with a toy model (this concept's illustration, not the paper's model): a hidden regime is calm with probability 1/2 (rate 0.05 per day, mean 20 days) or active with probability 1/2 (rate 0.5 per day, mean 2 days), and it persists across both gaps; given the regime, T1 and T2 are independent exponentials. Compute E[T], Var(T), the coefficient of variation, Cov(T1, T2) and the correlation of T1 and T2.",
      expectedOutcome:
        "E[T] = (20 + 2)/2 = 11 days. E[T^2] = (2·20^2 + 2·2^2)/2 = 404, so Var(T) = 404 - 121 = 283 and the coefficient of variation is √283/11 ≈ 1.53, above the value 1 of every exponential law: the waiting time is non-exponential. E[T1·T2] = (20^2 + 2^2)/2 = 202, so Cov(T1, T2) = 202 - 121 = 81 and the correlation is 81/283 ≈ 0.29.",
      hint: "For an exponential with mean m, E[T^2] = 2m^2. Condition on the regime first, then average over it.",
      conceptsExplored: ["adaptive-systems-memory-induced-extreme-event-clustering","math-expected-value"],
    },
    {
      instruction:
        "Use Bayes' rule to find the probability of the active regime after observing T1 = 1 day and after T1 = 20 days, then compute E[T2 | T1] in each case.",
      expectedOutcome:
        "Each regime's weight is (1/2)·rate·exp(-rate·t). For T1 = 1, P(active) ≈ 0.8644 and E[T2 | T1 = 1] = 0.8644·2 + 0.1356·20 ≈ 4.44 days. For T1 = 20, P(active) ≈ 0.0012 and E[T2 | T1 = 20] = 0.0012·2 + 0.9988·20 ≈ 19.98 days. Against the unconditional mean of 11 days, a short gap predicts a short next gap and a long gap a long one.",
      hint: "Posterior weight is proportional to prior times likelihood, and the likelihood of T1 = t in a regime is its exponential density at t.",
      conceptsExplored: ["adaptive-systems-memory-induced-extreme-event-clustering","stat-conditional-probability"],
    },
    {
      instruction:
        "Measure clustering directly. In the toy model compute P(T2 < 2) and P(T2 < 2 | T1 < 2), and compare with the memoryless model of step 2.",
      expectedOutcome:
        "Per regime P(T < 2) = 1 - e^-0.1 ≈ 0.0952 (calm) and 1 - e^-1 ≈ 0.6321 (active), so P(T2 < 2) ≈ (0.0952 + 0.6321)/2 ≈ 0.364. P(T1 < 2 and T2 < 2) = (0.0952^2 + 0.6321^2)/2 ≈ 0.204, so P(T2 < 2 | T1 < 2) ≈ 0.204/0.364 ≈ 0.56. A short gap raises the chance of another short gap from about 0.36 to about 0.56, while in the memoryless model conditioning changed nothing (0.181 either way): events bunch.",
      hint: "Given the regime the two gaps are independent, so the joint probability is the regime average of the squared single-gap probability.",
      conceptsExplored: ["adaptive-systems-memory-induced-extreme-event-clustering"],
    },
    {
      instruction:
        "Replace the hidden regime by a process's own memory. Generate fractional Gaussian noise of length 2^16 with Hurst exponent H = 0.5 and H = 0.8 by circulant embedding and record the steps where it exceeds 2. Over several runs, compute the mean gap with the gaps of all runs pooled together, and the lag-one correlation of consecutive gaps within each run.",
      expectedOutcome:
        "For H = 0.5 the series is white noise: each step exceeds 2 with probability 0.02275, the mean gap is about 1/0.02275 ≈ 44 steps and the gap correlation is near 0 up to sampling error. For H = 0.8 the pooled mean gap stays near 44 steps, since the exceedance probability per step is unchanged, although single runs scatter far more widely around it than for H = 0.5. The gap correlation comes out clearly positive and short gaps are far more frequent: long-term memory rearranges the crossings into clusters without changing their long-run rate.",
      hint: "Fractional Gaussian noise with H = 0.5 is independent standard normal noise; for H > 0.5 its correlations decay slowly, as a power of the lag, which is what long-term memory means here. With long memory the number of crossings varies a lot from run to run, so pool all the gaps for the mean instead of averaging per-run means.",
      conceptsExplored: ["adaptive-systems-memory-induced-extreme-event-clustering"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2512.15479 and list what it adds to your toy model and simulation, keeping its claims apart from your own numbers.",
      expectedOutcome:
        "For non-Markovian Gaussian processes, Biswas and Guérin determine analytically the distribution of first and second passage times to a rarely reached threshold, which is non-exponential and goes beyond the Arrhenius paradigm; they obtain an explicit expression for the covariance between the two passage times and predict how the mean time to the next extreme event depends on the previous passage time, validated through extensive stochastic simulations. Your toy assumed a hidden regime; the paper derives this dependence from the memory of the process itself, and unlike a classification of error tails it concerns when crossings happen, not how large an error is.",
      hint: "Set its explicit covariance beside your Cov(T1, T2) = 81 and its conditional mean time beside your E[T2 | T1]: the same questions, answered analytically for a Gaussian process.",
      conceptsExplored: ["adaptive-systems-memory-induced-extreme-event-clustering","adaptive-systems-stochastic-approximation-tail-regimes"],
    },
  ],
};
