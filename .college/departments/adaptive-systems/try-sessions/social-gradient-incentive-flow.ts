/**
 * Social Gradient Incentive Flow try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/social-gradient-incentive-flow
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const socialGradientIncentiveFlowSession: TrySessionDefinition = {
  id: "adaptive-systems-social-gradient-incentive-flow-first-steps",
  title: "Social Gradient Flow: Steering a Game Without Its Sensitivities",
  description:
    "Work a one-agent quadratic game by hand, see that the social-cost gradient descends the planner's objective whatever the agent's cost curvature, then add a second agent and a fast learning loop. All numbers belong to this session's toy illustration, not to the paper.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "One agent picks an action x to minimise its private cost (c/2)x^2 - (a + p)x, where p is the planner's per-unit incentive. Take c = 2, a = 2. Find the best response x*(p), its value at p = 0, and the social cost S(x) = (1/2)(x - 3)^2 there.",
      expectedOutcome:
        "Setting the derivative cx - a - p to zero gives x*(p) = (2 + p)/2, so x*(0) = 1 and S = (1/2)(1 - 3)^2 = 2. The planner wants x = 3, which needs p = 4.",
      hint: "The agent's cost is a parabola in x; its minimum is where the slope is zero.",
      conceptsExplored: ["adaptive-systems-social-gradient-incentive-flow"],
    },
    {
      instruction:
        "Compute two derivatives at p = 0: the hypergradient d/dp of S(x*(p)), using the chain rule, and the social gradient S'(x) at x = x*(0). Note which one needs the agent's private number c.",
      expectedOutcome:
        "The hypergradient is S'(x*) times dx*/dp = (1 - 3)(1/2) = -1 and uses 1/c. The social gradient is S'(1) = -2 and uses only the observed action. They have the same sign, so both say: raise p.",
      hint: "dx*/dp = 1/c is the equilibrium sensitivity, which a planner facing information asymmetry does not know.",
      conceptsExplored: ["adaptive-systems-social-gradient-incentive-flow","adaptive-systems-extremum-seeking-control"],
    },
    {
      instruction:
        "Run the social-gradient law in discrete form with step 0.5: p becomes p - 0.5 S'(x*(p)). Start at p = 0 and list p and x*(p) for three updates. How does the gap x - 3 change each step?",
      expectedOutcome:
        "p goes 0, 1, 1.75, 2.3125 and x goes 1, 1.5, 1.875, 2.15625. The gap x - 3 is -2, -1.5, -1.125, -0.84375: it shrinks by the factor 0.75 each step, heading to x = 3 at p = 4.",
      hint: "The factor is 1 - 0.5/c with c = 2.",
      conceptsExplored: ["adaptive-systems-social-gradient-incentive-flow"],
    },
    {
      instruction:
        "Change the agent, not the planner: let c = 4 with the same a = 2 and the same planner code. Do one update from p = 0 and compare the gap before and after. Then write dS/dt along the continuous flow dp/dt = -S'(x*(p)) for a general c greater than 0.",
      expectedOutcome:
        "Now x*(0) = 0.5, the gap is -2.5, p becomes 1.25, x becomes 0.8125 and the gap is -2.1875, a factor 0.875. Along the flow dS/dt = -(1/c)(x - 3)^2, negative for every positive c: the planner descends without knowing c.",
      hint: "Chain rule: dS/dt = S'(x) (dx*/dp) (dp/dt).",
      conceptsExplored: ["adaptive-systems-social-gradient-incentive-flow"],
    },
    {
      instruction:
        "Two agents with coupled costs have equilibrium x*(p) solving M x = a + p with M = [[2, 1], [0, 2]]. Suppose the social gradient at the current joint action is g = (1, 1). Compute the hypergradient, which is the transpose of the inverse of M applied to g, and its inner product with g.",
      expectedOutcome:
        "The inverse of M is [[0.5, -0.25], [0, 0.5]], so the hypergradient is (0.5, 0.25). It is not parallel to g = (1, 1), yet the inner product is 0.75, which is positive: stepping against g still lowers the planner's objective.",
      hint: "The inner product equals g M^(-1) g, which is positive whenever the symmetric part of M is positive definite.",
      conceptsExplored: ["adaptive-systems-social-gradient-incentive-flow"],
    },
    {
      instruction:
        "Return to c = 2, a = 2 and let the agent learn instead of jumping to equilibrium: x becomes x - alpha (2x - 2 - p), while p becomes p - eta (x - 3), both updates computed from the pair (x, p) as it was before this step. Simulate from x = 1, p = 0 with (alpha, eta) = (0.4, 0.01) for 2000 steps, then with (0.1, 3) for 100 steps.",
      expectedOutcome:
        "With the slow planner the pair settles near x = 3, p = 4 (about 2.9999 and 3.9998 after 2000 steps); the slow eigenvalue of the update matrix is about 0.995, matching 1 - eta/c from the equilibrium-response law. With the fast planner the determinant of the update matrix is 1.1, so the pair oscillates with growing amplitude.",
      hint: "The update matrix on (x, p) is [[1 - 2 alpha, alpha], [-eta, 1]]; its determinant is 1 - 2 alpha + alpha eta. Feeding the freshly updated x into the p update would give a different matrix.",
      conceptsExplored: ["adaptive-systems-social-gradient-incentive-flow","adaptive-systems-two-time-scale-population-selection","math-multiple-time-scales-method"],
    },
    {
      instruction:
        "Match each thing you computed to a claim in the abstract of arXiv 2604.11346: the sign agreement in steps 2, 4 and 5, the convergence in step 3, and the slow and fast planner runs in step 6.",
      expectedOutcome:
        "Steps 2, 4 and 5 illustrate the proved statement that the social cost gradient is a descent direction for the planner's objective, irrespective of the agent cost landscape. Step 3 illustrates convergence to the unique socially optimal incentive when equilibrium responses are observable. Step 6 illustrates the flow as the slow-timescale limit of a two-timescale interaction, with convergence for any agent learning rule that asymptotically tracks the equilibrium.",
      hint: "The toy shows the shape of each claim; the paper's proofs cover general agent cost landscapes, not just quadratics.",
      conceptsExplored: ["adaptive-systems-social-gradient-incentive-flow","adaptive-systems-self-consistent-adaptive-equilibrium"],
    },
  ],
};
