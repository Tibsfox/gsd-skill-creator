/**
 * Planning as Relaxation Dynamics try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/planning-as-relaxation-dynamics
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const planningAsRelaxationDynamicsSession: TrySessionDefinition = {
  id: "adaptive-systems-planning-as-relaxation-dynamics-first-steps",
  title: "Planning by Relaxation: Clamp the Goal, Read the Gradient",
  description:
    "On a three-state corridor you solve the linear Bellman equation of a KL-regularized control problem, recover the optimal move from the desirability field, and watch a relaxing network reach that field with a usable action long before it converges.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take a corridor of states 0 - 1 - 2 with the goal at 2. Passive dynamics: from 0 move to 1; from 1 move to 0 or 2 with probability 1/2 each. Each step from a non-goal state costs q = ln 2, so exp(-q) = 1/2. Clamp z(2) = 1 and solve z(x) = exp(-q) times the sum over x' of p(x'|x) z(x') for z(0) and z(1).",
      expectedOutcome:
        "z(1) = (1/2)(z(0)/2 + 1/2) and z(0) = z(1)/2 give z(1) = 2/7 ≈ 0.286 and z(0) = 1/7 ≈ 0.143. The values v = -ln z are ln 3.5 ≈ 1.253 and ln 7 ≈ 1.946, the optimal costs-to-go of the KL-regularized problem.",
      hint: "Substitute z(0) = z(1)/2 into the equation for z(1) and solve one linear equation.",
      conceptsExplored: ["adaptive-systems-planning-as-relaxation-dynamics","adaptive-systems-risk-sensitive-control-renyi-divergence"],
    },
    {
      instruction:
        "Compute the optimal next-step distribution at state 1, u*(x'|1) proportional to p(x'|1) z(x'), and compare it with the change in ln z toward each neighbour.",
      expectedOutcome:
        "The weights (1/2)(1) for state 2 and (1/2)(1/7) for state 0 normalize to u*(2|1) = 7/8 and u*(0|1) = 1/8. Equivalently, ln z rises by ln 3.5 ≈ 1.253 toward the goal and falls by ln 2 ≈ 0.693 toward state 0, so the log-gradient points along the corridor to the goal: the optimal control is the passive dynamics tilted by z.",
      hint: "Normalize 1/2 and 1/14 by their sum, 8/14.",
      conceptsExplored: ["adaptive-systems-planning-as-relaxation-dynamics"],
    },
    {
      instruction:
        "Let a network find z by relaxing. Start from z = (0, 0, 1), hold the goal at 1, and apply the synchronous update z(0) <- z(1)/2, z(1) <- (z(0) + 1)/4 six times, recording u*(2|1) from the current values after each sweep.",
      expectedOutcome:
        "z(1) runs 0.25, 0.25, 0.281, 0.281, 0.285, 0.285 and z(0) runs 0, 0.125, 0.125, 0.141, 0.141, 0.143, approaching 2/7 and 1/7. The move from state 1 toward the goal is preferred from the first sweep on (u*(2|1) is 1, then 0.889, approaching 0.875), so a usable action exists long before the field converges: the transient is anytime.",
      hint: "Use the values from the previous sweep on both right-hand sides.",
      conceptsExplored: ["adaptive-systems-planning-as-relaxation-dynamics","adaptive-systems-recurrent-lyapunov-functions"],
    },
    {
      instruction:
        "Open a shortcut: let state 0 also connect directly to the goal, so the graph is a triangle and each non-goal state moves to each of its two neighbours with probability 1/2. Solve for z again and compute u* at state 0. Then remove the 0-2 transition and renormalize state 0's row so that it moves to state 1 with probability 1.",
      expectedOutcome:
        "By symmetry z(0) = z(1) = z, and z = (1/2)(z/2 + 1/2) gives z = 1/3. From state 0, u*(2|0) = (1/2)/(1/2 + 1/6) = 3/4, so the plan now prefers the shortcut. Removing the 0-2 transition and renormalizing state 0's row recovers the corridor and its values 1/7 and 2/7: a wall is a vanishing weight, and the field routes around it.",
      hint: "Without the renormalization, state 0 would keep probability 1/2 toward state 1 and lose the rest, giving z(1) = 4/15 and z(0) = 1/15 instead of the corridor's values.",
      conceptsExplored: ["adaptive-systems-planning-as-relaxation-dynamics"],
    },
    {
      instruction:
        "Make the cost weak: q = 0.01 in the corridor. Compute the expected number of passive steps to the goal as (I - Q)^(-1) times a vector of ones, where Q is the walk restricted to states 0 and 1, and compare v = -ln z with q times that expectation.",
      expectedOutcome:
        "Q = [[0, 1], [1/2, 0]] gives (I - Q)^(-1) = [[2, 2], [1, 2]] and expected steps 4 from state 0 and 3 from state 1. Solving exactly gives z(0) ≈ 0.9612 and z(1) ≈ 0.9708, so v ≈ 0.0396 and 0.0296, close to 0.01 times 4 and 3. Here the field is governed by (I - Q)^(-1), the Green's function of the walk's Laplacian I - P with the goal held fixed, and u*(2|1) ≈ 0.51 is close to passive.",
      hint: "The determinant of I - Q is 1/2; for the exact z, reuse z(1) = a/(2 - a^2) and z(0) = a z(1) with a = exp(-0.01).",
      conceptsExplored: ["adaptive-systems-planning-as-relaxation-dynamics","math-effective-resistance-laplacian"],
    },
    {
      instruction:
        "Multiply the goal clamp by 1000, so z(2) = 1000, and re-solve the corridor. What happens to z, to the differences of ln z, and to u*(2|1)?",
      expectedOutcome:
        "The equations are linear, so z scales to 1000/7 ≈ 142.9, 2000/7 ≈ 285.7 and 1000; ln z shifts by ln 1000 at every state, leaving its differences and u*(2|1) = 7/8 unchanged. In this linear model a readout of the log-gradient does not depend on the clamp amplitude.",
      hint: "Multiplying a solution of a linear homogeneous recursion by a constant gives another solution.",
      conceptsExplored: ["adaptive-systems-planning-as-relaxation-dynamics"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2609.13219 and match each toy step to its claims about the clamped network, the control problem it solves, the weak-cost limit and the simulations.",
      expectedOutcome:
        "The paper proves that the goal-locked activity field is the desirability field of a linearly-solvable Markov decision process, the exact optimum of the KL-regularized objective of Todorov, with recurrent weights representing transition probabilities and walls reflected by vanishing weights. A weak-cost limit returns the Green's function of the recurrent Laplacian, and simulations on mazes show near-shortest routes, an identity that survives a thousand-fold range of recall amplitude, the loss of 80% of place cells, and tens of thousands of states, low-rank updates of every plan after a local change, and an anytime transient.",
      hint: "Steps 1 and 2 are the control problem, step 3 the anytime transient, step 4 walls as vanishing weights, step 5 the weak-cost limit and step 6 the recall amplitude.",
      conceptsExplored: ["adaptive-systems-planning-as-relaxation-dynamics","data-science-variational-posterior-target-separation"],
    },
  ],
};
