/**
 * Tempered Bayes Filter try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/tempered-bayes-filter
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const temperedBayesFilterSession: TrySessionDefinition = {
  id: "adaptive-systems-tempered-bayes-filter-first-steps",
  title: "Turning the Two Tempering Knobs",
  description:
    "Work two-state and scalar Gaussian examples by hand to see likelihood tempering move a belief between prior and data and posterior tempering change its entropy. You then match these textbook calculations to the tempered Bayes filter (arXiv 2512.02823, 2025).",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start from the prior (0.2, 0.8) over two states and an observation with likelihood (0.8, 0.2). Compute the Bayes posterior, then the likelihood-tempered posteriors proportional to prior × likelihood^λ for λ = 0.5 and λ = 2.",
      expectedOutcome:
        "Bayes: (0.16, 0.16) normalizes to (0.5, 0.5). λ = 0.5: (0.2 × √0.8, 0.8 × √0.2) normalizes to (1/3, 2/3), closer to the prior. λ = 2: (0.128, 0.032) normalizes to (0.8, 0.2), closer to the data. The likelihood exponent slides the belief between prior and observation.",
      hint: "Only the ratio matters: the tempered odds of state 1 are (0.2/0.8) × (0.8/0.2)^λ = 0.25 × 4^λ.",
      conceptsExplored: ["adaptive-systems-tempered-bayes-filter"],
    },
    {
      instruction:
        "Now temper a whole posterior. Take the belief (0.8, 0.2), which is the Bayes posterior from a uniform prior and the step 1 likelihood. Raise it to the power α and renormalize for α = 2 and α = 0.5, and compute the entropy in bits each time. Then raise the three-state belief (0.5, 0.3, 0.2) to α = 10.",
      expectedOutcome:
        "α = 2 gives (0.64, 0.04), which normalizes to (16/17, 1/17) ≈ (0.941, 0.059) with entropy ≈ 0.323 bits; α = 0.5 gives (2/3, 1/3) with ≈ 0.918 bits; the untempered belief has ≈ 0.722 bits. The ranking of states never changes. For (0.5, 0.3, 0.2), α = 10 gives ≈ (0.994, 0.006, 0.0001): large exponents push the belief onto its mode, the MAP point estimate.",
      hint: "Entropy in bits is -Σ p log2 p; exponents above 1 lower it and exponents below 1 raise it.",
      conceptsExplored: ["adaptive-systems-tempered-bayes-filter"],
    },
    {
      instruction:
        "Apply full-posterior tempering to the step 1 Bayes posterior (0.5, 0.5). What changes, and what does that say about the two knobs?",
      expectedOutcome:
        "Nothing changes: any power of (0.5, 0.5) renormalizes to (0.5, 0.5), whereas likelihood tempering moved the same update to (1/3, 2/3) or (0.8, 0.2). The likelihood exponent decides how prior and data are weighed; the posterior exponent reshapes whatever belief results, so they are different controls.",
      hint: "A uniform belief already has maximal entropy, and a power cannot reorder equal weights.",
      conceptsExplored: ["adaptive-systems-tempered-bayes-filter"],
    },
    {
      instruction:
        "Add the predict step. With a two-state chain that stays in its state with probability 0.9, push the untempered belief (0.8, 0.2) and the α = 2 belief (16/17, 1/17) forward one step. Compare the cost of tempering with that of prediction on an n-state grid.",
      expectedOutcome:
        "(0.8, 0.2) predicts to (0.74, 0.26) and (16/17, 1/17) to ≈ (0.853, 0.147), so tempering carries into the next prediction. Tempering is an elementwise power plus one normalization, O(n) work, while a dense prediction step is O(n²), so the tempered recursion adds no order of cost.",
      hint: "The predicted probability of state 1 is 0.9 p + 0.1 (1 - p).",
      conceptsExplored: ["adaptive-systems-tempered-bayes-filter","adaptive-systems-nonlinear-filter-stability-duality"],
    },
    {
      instruction:
        "Go Gaussian. Prior x ~ N(0, 1), observation y = x + v with assumed v ~ N(0, R) and R = 1, and y = 2 observed. Raising the Gaussian likelihood to the power λ is the same as replacing R by R/λ. Compute the Kalman gain, posterior mean and variance for λ = 1, 0.5 and 2, then temper the λ = 1 posterior with α = 2.",
      expectedOutcome:
        "λ = 1: gain 0.5, mean 1, variance 0.5. λ = 0.5 (R/λ = 2): gain 1/3, mean ≈ 0.667, variance ≈ 0.667. λ = 2 (R/λ = 0.5): gain 2/3, mean ≈ 1.333, variance ≈ 0.333. Tempering N(1, 0.5) with α = 2 gives N(1, 0.25): the mean stays put, the variance halves, and the entropy drops by (1/2) ln 2 ≈ 0.347 nats.",
      hint: "A Gaussian density raised to the power a is proportional to a Gaussian with the same mean and its variance divided by a.",
      conceptsExplored: ["adaptive-systems-tempered-bayes-filter"],
    },
    {
      instruction:
        "Suppose the model is wrong: the true noise variance is 4, not the assumed 1. Which λ makes the tempered update coincide with the correctly specified Kalman update, and what does it give for y = 2?",
      expectedOutcome:
        "λ = 1/4 makes R/λ = 4, so the tempered update is exactly the correct one: gain 1/(1 + 4) = 0.2, mean 0.4, variance 0.8, against the overconfident untempered gain 0.5 and mean 1. In this linear-Gaussian textbook case a misstated noise level is repaired completely by likelihood tempering applied at every step.",
      hint: "Set R/λ equal to the true variance and solve for λ.",
      conceptsExplored: ["adaptive-systems-tempered-bayes-filter","adaptive-systems-berk-nash-misspecified-model-equilibrium"],
    },
    {
      instruction:
        "Connect to the paper. State the modalities the tempered Bayes filter uses, its cost, what full-posterior tempering tunes, how the Bayes and MAP filters fit in, and what the linear Gaussian case gives, and match each to a step you worked.",
      expectedOutcome:
        "It improves estimation through likelihood tempering, full-posterior tempering and one newly introduced modality, with a recursive implementation of computational complexity no higher than the original Bayes filter (step 4). Full-posterior tempering tunes the level of entropy in the final belief (step 2). A region of the tempering space interpolates between the Bayes and MAP filters, recovering both as special cases, which step 2's push toward the mode illustrates in textbook form. The linear Gaussian case gives the tempered Kalman filter (steps 5 and 6, in textbook form). Analytical results give conditions for improved predictive performance, and empirical results show consistent gains in predictive accuracy over the Bayes filter baseline.",
      hint: "Keep the paper's statements separate from your textbook derivations: the abstract does not state the R/λ parametrisation or describe the third modality.",
      conceptsExplored: ["adaptive-systems-tempered-bayes-filter"],
    },
  ],
};
