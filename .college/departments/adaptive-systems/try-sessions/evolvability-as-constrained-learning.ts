/**
 * Evolvability as Constrained Learning try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/evolvability-as-constrained-learning
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const evolvabilityAsConstrainedLearningSession: TrySessionDefinition = {
  id: "adaptive-systems-evolvability-as-constrained-learning-first-steps",
  title: "Evolvability: Learning With Only a Fitness Signal",
  description:
    "Evolve a Boolean conjunction on three bits by hand using only performance values, then watch the same loop get no signal on parity and see what neutral mutations and the input distribution change. Ends with what Fidalgo and Ye test (arXiv 2507.18666, 2025).",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Use three input bits, all 8 inputs equally likely, and score true as +1 and false as -1. The ideal function is f = x1 AND x2. Performance of a hypothesis h is the average of h(x) * f(x), which equals 1 - 2 * (fraction of inputs where h and f disagree). Compute the performance of the empty conjunction, which is true on every input.",
      expectedOutcome:
        "f is true on 2 of the 8 inputs, so the always-true hypothesis disagrees on 6. Performance is 1 - 2 * 6/8 = -0.5.",
      hint: "f is true exactly when x1 = x2 = 1, whatever x3 is.",
      conceptsExplored: ["adaptive-systems-evolvability-as-constrained-learning"],
    },
    {
      instruction:
        "A mutation adds or removes one variable. From the empty conjunction the mutations are x1, x2 and x3. Compute each one's performance and classify it, with tolerance 0.1, as beneficial (rises by more than 0.1), deleterious (falls by more than 0.1) or neutral.",
      expectedOutcome:
        "x1 and x2 each disagree with f on 2 inputs, so each scores 1 - 4/8 = 0.5. x3 disagrees on 4 inputs (001, 011, 101 and 110) and scores 0. All three are beneficial relative to -0.5, with x1 and x2 the best. The hypothesis learned something without ever seeing a labeled example, only three numbers.",
      hint: "For x3, list the inputs where x3 is true but f is false, then those where f is true but x3 is false.",
      conceptsExplored: ["adaptive-systems-evolvability-as-constrained-learning"],
    },
    {
      instruction:
        "Suppose x1 was selected. Its mutations are x1 AND x2, x1 AND x3, and the empty conjunction. Compute the three performances and classify them against the current 0.5.",
      expectedOutcome:
        "x1 AND x2 is the target and scores 1, beneficial. x1 AND x3 disagrees with f on 101 and 110 and scores 1 - 4/8 = 0.5, neutral. The empty conjunction scores -0.5, deleterious. Selection takes the beneficial mutation and the target is reached in two generations: for conjunctions, every step toward the target is rewarded.",
      hint: "x1 AND x3 is true on 101 and 111; f is true on 110 and 111.",
      conceptsExplored: ["adaptive-systems-evolvability-as-constrained-learning"],
    },
    {
      instruction:
        "Change the class to parities. Code each bit as +1 or -1; a hypothesis is the product of a chosen subset of the bits (the empty subset is the constant +1), and the ideal function is x1 * x2 * x3. Compute the performance of the empty subset and of its three mutations x1, x2 and x3.",
      expectedOutcome:
        "All four score exactly 0: under the uniform distribution the product of two different subsets of bits averages to 0, so every hypothesis except the target itself has performance 0. No mutation is beneficial. If only beneficial mutations may be adopted, the search never leaves its starting point.",
      hint: "h * f is itself a product of a non-empty subset of bits, and each bit averages to 0.",
      conceptsExplored: ["adaptive-systems-evolvability-as-constrained-learning"],
    },
    {
      instruction:
        "Now allow neutral moves: when no mutation is beneficial, pick one of the three one-bit changes at random; when the target is among them, it is beneficial and is taken. Starting from the empty subset, find the expected number of generations to reach x1 * x2 * x3. Then count the subsets for 20 bits.",
      expectedOutcome:
        "Let E3, E2, E1 be the expected generations from a hypothesis that differs from the target in 3, 2 or 1 bits. E1 = 1, E3 = 1 + E2, and E2 = 1 + (2/3) E1 + (1/3) E3, which gives E2 = 3 and E3 = 4. Neutral drift crosses the plateau in 4 generations on average. With 20 bits there are 2^20 = 1,048,576 subsets and a signal appears only one flip from the target, so the drift is a blind search: neutral mutations are what escapes a plateau, but they do not make parity evolvable.",
      hint: "From a subset two bits away, two of the three flips move closer and one moves back to the start.",
      conceptsExplored: ["adaptive-systems-evolvability-as-constrained-learning"],
    },
    {
      instruction:
        "Return to f = x1 AND x2 and the hypothesis x1, but change the input distribution: x2 always equals x1, x3 is free, so the four inputs 000, 001, 110, 111 are equally likely. Compute the performance of x1 and of its mutation x1 AND x2, and compare with step 3.",
      expectedOutcome:
        "On these four inputs x1 agrees with f everywhere, so x1 scores 1, and x1 AND x2 also scores 1. Adding x2 is now a neutral mutation, where under the uniform distribution it was beneficial (0.5 to 1). Fitness is always measured over a distribution, so which mutations count as progress, and whether a class is evolvable, depends on it.",
      hint: "When x2 copies x1, the conjunction x1 AND x2 is the same function as x1 on every input that occurs.",
      conceptsExplored: ["adaptive-systems-evolvability-as-constrained-learning"],
    },
    {
      instruction:
        "List the three things your hand runs showed: one class with a rewarded path and one without, the role of neutral moves on a plateau, and the effect of the input distribution. Compare them with the paper's reported findings.",
      expectedOutcome:
        "Fidalgo and Ye (arXiv 2507.18666, 2025) implement a genetic algorithm that simulates Valiant's model and run it on six Boolean function classes: monotone conjunctions, monotone disjunctions, parity, majority, general conjunctions and general disjunctions. They validate the known results (evolvability of monotone conjunctions, non-evolvability of parity), offer the first empirical evidence on majority and general Boolean classes, find sharp performance drops at intermediate dimensions, find neutral mutations essential for escaping fitness plateaus, and show that evolvability can depend strongly on the input distribution.",
      hint: "Steps 2 to 3, steps 4 to 5 and step 6 each match one of the paper's findings.",
      conceptsExplored: ["adaptive-systems-evolvability-as-constrained-learning"],
    },
  ],
};
