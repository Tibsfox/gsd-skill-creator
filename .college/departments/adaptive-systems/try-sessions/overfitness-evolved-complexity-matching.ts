/**
 * Overfitness Evolved Complexity Matching try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/overfitness-evolved-complexity-matching
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const overfitnessEvolvedComplexityMatchingSession: TrySessionDefinition = {
  id: "adaptive-systems-overfitness-evolved-complexity-matching-first-steps",
  title: "Overfitness: Selection as Bayesian Model Comparison",
  description:
    "Work through the replicator equation as Bayes' rule, then watch a class of flexible types win or lose against a simple type exactly as Bayesian model comparison predicts, before asking what pure selection on types with memoryless fitness can and cannot register about environmental volatility.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Two types A and B start at frequencies 0.5 and 0.5 with fitnesses w_A = 2 and w_B = 1. Apply one discrete replicator step p_i' = p_i w_i / w_mean. Then treat A and B as hypotheses with prior 1/2 each and likelihoods proportional to 2 and 1, and apply Bayes' rule.",
      expectedOutcome:
        "Mean fitness is 0.5*2 + 0.5*1 = 1.5, so p_A' = 1/1.5 = 2/3 and p_B' = 1/3. Bayes' rule gives posteriors 2/3 and 1/3: the same numbers, with mean fitness playing the part of the evidence (the normalizer) and only fitness ratios mattering, just as only likelihood ratios matter.",
      hint: "Write both updates as old weight times a factor, divided by the sum of the new weights.",
      conceptsExplored: ["adaptive-systems-overfitness-evolved-complexity-matching","stat-conditional-probability"],
    },
    {
      instruction:
        "Make fitness a likelihood. Each generation the environment is H or T. A type's offspring develop the H phenotype with probability q and the T phenotype otherwise, and only offspring matching the environment survive, so fitness is proportional to q in H and to 1 - q in T. Start types with q = 0.8 and q = 0.5 at frequency 0.5 each and apply the environment H, then T.",
      expectedOutcome:
        "After H the weights are 0.5*0.8 = 0.4 and 0.5*0.5 = 0.25, so the q = 0.8 type has share 0.4/0.65 ≈ 0.615. After T the weights are 0.4*0.2 = 0.08 and 0.25*0.5 = 0.125, so its share is 0.08/0.205 ≈ 0.390. Each type's weight is its starting frequency times the product of the probabilities it assigned to what happened: a sequential posterior.",
      hint: "Keep unnormalized weights and divide only at the end; normalizing every generation gives the same shares.",
      conceptsExplored: ["adaptive-systems-overfitness-evolved-complexity-matching","adaptive-systems-growth-extinction-hedging-tradeoff"],
    },
    {
      instruction:
        "Pit a simple type against a flexible class. Half the population is the simple type with q = 1/2; the other half is spread evenly over subtypes with every q between 0 and 1. The environment runs H, H, T, T. Compute the simple type's weight (1/2)^4 and the flexible class's weight, the average of q^2 (1 - q)^2 over q, that is, its integral from 0 to 1. Then find the simple type's share.",
      expectedOutcome:
        "Simple: 1/16 = 0.0625. Flexible class: the integral is 1/30 ≈ 0.0333. The simple type's share is (1/16)/(1/16 + 1/30) = 15/23 ≈ 0.652. The flexible class contains the q = 1/2 subtype, yet as a class it loses, because most of its weight sat on subtypes betting on imbalances that did not occur: the Occam penalty of Bayesian model comparison, enforced here by selection.",
      hint: "The integral of q^a (1 - q)^b from 0 to 1 is a! b! / (a + b + 1)!.",
      conceptsExplored: ["adaptive-systems-overfitness-evolved-complexity-matching","data-science-jeffreys-approximate-bayes-factor"],
    },
    {
      instruction:
        "Repeat with the environment H, H, H, H. Compute both weights, the flexible class's share, and the mean q inside the flexible class.",
      expectedOutcome:
        "Simple: 1/16. Flexible: the integral of q^4 is 1/5. The flexible class's share is (1/5)/(1/5 + 1/16) = 16/21 ≈ 0.762, and inside it the subtypes are weighted by q^4, whose mean q is 5/6 ≈ 0.833. When the environment has structure the simple type cannot express, the simple type loses: underfitness. Which complexity wins is set by the environment, not by complexity itself.",
      hint: "The mean of q under weight q^4 is the integral of q^5 divided by the integral of q^4.",
      conceptsExplored: ["adaptive-systems-overfitness-evolved-complexity-matching"],
    },
    {
      instruction:
        "Let the environment run H, H, H, H and then T, T, T, T. Find the flexible class's share after the first four generations and the simple type's share after all eight. Then reorder the same eight states as H, T, H, T, H, T, H, T and recompute the final shares.",
      expectedOutcome:
        "After four H the flexible class leads with share 16/21 ≈ 0.762, as in the last step. After all eight its weight is the integral of q^4 (1 - q)^4, which is 1/630, against (1/2)^8 = 1/256 for the simple type, so the simple type's share is 630/886 ≈ 0.711: the subtypes that boomed on the transient run of H are the ones the run of T punishes, which is overfitness. The alternating order gives exactly the same final shares, because each weight is a product of per-generation factors and a product does not depend on order.",
      hint: "4! 4! / 9! = 576 / 362880.",
      conceptsExplored: ["adaptive-systems-overfitness-evolved-complexity-matching"],
    },
    {
      instruction:
        "Rappeport and Nitzan (arXiv 2508.03187, 2025) report that frequently changing environments decrease selected complexity, and place this among trends peculiar to evolution and not to learning. Use the last step to say what pure selection among fixed types, each with a fitness that depends only on the current environment, can and cannot register about how often the environment switches, and name candidate ingredients worth testing as sources of a volatility effect.",
      expectedOutcome:
        "In the last step the final shares depend only on how many H and T generations occurred, not on how often the environment switched, so selection among fixed types of this kind is blind to switching frequency. A volatility effect must therefore come from outside this toy; candidates to test include new types arising by mutation, types lost from a finite population, or fitness that depends on past environments. The abstract says only that such trends come from aspects peculiar to evolution and not to learning, without naming which, so the mechanism is left to the paper itself.",
      hint: "Ask what in the update rule could ever notice the order of the environments.",
      conceptsExplored: ["adaptive-systems-overfitness-evolved-complexity-matching","adaptive-systems-evolvability-as-constrained-learning"],
    },
  ],
};
