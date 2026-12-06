/**
 * Cost Controllability Predictive Control try-session (November-2026 arXiv).
 *
 * @module departments/adaptive-systems/try-sessions/cost-controllability-predictive-control
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const costControllabilityPredictiveControlSession: TrySessionDefinition = {
  id: "adaptive-systems-cost-controllability-predictive-control-first-steps",
  title: "Cost Controllability: Why a Horizon of Two Can Be Enough",
  description:
    "Work a scalar predictive controller by hand to see how a bound of optimal cost by stage cost decides whether a short horizon stabilises, then connect the bound to the input-constrained result of arXiv 2611.14393.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the system x+ = x + u with stage cost l(x, u) = x^2 + u^2 and no terminal cost. Write the horizon-two cost l(x, u0) + l(x1, u1) with x1 = x + u0, minimise it by hand, and compare the optimal value V_2(x) with the cheapest stage cost l*(x) = x^2.",
      expectedOutcome:
        "The last input is u1 = 0, and minimising x^2 + u0^2 + (x + u0)^2 gives u0 = -x/2. The optimal value is V_2(x) = x^2 + x^2/4 + x^2/4 = 1.5 x^2, so V_2(x) = 1.5 l*(x): the horizon-two cost controllability constant is gamma = 1.5.",
      hint: "With no terminal cost the final stage is cheapest at u1 = 0; then set the derivative in u0 to zero.",
      conceptsExplored: ["adaptive-systems-cost-controllability-predictive-control"],
    },
    {
      instruction:
        "Close the loop: apply u = -x/2, so x+ = x/2. Compute the stage cost actually paid, l(x, -x/2), and the drop V_2(x) - V_2(x+). What fraction of the paid stage cost is the drop?",
      expectedOutcome:
        "The paid stage cost is 1.25 x^2. V_2(x+) = 1.5 (x/2)^2 = 0.375 x^2, so the drop is 1.125 x^2, which is 0.9 of the paid stage cost. V_2 decreases along the closed loop, so it certifies that the state goes to zero.",
      hint: "Divide 1.125 by 1.25.",
      conceptsExplored: ["adaptive-systems-cost-controllability-predictive-control","adaptive-systems-recurrent-lyapunov-functions"],
    },
    {
      instruction:
        "Prove the general horizon-two statement. Assume only V_2(y) <= gamma l*(y) for every state y. Using V_2(x) = l(x, u*) + l*(x+) for the optimal first input u*, bound V_2(x+) and show V_2(x+) <= V_2(x) - gamma (2 - gamma) l(x, u*). Evaluate the guaranteed fraction for gamma = 1.5.",
      expectedOutcome:
        "V_2(x+) <= gamma l*(x+) = gamma (V_2(x) - l(x, u*)), and V_2(x) <= gamma l*(x) <= gamma l(x, u*); combining gives a drop of at least gamma (2 - gamma) l(x, u*). The guarantee is positive exactly when gamma is below 2. For gamma = 1.5 it is 0.75, consistent with the measured 0.9. This is the standard textbook argument and it is sufficient, not necessary.",
      hint: "Subtract V_2(x) from both sides of the first inequality, then replace the remaining V_2(x) by its upper bound gamma l(x, u*).",
      conceptsExplored: ["adaptive-systems-cost-controllability-predictive-control","adaptive-systems-recurrent-lyapunov-functions"],
    },
    {
      instruction:
        "Now make the plant unstable: x+ = 2x + u with the same stage cost x^2 + u^2. Repeat the horizon-two minimisation, read off gamma, and write the closed loop.",
      expectedOutcome:
        "Minimising u0^2 + (2x + u0)^2 gives u0 = -x, so x+ = x: the state never moves. V_2(x) = x^2 + x^2 + x^2 = 3 x^2, so gamma = 3, above the threshold 2, and the loop pays 2 x^2 at every step forever. The plant is controllable (u = -2x reaches zero in one step), yet the horizon-two controller is not asymptotically stabilising: controllability alone does not make a short-horizon loop stable.",
      hint: "The optimiser spends just enough input to halve the predicted next state 2x, then stops caring because the horizon ends.",
      conceptsExplored: ["adaptive-systems-cost-controllability-predictive-control","adaptive-systems-stochastic-controllability-kalman-rank-test"],
    },
    {
      instruction:
        "Repair the loop in two ways. (a) Keep horizon two but make control cheaper: l(x, u) = x^2 + u^2/4. (b) Keep the original cost and use horizon three, minimising x^2 + u^2 + V_2(2x + u) with V_2(y) = 3 y^2 from the previous step. Give the closed loop in each case and gamma in case (a).",
      expectedOutcome:
        "(a) u0 = -1.6 x, x+ = 0.4 x, and V_2(x) = x^2 + 0.64 x^2 + 0.16 x^2 = 1.8 x^2, so gamma = 1.8 is below 2 and the guaranteed drop fraction is 1.8 * 0.2 = 0.36. (b) u = -1.5 x and x+ = 0.5 x. Both a smaller constant and a longer horizon restore stability; the smaller the constant, the shorter the horizon the bound can certify.",
      hint: "For (a) solve u0/4 + (2x + u0) = 0; for (b) solve u + 3 (2x + u) = 0.",
      conceptsExplored: ["adaptive-systems-cost-controllability-predictive-control"],
    },
    {
      instruction:
        "See where the constant comes from. Suppose some feedback makes the stage costs along its trajectory satisfy l_k <= C s^k l*(x0) with C = 2 and s = 0.5. Bound V_N(x0) for every N. Then suppose instead only l_k <= l*(x0)/(k + 1), which still tends to zero, and add up the first three terms and the trend.",
      expectedOutcome:
        "With the exponential rate, V_N(x0) <= 2 (1 + 0.5 + 0.25 + ...) l*(x0) < 4 l*(x0) for every N, so gamma = 4 works uniformly in the horizon. With the 1/(k + 1) decay the partial sums are 1, 1.5, 1.833..., and they grow without bound, so convergence alone gives no uniform constant. A quantitative rate is what turns convergence into cost controllability; the paper's abstract draws the same line, saying a qualitative detectability-like property is sufficient for asymptotic convergence of the controller whereas cost controllability requires quantitative rates.",
      hint: "A geometric series with ratio s sums to 1/(1 - s); the harmonic series diverges.",
      conceptsExplored: ["adaptive-systems-cost-controllability-predictive-control"],
    },
    {
      instruction:
        "Add an input constraint |u| <= 1 to x+ = x + u with l = x^2 + u^2. From x0 = 4 and from x0 = 10, apply the saturated feedback u = -1 until the state is zero and total the cost. Then use |x_k| >= |x0| - k to bound from below the cost of any admissible control from x0 = 10 over ten or more steps. Compare each with l*(x0), and read the abstract of arXiv 2611.14393 against what you found.",
      expectedOutcome:
        "From 4 the cost is 17 + 10 + 5 + 2 = 34 = 2.125 l*(4); from 10 it is 395 = 3.95 l*(10). No admissible control from 10 can pay less than 100 + 81 + ... + 1 = 385 = 3.85 l*(10), so under an input constraint the ratio of cost to stage cost grows with the size of the state. The paper works in a constrained setting: it employs a saturated feedback to derive state-dependent bounds on the closed-loop cost for maximal monotone control systems subject to input constraints, states that cost controllability holds globally with semiglobal exponential rate, and shows that under the coercivity condition the MPC scheme without terminal conditions renders the equilibrium globally asymptotically stable with semiglobal exponential rate already for prediction horizon two.",
      hint: "The states under saturation are 4, 3, 2, 1, 0; each step costs x^2 + 1. The sum of the first ten squares is 385.",
      conceptsExplored: ["adaptive-systems-cost-controllability-predictive-control"],
    },
  ],
};
