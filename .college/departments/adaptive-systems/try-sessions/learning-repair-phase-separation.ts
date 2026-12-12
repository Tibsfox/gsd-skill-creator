/**
 * Learning Repair Phase Separation try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/learning-repair-phase-separation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const learningRepairPhaseSeparationSession: TrySessionDefinition = {
  id: "adaptive-systems-learning-repair-phase-separation-first-steps",
  title: "Learning Repair Phase Separation: Why Repair Waits for Sleep",
  description:
    "Use a two-spring toy to see how specialization concentrates a learner's leverage in a few bonds, how a bond can repair itself by measuring its own share of energy, and why a learning drive acting at the same time corrupts that measurement. The numbers are this session's own illustration; the result for real spring networks is the cited paper's (arXiv 2611.22070).",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Two springs in series, stiffness k1 = 1 and k2 = 4, carry a pulling force F = 1. Compute each spring's extension x = F/k, its elastic energy k x^2/2, and its share of the total energy.",
      expectedOutcome:
        "The extensions are 1 and 0.25 and the energies 0.5 and 0.125, a total of 0.625, so the shares are 0.8 and 0.2. The softer spring carries four fifths of the energy; in this toy it dominates the response.",
      hint: "In series both springs feel the same force, so the softer one stretches more and stores more energy.",
      conceptsExplored: ["adaptive-systems-learning-repair-phase-separation"],
    },
    {
      instruction:
        "Treat the total extension X = x1 + x2 as the trained output. Compute the sensitivity dX/d(ln k_i) = -F/k_i for each spring and compare the ratio of sensitivities with the ratio of energy shares.",
      expectedOutcome:
        "X = 1.25. The sensitivities are -1 for spring 1 and -0.25 for spring 2, a ratio of 4, equal to the share ratio 0.8/0.2. In this series toy a bond's energy share is its share of the leverage over the output, so the dominant bond is where learning can still act.",
      hint: "Both the sensitivity and the energy of spring i are proportional to 1/k_i, so their shares coincide.",
      conceptsExplored: ["adaptive-systems-learning-repair-phase-separation"],
    },
    {
      instruction:
        "Score polarization with a toy count of contributing bonds: 1 divided by the sum of squared shares. Compute it for shares (0.5, 0.5) and (0.8, 0.2), and for four bonds with shares (0.25, 0.25, 0.25, 0.25) and (0.7, 0.1, 0.1, 0.1).",
      expectedOutcome:
        "The counts are 2, about 1.47 (1/0.68), 4 and about 1.92 (1/0.52). As dominance polarizes, fewer bonds carry the leverage, which is this toy's picture of lost capacity for new tasks. The paper identifies an exact algebraic relationship between the polarization of bond dominance and the remaining learning capacity; this count is not that relationship.",
      hint: "Equal shares give the largest count, the number of bonds; one bond holding everything gives a count of 1.",
      conceptsExplored: ["adaptive-systems-learning-repair-phase-separation"],
    },
    {
      instruction:
        "Repair the two-spring network: choose new stiffnesses with equal energy shares that keep the trained output X = 1.25. Solve 1/k1 + 1/k2 = 1.25 with k1 = k2.",
      expectedOutcome:
        "k1 = k2 = 1.6. Each extension is 0.625, X stays 1.25, the shares become 0.5 and 0.5, and the count of contributing bonds rises from about 1.47 back to 2. In this toy, repair restores capacity without undoing the learned output.",
      hint: "Equal stiffness in series means equal extension and equal energy.",
      conceptsExplored: ["adaptive-systems-learning-repair-phase-separation"],
    },
    {
      instruction:
        "Now let each bond estimate its share from random kicks. Use two separate springs, each from ground to its own node, with k1 = k2 = 1 and independent kicks of mean 0 and variance 1 at both nodes. During learning a drive of size 2 whose sign flips at random also acts on node 1 only. Compute each spring's mean energy, (mean squared force)/(2k), and the shares the bonds report.",
      expectedOutcome:
        "Spring 1 sees a mean squared force of 4 + 1 = 5, so its mean energy is 2.5; spring 2 sees 1, so 0.5. The reported shares are about 0.83 and 0.17, although the springs are identical and their true shares are 0.5 each. A repair rule acting on this reading would stiffen spring 1 to remove a dominance that is not there.",
      hint: "A bond sees only its total force. The sign-flipping drive has mean zero, so subtracting the average does not remove it, yet it still adds 4 to the mean square.",
      conceptsExplored: ["adaptive-systems-learning-repair-phase-separation"],
    },
    {
      instruction:
        "Separate the phases. Switch the drive off, repeat the measurement as a sleep phase, and write a schedule that alternates learning-only and repair-only phases.",
      expectedOutcome:
        "With the drive off both springs report mean energy 0.5 and share 0.5, the true values, so repair makes no false correction. This is the toy version of the paper's finding that separating learning and repair into wake-like and sleep-like phases removes the interference and improves continual-learning performance (arXiv 2611.22070).",
      hint: "The repair rule is unchanged; only the condition under which it measures has changed.",
      conceptsExplored: ["adaptive-systems-learning-repair-phase-separation"],
    },
    {
      instruction:
        "Compare this offline phase with the one in dreaming as a data-computation trade-off, and state in one sentence each what the two offline phases are for.",
      expectedOutcome:
        "Dreaming uses its offline phase to damp interference among stored patterns. Here the offline phase exists because a unit's self-measurement is biased while learning forces act, so the need for sleep comes from a measurement condition, not from an operation on stored content.",
      hint: "Ask what would go wrong if each offline step ran during learning instead.",
      conceptsExplored: ["adaptive-systems-learning-repair-phase-separation","adaptive-systems-dreaming-data-computation-tradeoff"],
    },
  ],
};
