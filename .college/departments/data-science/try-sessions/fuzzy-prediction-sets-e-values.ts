/**
 * Fuzzy Prediction Sets as E-Values try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/fuzzy-prediction-sets-e-values
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const fuzzyPredictionSetsEValuesSession: TrySessionDefinition = {
  id: "data-science-fuzzy-prediction-sets-e-values-first-steps",
  title: "Fuzzy Prediction Sets: Grading Every Candidate with an E-Value",
  description:
    "Start from a four-point conformal calibration set, build a conformal e-value for each candidate outcome, and see how one graded set holds a prediction set for every level, merges with others, and contains the classical conformal set as a special case.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take calibration nonconformity scores 1, 2, 3 and 4 (n = 4) and a test point whose candidate outcomes y have scores s(y) = 2, 5, 10 and 40. Compute the classical conformal p-value p(y) = (1 + number of calibration scores at least s(y)) / 5 for each candidate, and the classical set at alpha = 0.2, which keeps y when p(y) > alpha.",
      expectedOutcome:
        "p = 0.8 for s = 2 and p = 0.2 for s = 5, 10 and 40. At alpha = 0.2 the set keeps only the candidate with s = 2 and excludes the other three alike: it says nothing about whether s = 40 is a stronger exclusion than s = 5.",
      hint: "With n = 4 the smallest possible p-value is 1/5, so 0.2 is the smallest level at which anything can be excluded.",
      conceptsExplored: ["data-science-fuzzy-prediction-sets-e-values","data-science-conformal-prediction"],
    },
    {
      instruction:
        "Compute the soft-rank conformal e-value E(y) = (n + 1) s(y) / (sum of calibration scores + s(y)) = 5 s(y) / (10 + s(y)) for the same candidates. Then check that it is an e-value at the true outcome: if the five scores are exchangeable, what is the expected value of the test score divided by the sum of all five?",
      expectedOutcome:
        "E ≈ 0.833, 1.667, 2.5 and 4 for s = 2, 5, 10 and 40. The five ratios score/total sum to 1 and share one distribution under exchangeability, so each has mean 1/5, and E at the true outcome, five times that ratio, has expectation exactly 1: the e-value property.",
      hint: "The scores must be non-negative with a positive total. The e-value can never exceed n + 1 = 5.",
      conceptsExplored: ["data-science-fuzzy-prediction-sets-e-values","data-science-e-closure-principle","data-science-conformal-prediction"],
    },
    {
      instruction:
        "Read E as a fuzzy prediction set: candidate y is excluded at level alpha when E(y) ≥ 1/alpha, so its own exclusion level is 1/E(y). Compute that level for each candidate, list the excluded candidates at alpha = 0.4, and use Markov's inequality to bound the probability that the set at a pre-chosen alpha misses the true outcome.",
      expectedOutcome:
        "Exclusion levels are 1.2 (never excluded), 0.6, 0.4 and 0.25 for s = 2, 5, 10 and 40. At alpha = 0.4 the threshold is 2.5, so the candidates with s = 10 and s = 40 are excluded. Markov gives P(E(Y) ≥ 1/alpha) ≤ alpha, so each thresholded set covers the truth with probability at least 1 - alpha, and one function E holds a valid set for every level.",
      hint: "Unlike the classical set, the graded set separates s = 40, excluded from level 0.25 upward, from s = 5, excluded only from level 0.6 upward.",
      conceptsExplored: ["data-science-fuzzy-prediction-sets-e-values","data-science-confidence-distribution-likelihood-combination"],
    },
    {
      instruction:
        "Write the classical set of step 1 as an e-value, e(y) = 1{p(y) ≤ alpha} / alpha with alpha = 0.2. Give its values, check that its expectation at the true outcome is at most 1, and compare what it excludes at alpha = 0.2 with what the soft-rank e-value of step 2 excludes there.",
      expectedOutcome:
        "e(y) = 5 for s = 5, 10 and 40 and 0 for s = 2. With continuous scores the test score is the largest of the five with probability 1/5, so the expectation is (1/5)(5) = 1. At alpha = 0.2 the binary e-value excludes three candidates while the soft-rank e-value, always below 5, excludes none: a classical set is a fuzzy set whose e-value takes only the values 0 and 1/alpha, and the choice of e-value decides power at each level.",
      hint: "This is why optimality becomes a question about e-values: the best graded set depends on the e-value behind it.",
      conceptsExplored: ["data-science-fuzzy-prediction-sets-e-values","data-science-conformal-prediction","data-science-e-closure-principle"],
    },
    {
      instruction:
        "Merge two models. For one candidate at the same test point, model A gives e-value 4 and model B gives 1. Average them and decide exclusion at alpha = 0.4. Then compare with intersecting two classical 90% prediction sets.",
      expectedOutcome:
        "The average is 2.5, which reaches 1/0.4 = 2.5, so the candidate is excluded at alpha = 0.4. An average of e-values is an e-value under any dependence, by linearity of expectation, so the merged fuzzy set keeps its guarantee; intersecting two 90% sets guarantees only 80% coverage by the union bound.",
      hint: "A product of e-values is valid for independent experiments, but two models scoring the same test point are dependent, so average them.",
      conceptsExplored: ["data-science-fuzzy-prediction-sets-e-values","data-science-sequential-testing-by-betting"],
    },
    {
      instruction:
        "Let a decision-maker pick the level after seeing the data. Show that 1{E ≥ 1/alpha} / alpha ≤ E for every alpha, check it for E = 4 at alpha = 0.25, and conclude what holds in expectation for a data-dependent level alpha-hat.",
      expectedOutcome:
        "If E ≥ 1/alpha the left side is 1/alpha, which is at most E; otherwise it is 0. At E = 4 and alpha = 0.25 both sides equal 4. Taking expectations at the true outcome gives E[1{E(Y) ≥ 1/alpha-hat} / alpha-hat] ≤ 1, a guarantee that survives choosing the level after the fact.",
      hint: "This textbook inequality uses nothing but the e-value property; it is one way a graded set can serve a decision.",
      conceptsExplored: ["data-science-fuzzy-prediction-sets-e-values","data-science-e-closure-principle"],
    },
    {
      instruction:
        "Connect to Koning and van Meer (arXiv 2509.13130). State their key insight in one sentence and list the consequences their abstract draws from it.",
      expectedOutcome:
        "A fuzzy prediction set is an e-value. Hence fuzzy prediction sets inherit the merging properties of their e-value and offer richer guarantees to decision-makers; the authors show in what sense optimal e-values give rise to optimal fuzzy prediction sets; and applied to conformal prediction this yields optimal fuzzy conformal prediction sets and characterizes in what sense classical conformal prediction is optimal.",
      hint: "Steps 4 and 5 are small versions of this: the classical set as a two-valued e-value, and merging by averaging.",
      conceptsExplored: ["data-science-fuzzy-prediction-sets-e-values","data-science-conformal-prediction","data-science-e-closure-principle"],
    },
  ],
};
