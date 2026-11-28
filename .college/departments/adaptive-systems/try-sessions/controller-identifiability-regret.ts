/**
 * Controller Identifiability Regret try-session (September-2026 arXiv).
 *
 * @module departments/adaptive-systems/try-sessions/controller-identifiability-regret
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const controllerIdentifiabilityRegretSession: TrySessionDefinition = {
  id: "adaptive-systems-controller-identifiability-regret-first-steps",
  title: "Controller Identifiability: Which Unknowns Cost Regret",
  description:
    "Solve one scalar LQR by hand, then test three structured unknowns against it: one the closed loop reveals, one it hides that changes the optimal gain, and one it hides that does not. The last step places the three cases in the regret classification of the paper (arXiv 2609.37063, 2026).",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the scalar plant x(t+1) = a x(t) + b u(t) + w(t) with a = 1, b = 1, unit-variance noise and stage cost x^2 + u^2. Solve the Riccati equation p = 1 + a^2 p / (1 + b^2 p) for p, then compute the optimal gain K = a b p / (1 + b^2 p) for the law u = -K x and the closed-loop coefficient a - b K.",
      expectedOutcome:
        "The equation reduces to p^2 - p - 1 = 0, so p = (1 + sqrt(5))/2 = 1.6180. The optimal gain is K* = p/(1 + p) = 0.6180 and the closed loop is x(t+1) = 0.3820 x(t) + w(t). The long-run average cost per step under this law is p times the noise variance, 1.6180.",
      hint: "Multiply both sides by 1 + p and collect terms; keep the positive root.",
      conceptsExplored: ["adaptive-systems-controller-identifiability-regret"],
    },
    {
      instruction:
        "Measure what a wrong gain costs. For a stabilizing gain K the average cost per step is (1 + K^2) / (1 - (a - b K)^2). Evaluate the excess over the optimal 1.618034 at K = K* + 0.05 and at K = K* + 0.10, carrying K* = 0.618034 to six decimals because the excess is a small difference. Then compare the sum of 1/t with the sum of 1/sqrt(t) for t from 1 to 10,000.",
      expectedOutcome:
        "The excess is 0.0074 at an error of 0.05 and 0.0284 at 0.10, about four times larger (3.87) when the error doubles: cost grows with the square of the gain error. The sums are 9.79 and 198.5. This is the textbook reason regret rates split: if squared gain error shrinks like 1/t the excess adds up like ln T, while a per-step excess of order 1/sqrt(t) adds up like 2 sqrt(T).",
      hint: "The stationary variance of x under gain K is 1 / (1 - (a - b K)^2), and each step costs (1 + K^2) x^2 on average.",
      conceptsExplored: ["adaptive-systems-controller-identifiability-regret"],
    },
    {
      instruction:
        "First structured unknown: a = 1 + theta with b = 1 known. Check whether the closed loop under the nominal law u = -K* x reveals theta, then recompute the optimal gain at theta = 0.1.",
      expectedOutcome:
        "Under the nominal law the closed-loop coefficient is 0.3820 + theta, so theta shows up directly in the data and no direction is invisible. At a = 1.1 the Riccati solution is p = 1.7738 and the optimal gain is 0.7034, against 0.6180 at theta = 0, so the gain derivative is nonzero: the finite difference (0.7034 - 0.6180)/0.1 is about 0.85, and the exact derivative at theta = 0 is about 0.83. Controller identifiability holds with nothing hidden: the branch the abstract assigns to logarithmic local minimax regret.",
      hint: "With b = 1 the Riccati equation becomes p^2 - a^2 p - 1 = 0.",
      conceptsExplored: ["adaptive-systems-controller-identifiability-regret","adaptive-systems-self-tuning-regulator"],
    },
    {
      instruction:
        "Second structured unknown: a = 1 + K* theta and b = 1 + theta, with K* = 0.618034 from step 1 (keep six decimals here; the comparison in the next step is a small difference). Compute the closed-loop coefficient a - b K* at theta = 0.1, then the optimal gain of that perturbed plant.",
      expectedOutcome:
        "At theta = 0.1 the plant is a = 1.061803, b = 1.1 and a - b K* = 1.061803 - 0.679837 = 0.381966, the nominal closed loop; the same cancellation holds for every theta, so data gathered under the nominal law cannot see theta. Yet the perturbed plant has p = 1.616551 and optimal gain 0.6387, not 0.6180. The direction is invisible and it moves the gain, so controller identifiability fails.",
      hint: "For general a and b with unit weights the Riccati equation is b^2 p^2 + (1 - a^2 - b^2) p - 1 = 0.",
      conceptsExplored: ["adaptive-systems-controller-identifiability-regret","adaptive-systems-functional-identifiability"],
    },
    {
      instruction:
        "Price the hidden direction. On the perturbed plant of step 4, compare the average cost per step of keeping the nominal gain K* with that plant's own optimum p. Explain why collecting more data under K* never closes the gap.",
      expectedOutcome:
        "Keeping K* gives the same closed loop and so the same cost, 1.618034, while the perturbed plant's optimum is 1.616551: a loss of about 0.0015 on every step. Because data under K* look identical for both plants, no amount of such data reveals which gain is right; the controller has to deviate from the nominal law to find out, and deviating has its own cost. This is the branch the abstract assigns to square-root local minimax regret.",
      hint: "Under u = -K* x both plants obey x(t+1) = 0.3820 x(t) + w(t). With another gain K the closed-loop coefficient is (1 - K) + theta (K* - K), which does depend on theta.",
      conceptsExplored: ["adaptive-systems-controller-identifiability-regret","adaptive-systems-extremum-seeking-control"],
    },
    {
      instruction:
        "Third structured unknown: keep a = 1 and b = 1, and add a second penalized state z with z(t+1) = theta (u(t) + K* x(t)) + v(t), where v is independent noise and the stage cost is x^2 + z^2 + u^2. Decide whether theta is visible under the nominal law and whether the optimal law changes with theta.",
      expectedOutcome:
        "Under u = -K* x the bracket is zero, so z(t+1) = v(t) for every theta: the direction is invisible. The optimal law does not change either. Any deviation from u = -K* x adds the non-negative cost theta^2 (u + K* x)^2 through z and leaves the rest of the problem as in step 1, so the nominal law still minimizes the total and the gain on (x, z) stays (0.6180, 0). An invisible direction that leaves the optimal gain unchanged is what controller identifiability permits.",
      hint: "Write the one-step cost-to-go: z enters only through its own squared value one step later, and z feeds nothing else.",
      conceptsExplored: ["adaptive-systems-controller-identifiability-regret"],
    },
    {
      instruction:
        "Place the three cases in the paper's classification (arXiv 2609.37063, 2026), and say what its policy estimates.",
      expectedOutcome:
        "Step 3 has nothing invisible and a nonzero gain derivative, the abstract's logarithmic local minimax regret case. Steps 4 and 5 fail the condition, its square-root case. Step 6 alone has a vanishing gain derivative, the case in which local minimax regret remains bounded; joined with the unknown of step 3 the condition still holds at the nominal parameter with a nonzero gain derivative. For that situation the paper constructs a certainty-equivalent policy that estimates only the visible parameter component and attains the logarithmic upper bound under controller identifiability; the abstract adds that the policy requires neither the horizon nor the noise law.",
      hint: "The abstract's three outcomes: logarithmic when the condition holds and the gain derivative is nonzero, square-root when the condition fails, bounded when the nominal gain derivative vanishes.",
      conceptsExplored: ["adaptive-systems-controller-identifiability-regret","adaptive-systems-functional-identifiability","adaptive-systems-self-tuning-regulator"],
    },
  ],
};
