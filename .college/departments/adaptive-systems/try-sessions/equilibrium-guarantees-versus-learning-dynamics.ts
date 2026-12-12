/**
 * Equilibrium Guarantees Versus Learning Dynamics try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/equilibrium-guarantees-versus-learning-dynamics
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const equilibriumGuaranteesVersusLearningDynamicsSession: TrySessionDefinition = {
  id: "adaptive-systems-equilibrium-guarantees-versus-learning-dynamics-first-steps",
  title: "Equilibrium Versus Dynamics: When the Bound Describes a Point Nobody Visits",
  description:
    "You compute an equilibrium and a Price of Anarchy by hand, then run two simple learning rules and watch them leave the equilibrium the static analysis relies on. The last step sets your numbers beside what the paper proves.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with the static picture. One unit of traffic chooses between a link with constant cost 1 and a link whose cost equals its load x. Find the equilibrium flow and its total cost, the flow that minimizes total cost x*x + (1 - x)*1, and the ratio of the two costs.",
      expectedOutcome:
        "At equilibrium everyone takes the variable link (x = 1), for total cost 1. The total cost x^2 + 1 - x is minimized at x = 1/2, where it equals 3/4. The ratio, the Price of Anarchy of this instance, is 1/(3/4) = 4/3.",
      hint: "The variable link never costs more than 1, so no one gains by leaving it. For the optimum, set the derivative 2x - 1 to zero.",
      conceptsExplored: ["adaptive-systems-equilibrium-guarantees-versus-learning-dynamics"],
    },
    {
      instruction:
        "Repeat the calculation with the variable link's cost replaced by x^2, then x^3. Record how the ratio grows with the degree p.",
      expectedOutcome:
        "The equilibrium cost stays 1. For p = 2 the optimum is at x = 1/sqrt(3), about 0.577, with cost about 0.615 and ratio about 1.626; for p = 3 the optimum is at x = 4^(-1/3), about 0.630, with cost about 0.528 and ratio about 1.896. The ratio grows slowly with p: 1.333, 1.626, 1.896.",
      hint: "Minimize x^(p+1) + 1 - x: the derivative vanishes where (p+1) x^p = 1.",
      conceptsExplored: ["adaptive-systems-equilibrium-guarantees-versus-learning-dynamics"],
    },
    {
      instruction:
        "Now a dynamic picture in the simplest possible game. Two players hold numbers x and y; x wants to lower the product xy and y wants to raise it, so the only equilibrium is (0, 0). Each takes a gradient step of size 0.1 at the same time: x becomes x - 0.1*y and y becomes y + 0.1*x. Start at (1, 0) and compute the squared distance from the equilibrium after 1 step and after 100 steps.",
      expectedOutcome:
        "After one step the state is (1, 0.1), with squared distance 1.01. Every step multiplies the squared distance by exactly 1.01, so after 100 steps it is 1.01^100, about 2.705 (distance about 1.645). The unique equilibrium repels the learning rule: play spirals outward and never approaches it.",
      hint: "Expand (x - 0.1y)^2 + (y + 0.1x)^2; the cross terms cancel.",
      conceptsExplored: ["adaptive-systems-equilibrium-guarantees-versus-learning-dynamics","adaptive-systems-optimization-algorithms-as-feedback-systems"],
    },
    {
      instruction:
        "Take a congestion game with two identical links, each costing its own load. A fraction x of a large population uses link 1. Each round the population reweights by multiplicative weights with rate a: the log-odds of link 1 change by -a*(2x - 1). Confirm that x = 1/2 is the equilibrium, then find the map's derivative there as a function of a and the range of a for which the equilibrium is stable.",
      expectedOutcome:
        "At x = 1/2 the log-odds do not change, so it is a fixed point, and it is also the cost-minimizing split with total cost 1/2. The derivative of the map at 1/2 is 1 - a/2. The equilibrium is stable when its magnitude is below 1, that is for 0 < a < 4, and repelling for a > 4.",
      hint: "Log-odds are ln(x/(1 - x)), whose derivative at 1/2 is 4. The new log-odds have derivative 4 - 2a, and dividing by 4 converts back to a derivative in x.",
      conceptsExplored: ["adaptive-systems-equilibrium-guarantees-versus-learning-dynamics"],
    },
    {
      instruction:
        "Simulate the map from x = 0.6 for a = 2 and for a = 6. For each, report where the orbit settles, the time average of x, and the time average of the total cost x^2 + (1 - x)^2.",
      expectedOutcome:
        "For a = 2 the first step gives about 0.5014 and the orbit converges to 0.5 with average cost 0.5. For a = 6 the first step gives about 0.311 and the orbit settles on a two-point cycle near 0.0707 and 0.9293. Its time average of x is still 0.5, exactly the equilibrium, but the time-averaged cost is about 0.869, far above the equilibrium cost of 0.5.",
      hint: "x_next = 1/(1 + exp(-(ln(x/(1 - x)) - a*(2x - 1)))). Discard the first few hundred iterates before averaging.",
      conceptsExplored: ["adaptive-systems-equilibrium-guarantees-versus-learning-dynamics","adaptive-systems-chain-recurrence-complete-lyapunov-functions"],
    },
    {
      instruction:
        "Read your step-5 result two ways. First, what would an analyst conclude who saw only the time-averaged strategy and the game's equilibrium? Second, what does the time-averaged cost say? State in one sentence which quantity a guarantee about learners should be attached to.",
      expectedOutcome:
        "The averaged strategy 0.5 matches the unique equilibrium, so a static reading reports cost 0.5 and no inefficiency in this game. The trajectory actually pays about 0.869 per round, roughly 1.74 times as much. A guarantee about learners has to be stated on the trajectory, for example a time-averaged cost along the orbit, not on the equilibrium the average happens to match.",
      hint: "The cost is convex in x, so averaging x first and then taking the cost understates the average of the cost.",
      conceptsExplored: ["adaptive-systems-equilibrium-guarantees-versus-learning-dynamics","adaptive-systems-soft-update-equilibrium-selection"],
    },
    {
      instruction:
        "Connect to the paper. Your step-2 ratios grew slowly with the degree p, and your step-5 map lost its equilibrium at a finite learning rate. Write down what the abstract of arXiv 2607.11752 says about each of these two quantities in non-atomic congestion games, which of the two it proves, and what it concludes.",
      expectedOutcome:
        "The abstract treats the tight sub-linear Θ(p/ln p) Price of Anarchy bounds of non-atomic congestion games, where p is the polynomial degree, as the established picture of a highly stable setting; what it proves is that under discrete-time learning the unique equilibrium destabilizes into Li-Yorke chaos and global attractors whose time-averaged inefficiency degrades exponentially as 2^p. It concludes that worst-case equilibrium frameworks need re-evaluating for dynamically grounded metrics. Your two-cycle is only a small illustration of destabilization, not the paper's construction.",
      hint: "Keep the two growth rates side by side: Θ(p/ln p) for the equilibrium bound, 2^p for the time-averaged inefficiency of the learned dynamics.",
      conceptsExplored: ["adaptive-systems-equilibrium-guarantees-versus-learning-dynamics","adaptive-systems-lorenz-predictability-limit"],
    },
  ],
};
