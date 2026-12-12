/**
 * Discounted Optimal Control Stability Loss try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/discounted-optimal-control-stability-loss
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const discountedOptimalControlStabilityLossSession: TrySessionDefinition = {
  id: "adaptive-systems-discounted-optimal-control-stability-loss-first-steps",
  title: "Discounted LQR: When the Optimal Law Lets Go",
  description:
    "Work one scalar plant by hand to watch the discounted-optimal feedback lose stability as the discount factor falls, then see why the value function stops certifying stability and what a stabilizing near-optimal replacement costs, the questions de Brusse and coauthors answer in general (arXiv 2508.19599, 2025).",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take x(k+1) = 2x(k) + u(k) with cost the sum of x(k)^2 + u(k)^2 and no discount. With u = -Kx and value P*x^2, the Riccati equation reduces to P^2 - 4P - 1 = 0. Solve for P, then compute K = 2P/(1 + P) and the closed-loop pole 2 - K.",
      expectedOutcome:
        "P = 2 + sqrt(5), about 4.236, K is about 1.618 and the pole is about 0.382, inside the unit circle: the undiscounted optimum stabilizes an open-loop unstable plant, as stabilizability and detectability guarantee.",
      hint: "For a scalar plant, P = q + a^2*P - (a*b*P)^2/(r + b^2*P) clears to a quadratic once you multiply through by r + b^2*P.",
      conceptsExplored: ["adaptive-systems-discounted-optimal-control-stability-loss"],
    },
    {
      instruction:
        "Now weight stage k by gamma^k. The Riccati equation becomes gamma*P^2 + (1 - 5*gamma)*P - 1 = 0, with gain K = 2*gamma*P/(1 + gamma*P) and closed-loop pole 2/(1 + gamma*P). Compute P, K and the pole for gamma = 0.5 and gamma = 0.25.",
      expectedOutcome:
        "gamma = 0.5 gives P about 3.562, K about 1.281 and pole about 0.719, still stable. gamma = 0.25 gives P about 2.562, K about 0.781 and pole about 1.219, outside the unit circle: the optimal law lets the state grow by about 22% per step, although the plant is still stabilizable and the cost still detects the state.",
      hint: "The discounted scalar Riccati equation is P = q + gamma*a^2*P - (gamma*a*b*P)^2/(r + gamma*b^2*P); with a = 2 and b = q = r = 1 it clears to the stated quadratic.",
      conceptsExplored: ["adaptive-systems-discounted-optimal-control-stability-loss"],
    },
    {
      instruction:
        "Find the discount factor at which the closed-loop pole equals 1, and the limits of K and the pole as gamma tends to 0.",
      expectedOutcome:
        "The pole equals 1 when gamma*P = 1; substituting P = 1/gamma into the quadratic gives 2/gamma - 6 = 0, so gamma = 1/3, where P = 3 and K = 1. Below 1/3 the optimal law destabilizes. As gamma tends to 0, gamma*P tends to 0, K tends to 0 and the pole tends to the open-loop value 2: a myopic controller will not pay for control now to avoid cost later.",
      hint: "The pole 2/(1 + gamma*P) crosses 1 exactly when gamma*P crosses 1.",
      conceptsExplored: ["adaptive-systems-discounted-optimal-control-stability-loss"],
    },
    {
      instruction:
        "Substitute z(k) = gamma^(k/2)*x(k) and v(k) = gamma^(k/2)*u(k). Show that the discounted problem becomes an undiscounted one, identify the scaled plant, and check the scaled closed-loop pole for gamma = 0.25.",
      expectedOutcome:
        "The cost becomes the undiscounted sum of z^2 + v^2 for z(k+1) = sqrt(gamma)*(2z(k) + v(k)), a plant with a = 2*sqrt(gamma) and b = sqrt(gamma). Undiscounted LQR stabilizes this scaled plant: at gamma = 0.25 its pole is 0.5 times 1.219, about 0.610. All the guarantee says about the real plant is that its pole lies within 1/sqrt(gamma) = 2 in magnitude, and 1.219 does.",
      hint: "gamma^((k+1)/2) = sqrt(gamma)*gamma^(k/2), so one factor of sqrt(gamma) lands on the dynamics at every step.",
      conceptsExplored: ["adaptive-systems-discounted-optimal-control-stability-loss"],
    },
    {
      instruction:
        "Use the Bellman identity V(x) = stage cost + gamma*V(next x) with V(x) = P*x^2 to express V(next x) - V(x), then evaluate it per unit x^2 at gamma = 1 and at gamma = 0.25.",
      expectedOutcome:
        "V(next x) - V(x) = ((1 - gamma)*V(x) - stage cost)/gamma. At gamma = 1 it equals minus the stage cost, -(1 + 1.618^2), about -3.618, so the value function is a Lyapunov function. At gamma = 0.25 the stage cost is 1 + 0.781^2, about 1.610, while (1 - gamma)*P is about 1.921, so V rises by about 1.246 per unit x^2 each step: the optimal value no longer certifies stability, which is why value-function conditions must be sharpened.",
      hint: "Solve the Bellman identity for V(next x) first, then subtract V(x).",
      conceptsExplored: ["adaptive-systems-discounted-optimal-control-stability-loss","adaptive-systems-recurrent-lyapunov-functions"],
    },
    {
      instruction:
        "Any static gain K with 0.25*(2 - K)^2 < 1 has discounted cost J(K) = (1 + K^2)/(1 - 0.25*(2 - K)^2) per unit x(0)^2 at gamma = 0.25. Evaluate J at the optimal K, about 0.781, and at K = 1.1, then find the infimum of J over the stabilizing gains 1 < K < 3.",
      expectedOutcome:
        "J(0.781) is about 2.562, equal to P as it must be. K = 1.1 puts the pole at 0.9 and costs about 2.771, roughly 8.2% above optimal. On 1 < K < 3, J increases with K, so its infimum is approached as K falls to 1: 2/0.75, about 2.667, roughly 4.1% above optimal, but K = 1 itself leaves the pole at 1, so any real stability margin costs more. Stability is bought with a small, computable loss of optimality.",
      hint: "The cost of a fixed gain is a geometric series in gamma*(2 - K)^2, which converges only when that ratio is below 1.",
      conceptsExplored: ["adaptive-systems-discounted-optimal-control-stability-loss"],
    },
    {
      instruction:
        "Compare your example with the abstract of arXiv 2508.19599 and say which steps correspond to which of the paper's contributions.",
      expectedOutcome:
        "Steps 2 and 3 show the well-known failure the paper starts from: stabilizability and detectability are not enough when the discount factor is small. Step 5 is the kind of value-function reasoning whose conservatism the paper reviews before proposing novel (necessary and) sufficient conditions, still based on the optimal value function, for stability of the origin under the optimal closed loop. Step 6 matches its second scenario, where the optimal law is not stabilizing because of the discount factor and linear matrix inequality-based conditions and a variant of policy iteration construct stabilizing near-optimal static state-feedback laws. Your numbers illustrate the setting; they are not results from the paper.",
      hint: "The abstract states its contributions qualitatively and reports no numerical result, so match steps to claims, not to numbers.",
      conceptsExplored: ["adaptive-systems-discounted-optimal-control-stability-loss","adaptive-systems-cost-controllability-predictive-control"],
    },
  ],
};
