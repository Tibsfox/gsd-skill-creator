/**
 * Chain Recurrence Complete Lyapunov Functions try-session (November-2026 arXiv).
 *
 * @module departments/adaptive-systems/try-sessions/chain-recurrence-complete-lyapunov-functions
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const chainRecurrenceCompleteLyapunovFunctionsSession: TrySessionDefinition = {
  id: "adaptive-systems-chain-recurrence-complete-lyapunov-functions-first-steps",
  title: "Chain Recurrence: Where a Complete Lyapunov Function Cannot Decrease",
  description:
    "Compute epsilon-chains by hand on an interval map and a circle map to see why a complete Lyapunov function is strict only off the chain recurrent set, then connect the picture to the survey arXiv 2611.27887.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with the map f(x) = x^2 on the interval [0, 1]. Find its fixed points, write the first three points of the orbit of 0.5, and check whether L(x) = x decreases along orbits.",
      expectedOutcome:
        "The fixed points are 0 and 1. The orbit of 0.5 is 0.5, 0.25, 0.0625, heading to 0. Since x^2 < x for every x strictly between 0 and 1, L(x) = x strictly decreases along every orbit except at the two fixed points, where it is constant: L is a Lyapunov function that is strict off {0, 1}.",
      hint: "Solve x^2 = x, then compare x^2 with x on the open interval.",
      conceptsExplored: ["adaptive-systems-chain-recurrence-complete-lyapunov-functions","adaptive-systems-recurrent-lyapunov-functions"],
    },
    {
      instruction:
        "An epsilon-chain from x to y is a finite list x = x0, x1, ..., xn = y with n at least 1 and |f(x_i) - x_(i+1)| < epsilon at every step. With epsilon = 0.1, find the largest values x1 and x2 can approach in a chain starting at 0.5. Then find for which epsilon a chain from a point x back to x exists, and evaluate that threshold at x = 0.5.",
      expectedOutcome:
        "x1 must be below 0.25 + 0.1 = 0.35 and x2 below 0.35^2 + 0.1 = 0.2225; the bounds keep falling, so no 0.1-chain returns to 0.5. In general a chain from x back to x exists exactly when epsilon > x - x^2 = x(1 - x), which is 0.25 at x = 0.5. Because x(1 - x) is positive inside the interval, no interior point is chain recurrent: the chain recurrent set is {0, 1}, exactly where L stops decreasing.",
      hint: "Always jump upward by almost epsilon; if even that cannot hold the level x, nothing can.",
      conceptsExplored: ["adaptive-systems-chain-recurrence-complete-lyapunov-functions"],
    },
    {
      instruction:
        "Move to the circle, the interval [0, 1) with 0 and 1 glued, and the map f(x) = x + 0.1 sin^2(pi x) mod 1. Compute f(0.25) and f(0.5), find the fixed points, and decide whether a continuous function L on the circle can strictly decrease along every orbit other than the fixed point.",
      expectedOutcome:
        "f(0.25) = 0.3 and f(0.5) = 0.6; the only fixed point is 0, and every other point creeps forward to 1, which is 0 again, and comes from 0 in backward time. No such L exists: along the forward orbit of 0.5 the values of L strictly fall and tend to L(0), so L(0) < L(0.5), while along the backward orbit they strictly rise and tend to L(0), so L(0) > L(0.5). The fixed point is the only point whose orbit returns near itself, yet no Lyapunov function is strict off it.",
      hint: "sin^2(pi/4) = 0.5 and sin^2(pi/2) = 1. Use continuity of L at the fixed point from both sides.",
      conceptsExplored: ["adaptive-systems-chain-recurrence-complete-lyapunov-functions"],
    },
    {
      instruction:
        "Explain the obstruction with chains. On the same circle map, verify that 0.5, 0.8, 0.05, 0.3, 0.5 is a 0.25-chain from 0.5 to itself, then argue that a chain from 0.5 back to 0.5 exists for every epsilon.",
      expectedOutcome:
        "The images are f(0.5) = 0.6, f(0.8) = 0.8345, f(0.05) = 0.0524 and f(0.3) = 0.3655 to four decimals, so the four jumps are 0.2, 0.2155 (across the gluing point, from 0.8345 to 1.05), 0.2476 and 0.1345, all below 0.25. For any epsilon, follow the orbit until it is within epsilon/2 of 1, jump across the fixed point, then move forward in jumps smaller than epsilon and land on 0.5. Every point is chain recurrent, so the chain recurrent set is the whole circle and a complete Lyapunov function must be constant: Conley's theorem asks for strict decrease only off the chain recurrent set, and here nothing is off it.",
      hint: "A fixed point reached from one side and left from the other is a gate that an arbitrarily small jump opens.",
      conceptsExplored: ["adaptive-systems-chain-recurrence-complete-lyapunov-functions"],
    },
    {
      instruction:
        "Add a parameter: f_a(x) = x + 0.1 (sin^2(pi x) - a) mod 1. For a = 0.5 find the fixed points, compute f_a(0.5) and f_a(1), and show that no epsilon-chain with epsilon below 0.05 can leave 0.5 and come back. Compare the chain recurrent set at a = 0.5 with the one at a = 0.",
      expectedOutcome:
        "The fixed points are 0.25 (repelling) and 0.75 (attracting). f_a(0.5) = 0.55 and f_a(1) = 0.95, and f_a is increasing, so the arc [0.5, 1] is mapped into [0.55, 0.95]; a chain with epsilon below 0.05 that starts at 0.5 stays strictly between 0.5 and 1 and never returns to 0.5. The same trapping argument removes every non-fixed point, so the chain recurrent set is {0.25, 0.75}, and distance along the circle to 0.75 is a Lyapunov function strict off it. At a = 0 the two fixed points have merged and the chain recurrent set is the whole circle: it changes abruptly with the parameter.",
      hint: "sin^2(pi x) = 0.5 at x = 0.25 and 0.75. An interval mapped strictly inside itself traps all sufficiently fine chains.",
      conceptsExplored: ["adaptive-systems-chain-recurrence-complete-lyapunov-functions"],
    },
    {
      instruction:
        "State the general picture in your own words, then read the abstract of arXiv 2611.27887 and list what the survey adds to the two toy maps.",
      expectedOutcome:
        "On a compact metric space the chain recurrent set carries all recurrence, and off it a complete Lyapunov function strictly decreases, so every orbit outside the set is a one-way, gradient-like transit toward it. The survey by Bernardi, Sensi and Wiseman clarifies this relation between Lyapunov functions and chain recurrent sets, starting from a seminal paper by Conley and including recent advances by weak KAM theory for homeomorphisms and connections with the stationary Hamilton-Jacobi equation. To illustrate the distinctions between recurrent sets in a non-trivial case and their dependence on a parameter, it discusses a compartmental model from mathematical epidemiology and a fast-slow version of a prey-predator model with Allee effect.",
      hint: "Your steps 3 to 5 are a toy version of both themes: different notions of recurrence give different sets, and the set can jump when a parameter moves.",
      conceptsExplored: ["adaptive-systems-chain-recurrence-complete-lyapunov-functions"],
    },
  ],
};
