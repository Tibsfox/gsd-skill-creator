/**
 * Higher-Order Interaction Symmetry Breaking try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/higher-order-interaction-symmetry-breaking
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const higherOrderInteractionSymmetryBreakingSession: TrySessionDefinition = {
  id: "adaptive-systems-higher-order-interaction-symmetry-breaking-first-steps",
  title: "Higher-Order Interaction Symmetry Breaking: Why Pairs Deadlock and Groups Decide",
  description:
    "Work a two-option mean-field model by hand: find the even split, test whether a small lead grows or dies, and see the answer flip when recruitment needs a group. The model is this session's illustration of the idea in the paper (arXiv 2510.00853, 2025), not the paper's own equations.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Set up the illustration. Two options have committed fractions x1 and x2, and u = 1 - x1 - x2 is uncommitted. Each option changes at rate dx_i/dt = (a + b*x_i)*u - r*x_i: a is independent discovery, b is pairwise recruitment, r is abandonment. Take a = 0, b = 2, r = 1 and check whether x1 = 0.3, x2 = 0.2 is a rest point.",
      expectedOutcome:
        "u = 0.5. For option 1 the rate is 2*0.3*0.5 - 0.3 = 0; for option 2 it is 2*0.2*0.5 - 0.2 = 0. Any split with x1 + x2 = 0.5 is a rest point, so pure pairwise recruitment keeps whatever split it starts with and never amplifies a lead.",
      hint: "With a = 0 each rate factors as x_i*(b*u - r), which vanishes for every x_i once u = r/b.",
      conceptsExplored: ["adaptive-systems-higher-order-interaction-symmetry-breaking"],
    },
    {
      instruction:
        "Add independent discovery: a = 0.25, b = 1, r = 1. Find the symmetric rest point x1 = x2 = x by solving (0.25 + x)*(1 - 2x) = x.",
      expectedOutcome:
        "The equation becomes 2x^2 + 0.5x - 0.25 = 0, whose positive root is x = 0.25. So each option holds a quarter of the population and u = 0.5 stays uncommitted: an even split.",
      hint: "Expand the left side, collect terms, and use the quadratic formula; the discriminant is 0.25 + 2 = 2.25.",
      conceptsExplored: ["adaptive-systems-higher-order-interaction-symmetry-breaking","adaptive-systems-mean-field-phase-transition-order"],
    },
    {
      instruction:
        "Test the even split from step 2. Let d = x1 - x2 with x1 + x2 held fixed, so u does not change. Subtract the two rate equations to get the growth rate of d.",
      expectedOutcome:
        "dd/dt = (b*u - r)*d = (1*0.5 - 1)*d = -0.5*d. A small lead decays, so the even split is stable: with pairwise recruitment plus discovery the group is deadlocked between two equally good options.",
      hint: "The discovery term a*u is the same for both options and cancels in the difference.",
      conceptsExplored: ["adaptive-systems-higher-order-interaction-symmetry-breaking","adaptive-systems-cross-inhibition-collective-decision"],
    },
    {
      instruction:
        "Replace pairwise recruitment by a group rule: an uncommitted agent is recruited only by meeting two agents committed to the same option, so the rate is (a + c*x_i^2)*u - r*x_i. Take a = 0.125, c = 6, r = 1 and confirm that x1 = x2 = 0.25 is again a rest point.",
      expectedOutcome:
        "(0.125 + 6*0.0625)*0.5 = (0.125 + 0.375)*0.5 = 0.25 = r*x. The same even split, a quarter each with half uncommitted, is a rest point of the group model.",
      hint: "0.25 squared is 0.0625, and 6 times that is 0.375.",
      conceptsExplored: ["adaptive-systems-higher-order-interaction-symmetry-breaking"],
    },
    {
      instruction:
        "Repeat the lead test for the group model at the even split: with x1 + x2 fixed, the difference d grows at rate (2*c*x*u - r)*d. Evaluate it.",
      expectedOutcome:
        "2*6*0.25*0.5 - 1 = 1.5 - 1 = 0.5, so dd/dt = +0.5*d. A small lead now grows: the even split is unstable and the symmetry between the options breaks, although nothing distinguishes them.",
      hint: "The difference of c*x1^2 and c*x2^2 is c*(x1 + x2)*(x1 - x2), which is 2*c*x*d near the even split.",
      conceptsExplored: ["adaptive-systems-higher-order-interaction-symmetry-breaking","adaptive-systems-tool-reliance-bistability"],
    },
    {
      instruction:
        "Integrate the group model (a = 0.125, c = 6, r = 1) numerically from x1 = 0.26, x2 = 0.24 with a small time step until it stops changing, and record the final shares.",
      expectedOutcome:
        "The run settles near x1 = 0.76, x2 = 0.03 with about 0.21 uncommitted: a clear majority for the option that started slightly ahead. Starting from x1 = 0.24, x2 = 0.26 gives the mirror image, so which option wins is set by the initial fluctuation.",
      hint: "At an uneven rest point c*(x1 + x2)*u = r, so (x1 + x2)*(1 - x1 - x2) = 1/6 and x1*x2 = a/c.",
      conceptsExplored: ["adaptive-systems-higher-order-interaction-symmetry-breaking","adaptive-systems-conformity-induced-ergodicity-breaking"],
    },
    {
      instruction:
        "Connect to the paper. State in two sentences what your two lead tests showed, then state what the paper reports and by which methods.",
      expectedOutcome:
        "In the illustration a lead decays at rate -0.5 under pairwise recruitment and grows at rate +0.5 under group recruitment. The paper, for a model with multiple mutually exclusive options and both kinds of influence, shows with simulations and analytical mean-field solutions that pairwise communication alone can cause decision deadlock, while adding group interactions lets the system overcome stalemates and reach consensus.",
      hint: "Keep the two kinds of content apart: your numbers belong to the illustration, the deadlock and consensus finding belongs to the paper.",
      conceptsExplored: ["adaptive-systems-higher-order-interaction-symmetry-breaking"],
    },
  ],
};
