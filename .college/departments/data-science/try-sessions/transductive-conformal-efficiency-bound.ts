/**
 * Transductive Conformal Efficiency Bound try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/data-science/try-sessions/transductive-conformal-efficiency-bound
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const transductiveConformalEfficiencyBoundSession: TrySessionDefinition = {
  id: "data-science-transductive-conformal-efficiency-bound-first-steps",
  title: "Transductive Efficiency: The Price of Covering Many Points at Once",
  description:
    "Count by hand the smallest set of label sequences that covers n uncertain binary outcomes jointly, see it grow at the entropy rate, and compare it with a Bonferroni product set.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "One test point, binary label, 90% confidence, and assume the conditional distribution of the label is known. Case 1: the label is a fair coin. Case 2: the label is 1 with probability 0.9. What is the smallest prediction set in each case?",
      expectedOutcome:
        "Fair coin: either single label covers only 0.5, so the set must be {0, 1}, size 2. Skewed label: {1} already covers 0.9, size 1. The size depends on how much randomness the label keeps.",
      hint: "Add labels in decreasing order of probability until the total reaches 0.9.",
      conceptsExplored: ["data-science-transductive-conformal-efficiency-bound","data-science-conformal-prediction"],
    },
    {
      instruction:
        "Now n independent fair-coin labels and a joint set of label sequences that must contain the whole true sequence with probability at least 0.9. Every sequence has probability 1/2^n. Find the smallest set size for n = 10 and for n = 20.",
      expectedOutcome:
        "The set needs at least 0.9 * 2^n sequences. For n = 10: 0.9 * 1024 = 921.6, so 922 of 1024. For n = 20: 0.9 * 1,048,576 = 943,718.4, so 943,719. Ten more points multiply the size by about 1024: the growth is exponential in n.",
      hint: "With equally likely sequences the only way to gather probability 0.9 is to take nine tenths of them.",
      conceptsExplored: ["data-science-transductive-conformal-efficiency-bound"],
    },
    {
      instruction:
        "Compute the entropy in bits of a single label in three cases: a label that is fully determined by the features, a fair coin, and a label equal to 1 with probability 0.9. State the smallest joint set size for 10 points in the determined case.",
      expectedOutcome:
        "Determined: 0 bits, and the joint set is one sequence at any n. Fair coin: 1 bit. Skewed: -0.9 log2(0.9) - 0.1 log2(0.1), about 0.469 bits. Exponential growth appears only when the conditional entropy is positive, that is, for data with inherent uncertainty.",
      hint: "log2(0.9) is about -0.152 and log2(0.1) is about -3.322.",
      conceptsExplored: ["data-science-transductive-conformal-efficiency-bound","data-science-conformal-set-size-information"],
    },
    {
      instruction:
        "Take 10 independent labels, each 1 with probability 0.9. Build the smallest joint set with probability at least 0.9 by adding sequences in decreasing order of probability: first the all-ones sequence, then those with one 0, then those with two 0s. How many sequences are needed?",
      expectedOutcome:
        "All ones: probability 0.9^10, about 0.3487. The 10 sequences with one 0 add about 0.3874, total 0.7361 from 11 sequences. Each sequence with two 0s has probability about 0.0043047, and 0.1639 more is needed, which takes 39 of them. The smallest set has 11 + 39 = 50 sequences, far below 1024 but above 2^(10 * 0.469), about 26.",
      hint: "0.1639 / 0.0043047 is about 38.1, and a count must be rounded up.",
      conceptsExplored: ["data-science-transductive-conformal-efficiency-bound"],
    },
    {
      instruction:
        "Dispersion is the variance of the log conditional probability of the label. Compute it, in bits squared, for the fair coin and for the label that is 1 with probability 0.9.",
      expectedOutcome:
        "Fair coin: the log probability is -1 for both labels, so the variance is 0. Skewed label: the log probability is about -0.152 with probability 0.9 and about -3.322 with probability 0.1; the two values differ by about 3.170, so the variance is 0.9 * 0.1 * 3.170^2, about 0.904. With zero dispersion every sequence is equally likely; with positive dispersion sequence probabilities vary, and the count departs from the pure entropy rate, as step 4 showed.",
      hint: "For a variable taking two values that differ by d, with probabilities q and 1 - q, the variance is q(1 - q)d^2.",
      conceptsExplored: ["data-science-transductive-conformal-efficiency-bound"],
    },
    {
      instruction:
        "A Bonferroni construction for the 10 skewed labels at joint confidence 0.9 gives each point its own set at confidence 1 - 0.1/10 = 0.99 and takes the product. What is the per-point set, the size of the product, and how does it compare with step 4? Then state what the cited paper proves.",
      expectedOutcome:
        "A single label covers at most 0.9, below 0.99, so each per-point set is {0, 1} and the product has 2^10 = 1024 sequences, against 50 for the best joint set. The paper (arXiv 2509.04631) derives a strict finite-sample bound in which the exponent scales linearly with the number of samples and is proportional to the conditional entropy of the data, with dispersion as a second-order term; it shows methods based on the approximate conditional distribution can approach the bound and introduces a practical transductive prediction algorithm that surpasses Bonferroni methods.",
      hint: "The product set treats every point separately; the joint set spends its allowed error on whole sequences.",
      conceptsExplored: ["data-science-transductive-conformal-efficiency-bound","stat-multiple-testing","data-science-conformal-prediction"],
    },
  ],
};
