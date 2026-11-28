/**
 * Consistent Model Chasing try-session (August-2026 arXiv scan).
 *
 * @module departments/adaptive-systems/try-sessions/consistent-model-chasing
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const consistentModelChasingSession: TrySessionDefinition = {
  id: "adaptive-systems-consistent-model-chasing-first-steps",
  title: "Consistent Model Chasing: One Spike, Then Deadbeat",
  description:
    "Play controller and adversary by hand on the scalar plant x_{t+1} = a x_t + u_t + w_t with |w_t| <= 1 and a in [-3, 3]. You derive why a peak of 1 + Delta cannot be beaten and watch midpoint selection after the spike, the setting Ho solves exactly (arXiv 2608.13651, 2026).",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Suppose the pole is known, a = 2. Apply deadbeat control u_t = -2 x_t and write x_{t+1}. Then argue that no controller, even one that knows a, can guarantee a peak below 1.",
      expectedOutcome:
        "With u_t = -2 x_t the plant gives x_{t+1} = w_t, so |x_t| <= 1 at every step. No controller does better: whatever u_t is, the adversary gives w_t the sign of a x_t + u_t, so |x_{t+1}| = |a x_t + u_t| + 1 >= 1. The summand 1 in the paper's value is this irreducible price of the disturbance.",
      hint: "Deadbeat control cancels the predicted next state exactly; only the disturbance is left.",
      conceptsExplored: ["adaptive-systems-consistent-model-chasing"],
    },
    {
      instruction:
        "Now a is unknown in [-3, 3] (Delta = 3) and x_0 = 0. Say what x_1 = u_0 + w_0 tells the controller about a. Then take x_1 = 1, find the adversary's best reply (a, w_1) to an arbitrary u_1, and find the u_1 that minimises the damage.",
      expectedOutcome:
        "Because x_0 = 0, x_1 does not depend on a, so the consistent set is still [-3, 3]. With x_1 = 1 the next state is x_2 = a + u_1 + w_1; the adversary picks |a| = 3 and |w_1| = 1 with the sign of u_1, so |x_2| = 3 + |u_1| + 1. The best choice is u_1 = 0, deadbeat control for the midpoint model a = 0, and the peak is 4 = 1 + Delta. Since the adversary can always force |x_1| >= 1 by giving w_0 the sign of u_0, no causal controller avoids a peak of at least 4.",
      hint: "The sign of a is unknown, so any nonzero u_1 can be matched by a pole of the same sign; if u_1 = 0 the adversary may pick either sign.",
      conceptsExplored: ["adaptive-systems-consistent-model-chasing"],
    },
    {
      instruction:
        "Play the worst case: a = 3, w_0 = 1, w_1 = 1, with u_0 = u_1 = 0. Compute x_2, then the set of poles consistent with the observed step, {a : |x_2 - a x_1 - u_1| <= 1} intersected with [-3, 3]. Apply deadbeat control for its midpoint and compute x_3.",
      expectedOutcome:
        "x_1 = 1 and x_2 = 3 + 0 + 1 = 4. Consistency requires |4 - a| <= 1, that is a in [3, 5], and intersecting with [-3, 3] leaves the single point a = 3. The controller applies u_2 = -3 * 4 = -12 and gets x_3 = 12 - 12 + w_2 = w_2, so |x_3| <= 1. In this play the largest possible spike is also fully informative: it identifies the pole exactly.",
      hint: "Set membership keeps every model that could have produced the data with some |w| <= 1 and discards the rest.",
      conceptsExplored: ["adaptive-systems-consistent-model-chasing"],
    },
    {
      instruction:
        "Play a gentler adversary: a = 2, w_0 = 1, w_1 = 0.5, again with u_0 = u_1 = 0. Compute x_2 and the consistent interval. Compare the worst-case |x_3| over all consistent poles for two selectors: the midpoint and the lower endpoint.",
      expectedOutcome:
        "x_2 = 2.5 and the consistent interval is [1.5, 3.5] cut to [1.5, 3]. The midpoint 2.25 has model error at most 0.75, so |x_3| <= 0.75 * 2.5 + 1 = 2.875. The endpoint 1.5 has error up to 1.5: the consistent pole a = 3 with w_2 = 1 gives x_3 = 3.75 + 1 = 4.75, above 1 + Delta = 4. The midpoint halves the worst-case model error over the models the data cannot tell apart; a poor selector exceeds the optimal peak.",
      hint: "After u_2 = -theta x_2 the next state is x_3 = (a - theta) x_2 + w_2.",
      conceptsExplored: ["adaptive-systems-consistent-model-chasing","adaptive-systems-functional-identifiability"],
    },
    {
      instruction:
        "See the architecture. At x_2 = 2.5, rewrite each of the controls u_2 = -3.75, u_2 = -5.625 and u_2 = -10 as u_2 = -theta_2 x_2 and say which theta_2 lie in the consistent interval [1.5, 3]. For u_2 = -10 compute the worst-case x_3.",
      expectedOutcome:
        "theta_2 = -u_2 / x_2 gives 1.5, 2.25 and 4. Any control at a nonzero state is deadbeat control for some model, so every controller is a deadbeat oracle fed by a model selector; only the selector differs. theta_2 = 4 is inconsistent with the data, and its worst case is a = 1.5 with w_2 = -1: x_3 = (1.5 - 4) * 2.5 - 1 = -7.25. The abstract makes the same move, writing theta_t := -u_t / x_t to exhibit every causal controller as an oracle-selector composition.",
      hint: "Divide the control by the state and flip the sign.",
      conceptsExplored: ["adaptive-systems-consistent-model-chasing"],
    },
    {
      instruction:
        "Test probing. Replace u_0 = 0 by a probe u_0 = 1, so the adversary's w_0 = 1 gives x_1 = 2. With u_1 = 0, compute the worst-case |x_2| and the width 2 / |x_1| of the interval of poles consistent with that step, and compare with the unprobed case x_1 = 1.",
      expectedOutcome:
        "The worst case is |x_2| = 3 * 2 + 1 = 7 instead of 4, while the interval consistent with the step has width 2 / 2 = 1 instead of 2 / 1 = 2. The probe does buy information, but only after a larger spike has been paid. This fits the abstract's verdict that probing is punished before it pays, and its remark that the optimal law contains no exploration mechanism, its learning purely passive.",
      hint: "The constraint |x_2 - a x_1 - u_1| <= 1 pins a to an interval of width 2 / |x_1| whatever the known u_1 is.",
      conceptsExplored: ["adaptive-systems-consistent-model-chasing","adaptive-systems-extremum-seeking-control"],
    },
    {
      instruction:
        "State the paper's result and read it against your numbers. Give the game value for Δ = 3 and for Δ = 10, say what each summand pays for, and contrast this kind of guarantee with a probabilistic confidence bound.",
      expectedOutcome:
        "The abstract gives γ*(Δ) = 1 + Δ for every Δ > 0: 4 for Δ = 3 and 11 for Δ = 10. The 1 is the irreducible price of the disturbance (step 1) and Δ the exact price of a single, unavoidable identification spike (steps 2 and 3). You derived the lower bound; that midpoint chasing attains it is the paper's theorem. The value is exact against every admissible pair (a, w), not a bound that holds with some probability, and the abstract adds that regret certificates are blind to the worst-case peak in both directions.",
      hint: "A game value is a guarantee against the worst admissible pair (a, w); a confidence bound allows a small probability of failure.",
      conceptsExplored: ["adaptive-systems-consistent-model-chasing","adaptive-systems-stochastic-behavioral-predictive-control"],
    },
  ],
};
