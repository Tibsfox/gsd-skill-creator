/**
 * System-Level Closed-Loop Parametrization try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/system-level-closed-loop-parametrization
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const systemLevelClosedLoopParametrizationSession: TrySessionDefinition = {
  id: "adaptive-systems-system-level-closed-loop-parametrization-first-steps",
  title: "System-Level Coordinates: Search Over Responses, Not Gains",
  description:
    "Work a scalar unstable plant by hand in two coordinate systems, the controller gain and the closed-loop responses, and see why the second makes stability a constraint instead of a hope. The plant and all numbers are this session's illustration, not taken from the cited tutorial.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the plant x(t+1) = 2 x(t) + u(t) + w(t) with static feedback u = k x. Write the closed loop, find the interval of stabilizing gains, and for k = -1.5 list x(1), x(2), x(3) and u(1), u(2), u(3) after an impulse w(0) = 1 from x(0) = 0.",
      expectedOutcome:
        "The closed loop is x(t+1) = (2 + k) x(t) + w(t), stable exactly when |2 + k| < 1, that is -3 < k < -1. For k = -1.5 the state is 1, 0.5, 0.25 and the input is -1.5, -0.75, -0.375: both decay by a factor 0.5 per step.",
      hint: "With no control the impulse would double every step; the gain moves the multiplier from 2 to 2 + k.",
      conceptsExplored: ["adaptive-systems-system-level-closed-loop-parametrization"],
    },
    {
      instruction:
        "Call the impulse responses Phi_x(j) = x(j) and Phi_u(j) = u(j). Express them as functions of k, then write the cost J(k) = sum of Phi_x(j)^2 + Phi_u(j)^2 in closed form and evaluate it at k = -1.5, k = -2 and k = -1.1.",
      expectedOutcome:
        "Phi_x(j) = (2 + k)^(j-1) and Phi_u(j) = k (2 + k)^(j-1), polynomials of growing degree in k. Summing the geometric series gives J(k) = (1 + k^2) / (1 - (2 + k)^2), a ratio that is finite only inside (-3, -1): J(-1.5) = 4.333, J(-2) = 5 and J(-1.1) = 11.63, rising without bound toward either edge.",
      hint: "The sum of r^(2(j-1)) over j from 1 is 1 / (1 - r^2) with r = 2 + k.",
      conceptsExplored: ["adaptive-systems-system-level-closed-loop-parametrization"],
    },
    {
      instruction:
        "Change coordinates. Show that any closed-loop responses must obey Phi_x(1) = 1 and Phi_x(j+1) = 2 Phi_x(j) + Phi_u(j), and check the k = -1.5 responses from step 1 against this for j = 1 and j = 2.",
      expectedOutcome:
        "The impulse gives Phi_x(1) = 1 and the plant equation applied to the responses gives the recursion. Check: 2(1) + (-1.5) = 0.5 = Phi_x(2), and 2(0.5) + (-0.75) = 0.25 = Phi_x(3). The condition is linear in the pair (Phi_x, Phi_u), although the same responses were nonlinear in k.",
      hint: "Feed the plant equation the impulse and read it one lag at a time.",
      conceptsExplored: ["adaptive-systems-system-level-closed-loop-parametrization"],
    },
    {
      instruction:
        "Design directly in the responses. Demand that the state response be zero from lag 3 on, and let v = Phi_u(1) be free. Use the recursion to find Phi_x(2) and the forced Phi_u(2). Which real values of v give a stable closed loop?",
      expectedOutcome:
        "Phi_x(2) = 2 + v and Phi_x(3) = 0 forces Phi_u(2) = -2(2 + v). Every real v gives responses that vanish after two lags, so every v is stabilizing: v = -2 is deadbeat (state 1, 0; input -2, 0), v = -1.5 gives state 1, 0.5, 0 and input -1.5, -1, and even v = 0 settles (state 1, 2, 0; input 0, -4). There is no unstable region to step into.",
      hint: "Stability is now the equality Phi_x(3) = 0, already built in; v only chooses among stable designs.",
      conceptsExplored: ["adaptive-systems-system-level-closed-loop-parametrization"],
    },
    {
      instruction:
        "Minimize the same cost over v: write the cost of the finite design as a function of v, find the minimizer, and compare with the best static gain, whose cost is 2 + sqrt(5), about 4.236, at k about -1.618.",
      expectedOutcome:
        "Cost(v) = 1 + (2 + v)^2 + v^2 + 4(2 + v)^2 = 1 + 5(2 + v)^2 + v^2, a convex quadratic with minimizer v = -5/3. Then Phi_x = (1, 1/3, 0), Phi_u = (-5/3, -2/3) and the cost is 13/3, about 4.333, within about 2.3 percent of 4.236 while guaranteeing the state is exactly zero after two steps. For comparison v = -1.5 costs 4.5 and deadbeat costs 5.",
      hint: "Set the derivative 10(2 + v) + 2v to zero.",
      conceptsExplored: ["adaptive-systems-system-level-closed-loop-parametrization"],
    },
    {
      instruction:
        "Realize the v = -1.5 design as a controller. Let it estimate the disturbance as the part of the state its own design did not predict, what(t-1) = x(t) - 0.5 what(t-2), where 0.5 is Phi_x(2), and apply u(t) = -1.5 what(t-1) - 1 what(t-2). Simulate the impulse w(0) = 1 from rest for four steps.",
      expectedOutcome:
        "x(1) = 1, so what(0) = 1 and u(1) = -1.5; x(2) = 2 - 1.5 = 0.5, what(1) = 0.5 - 0.5(1) = 0, so u(2) = -1; x(3) = 1 - 1 = 0 and everything stays zero. The simulated state 1, 0.5, 0 and input -1.5, -1 equal the designed responses. No static gain could do this, because a static gain only produces geometric responses: the realization is a controller with memory. Because it compares the state with the design's own prediction, it also clears within two steps any state the design did not predict. Reconstructing w from the plant model instead, as x(t) - 2 x(t-1) - u(t-1), reproduces this impulse but never corrects a state the plant reaches on its own, which then doubles every step.",
      hint: "Three separate objects are in play: the numbers (Phi_x, Phi_u), the controller that produces them, and the trajectory you just simulated. In general the estimate is what(t-1) = x(t) minus the sum over j >= 2 of Phi_x(j) what(t-j).",
      conceptsExplored: ["adaptive-systems-system-level-closed-loop-parametrization"],
    },
    {
      instruction:
        "Connect to the cited tutorial. Name, for this example, the design variables, the controller realization and the closed-loop behavior, and say what a learner updating v by gradient steps can rely on that a learner updating k cannot.",
      expectedOutcome:
        "Design variables: the response entries, here v. Realization: the disturbance-reconstructing controller of step 6. Closed-loop behavior: the simulated trajectory. Every v a learner reaches is a stabilizing design, while a step on k can leave (-3, -1). Whether it is safe to switch designs in the middle of a run is a separate question, the one gain-bounded online updates address. This is the principle the tutorial (arXiv 2612.12216, 2026) identifies for linear and nonlinear systems: stability and structural guarantees follow from constraints on the design variables in system-level coordinates, with applications including adaptation in time-varying networks and nonlinear policy learning.",
      hint: "Ask where the guarantee lives: in a check after the search, or in the shape of the search space.",
      conceptsExplored: ["adaptive-systems-system-level-closed-loop-parametrization","adaptive-systems-pac-bayes-controller-learning","adaptive-systems-gain-bounded-online-controller-updates"],
    },
  ],
};
