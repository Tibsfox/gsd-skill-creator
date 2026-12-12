/**
 * Gain-Bounded Online Controller Updates try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/gain-bounded-online-controller-updates
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const gainBoundedOnlineControllerUpdatesSession: TrySessionDefinition = {
  id: "adaptive-systems-gain-bounded-online-controller-updates-first-steps",
  title: "Controller Updates: Why Stable Plus Stable Can Be Unstable",
  description:
    "Build a two-by-two example where two stabilizing controllers destabilize the loop when alternated, then repair it with a gain bound and with a timing rule. The last step connects these to the update schemes of arXiv 2603.22469 (2026).",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Two controllers give closed loops x⁺ = A1 x and x⁺ = A2 x with A1 = [[0,2],[0,0]] and A2 = [[0,0],[2,0]]. Find the eigenvalues of each and compute A1² and A2².",
      expectedOutcome:
        "Both matrices are triangular with zero diagonal, so each has eigenvalues 0 and 0, and A1² = A2² = 0. Under either controller held fixed, every initial state is driven exactly to zero within two steps: each frozen loop is stable.",
      hint: "A1 maps (a, b) to (2b, 0); apply it twice.",
      conceptsExplored: ["adaptive-systems-gain-bounded-online-controller-updates"],
    },
    {
      instruction:
        "Now alternate: apply A1, then A2, then A1, then A2, starting from x = (0, 1). Record the state after each step and compute the product A2·A1.",
      expectedOutcome:
        "The states are (2, 0), (0, 4), (8, 0), (0, 16): the norm doubles at every step. A2·A1 = [[0,0],[0,4]], with eigenvalue 4, so each pair of updates multiplies the second coordinate by 4. Switching between two stabilizing controllers has destabilized the loop.",
      hint: "A2 maps (a, b) to (0, 2a).",
      conceptsExplored: ["adaptive-systems-gain-bounded-online-controller-updates"],
    },
    {
      instruction:
        "Replace the eigenvalue test with a gain test. The gain of a matrix (induced 2-norm) is its largest singular value. Find the gain of A1 and A2, then scale both by 0.4 to get B1 and B2 and repeat the alternation from (0, 1). Bound the norm after 10 steps of any switching sequence.",
      expectedOutcome:
        "A1 and A2 each have gain 2, so eigenvalues 0 hid a per-step amplification of 2. B1 and B2 have gain 0.8; alternating gives (0.8, 0) then (0, 0.64). Since every step multiplies the norm by at most 0.8, any switching sequence gives a norm of at most 0.8¹⁰ ≈ 0.107 times the initial one after 10 steps. A gain below 1 is a certificate that survives arbitrary switching.",
      hint: "The norm of a product is at most the product of the norms; spectral radii have no such property.",
      conceptsExplored: ["adaptive-systems-gain-bounded-online-controller-updates","adaptive-systems-recurrent-lyapunov-functions"],
    },
    {
      instruction:
        "Apply the small-gain argument to a loop. The plant is x⁺ = 0.5 x + w + u with output y = x, whose gain from (w + u) to y is 1/(1 − 0.5) = 2. The controller is any causal map from y to u with gain at most γ. Derive a bound on the size of y in terms of the size of w and evaluate it at γ = 0.25.",
      expectedOutcome:
        "‖y‖ ≤ 2(‖w‖ + γ‖y‖), so for 2γ < 1 the bound is ‖y‖ ≤ 2‖w‖/(1 − 2γ). At γ = 0.25 this is ‖y‖ ≤ 4‖w‖. The bound uses only the number γ, so it also holds for a memoryless controller u = k_t·y whose gain k_t changes at every step, as long as |k_t| ≤ 0.25 throughout.",
      hint: "Move the γ‖y‖ term to the left side before dividing.",
      conceptsExplored: ["adaptive-systems-gain-bounded-online-controller-updates","adaptive-systems-optimization-algorithms-as-feedback-systems"],
    },
    {
      instruction:
        "Test how conservative the gain condition is. For the same plant take the fixed controller u = −y (gain 1). Does the small-gain condition hold? Is the closed loop stable?",
      expectedOutcome:
        "The gain product is 2 × 1 = 2, which is not below 1, so the small-gain condition fails. Yet the closed loop is x⁺ = −0.5 x + w, which is stable. The gain condition is sufficient, not necessary: it gives up some stabilizing controllers in exchange for a guarantee that composes across updates.",
      hint: "Substitute u = −x into the plant equation.",
      conceptsExplored: ["adaptive-systems-gain-bounded-online-controller-updates"],
    },
    {
      instruction:
        "Return to A1 and A2 without rescaling them and repair the loop with timing instead: require every controller to stay in place for at least two steps before the next update. What happens to the state? Then, in the rescaled setting, decide whether the arbitrary matrix C = [[0.5,0],[0,−0.7]] may be swapped in at any time.",
      expectedOutcome:
        "Because A1² = A2² = 0, holding either controller for two steps sends the state exactly to zero, so with a minimum hold of two steps the loop is stable for any number of updates: a time rule on when updates happen restores stability. C has gain 0.7, below the 0.8 bound, so it may be swapped in at any time; nothing in the test asks whether C is a good controller for any cost.",
      hint: "A diagonal matrix has gain equal to its largest absolute diagonal entry.",
      conceptsExplored: ["adaptive-systems-gain-bounded-online-controller-updates","adaptive-systems-two-gate-guardrail"],
    },
    {
      instruction:
        "Connect to the paper. Which of your two repairs resembles a condition on controller gains and which a condition on update timing, and what does the paper state about its own schemes and about optimality?",
      expectedOutcome:
        "The 0.8 bound was a gain condition and the two-step hold was a timing condition; both are textbook illustrations for linear loops. The paper models each nonlinear neural-network controller as a causal operator with bounded ℓ_p-gain, derives gain-based conditions under which it may be updated online, and obtains two schemes, time-scheduled and state-triggered, that guarantee the closed loop remains ℓ_p-stable after any number of updates. It also shows stability is decoupled from controller optimality, allowing approximate or early-stopped controller synthesis.",
      hint: "Your matrix C was admitted on its gain alone; that is the decoupling in miniature.",
      conceptsExplored: ["adaptive-systems-gain-bounded-online-controller-updates","adaptive-systems-system-level-closed-loop-parametrization"],
    },
  ],
};
