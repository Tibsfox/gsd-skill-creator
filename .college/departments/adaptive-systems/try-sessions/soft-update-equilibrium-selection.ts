/**
 * Soft Update Equilibrium Selection try-session (Q4-2026 arXiv picks scan).
 *
 * @module departments/adaptive-systems/try-sessions/soft-update-equilibrium-selection
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const softUpdateEquilibriumSelectionSession: TrySessionDefinition = {
  id: "adaptive-systems-soft-update-equilibrium-selection-first-steps",
  title: "Soft Updates: Same Equilibria, Different Winners",
  description:
    "Two agents play a stag hunt and revise their acting values either by jumping to the new target or by moving part of the way. You will see the fixed points stay put while the update rate decides which equilibrium a mismatched start reaches.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the stag hunt where each player chooses Stag (S) or Hare (H): S against S pays 4, S against H pays 0, H pays 3 whatever the other does. Each agent keeps one acting value difference d = Q(S) - Q(H) and plays S when d > 0. Compute the target difference an agent learns when the opponent plays S, and when the opponent plays H, and list the pure Nash equilibria.",
      expectedOutcome:
        "Against S the target is 4 - 3 = 1; against H it is 0 - 3 = -3. The pure Nash equilibria are (S, S), where both targets equal 1, and (H, H), where both equal -3.",
      hint: "The target difference is the payoff of S minus the payoff of H given the opponent's current action.",
      conceptsExplored: ["adaptive-systems-soft-update-equilibrium-selection"],
    },
    {
      instruction:
        "Hard switching: both agents update at once with d_new = target, using the opponent's current action. Start from d_A = 0.5 (A plays S) and d_B = -0.5 (B plays H) and run four rounds.",
      expectedOutcome:
        "The pairs are (-3, 1), (1, -3), (-3, 1), (1, -3): the agents swap actions every round and never reach either equilibrium, a two-cycle.",
      hint: "In round one A sees B playing H so A's target is -3, and B sees A playing S so B's target is 1.",
      conceptsExplored: ["adaptive-systems-soft-update-equilibrium-selection"],
    },
    {
      instruction:
        "Soft updating: use d_new = d + beta * (target - d) with beta = 0.25 from the same start (0.5, -0.5). Compute the first two rounds and say where play settles.",
      expectedOutcome:
        "Round one gives (-0.375, -0.125), so both agents now play H; round two gives (-1.03125, -0.84375). Both targets stay -3, the gap to -3 shrinks by the factor 0.75 each round, and play settles at (H, H).",
      hint: "A: 0.5 + 0.25 * (-3 - 0.5) = -0.375. B: -0.5 + 0.25 * (1 + 0.5) = -0.125.",
      conceptsExplored: ["adaptive-systems-soft-update-equilibrium-selection","adaptive-systems-optimization-algorithms-as-feedback-systems"],
    },
    {
      instruction:
        "Find the fixed points of the soft update d_new = d + beta * (target - d) for any beta between 0 and 1, and compare them with the fixed points of hard switching.",
      expectedOutcome:
        "A fixed point needs beta * (target - d) = 0, so d = target for both agents whatever beta is: the fixed points are (1, 1) and (-3, -3) for every beta in (0, 1], the same as for hard switching. The step size cannot add or remove an equilibrium; it can only change the paths.",
      hint: "Divide by beta, which is not zero.",
      conceptsExplored: ["adaptive-systems-soft-update-equilibrium-selection"],
    },
    {
      instruction:
        "Find the basin boundary for a mismatched start d_A > 0 > d_B while the targets have not yet flipped. Write d_A(t) = -3 + (d_A + 3)(1 - beta)^t and d_B(t) = 1 + (d_B - 1)(1 - beta)^t, decide which agent changes sign first, and check your rule at beta = 0.1 on the starts (2, -0.5) and (1, -0.5).",
      expectedOutcome:
        "In the small-step limit, B turns to S first, giving (S, S), exactly when 1/(1 - d_B) > 3/(d_A + 3), that is when d_A > 3|d_B|; otherwise A turns to H first and play goes to (H, H). The rule holds whenever the two sign changes fall in different rounds. For (2, -0.5): 2 > 1.5, and at beta = 0.1 B turns positive in round 4 while A would only turn negative in round 5, so play reaches (S, S). For (1, -0.5): 1 < 1.5, so play reaches (H, H).",
      hint: "Both expressions share the factor (1 - beta)^t, so compare the thresholds it must fall below: 3/(d_A + 3) for A and 1/(1 - d_B) for B. Near the boundary a finite beta can push both below their thresholds in the same round, as (1.52, -0.5) does in round 4.",
      conceptsExplored: ["adaptive-systems-soft-update-equilibrium-selection"],
    },
    {
      instruction:
        "Repeat the start (2, -0.5) with beta = 0.5 and then with beta = 1. Compare the three outcomes for beta = 1, 0.5 and 0.1 and say what the ratio 3 : 1 in the rule from the previous step comes from.",
      expectedOutcome:
        "With beta = 0.5 both agents flip in the same round: (-0.5, 0.25), then (0.25, -1.375), then (-1.375, -0.1875), and play settles at (H, H). With beta = 1 it cycles, and with beta = 0.1 it reaches (S, S). Lowering beta moved this start from no equilibrium, to the safe equilibrium (H, H), to the cooperative one (S, S), while the equilibrium set never changed. The 3 : 1 ratio is the ratio of the target value differences, 3 against H and 1 against S.",
      hint: "With a large step both agents overshoot zero in one round, so the order of sign changes that decided the basin is lost.",
      conceptsExplored: ["adaptive-systems-soft-update-equilibrium-selection","adaptive-systems-tool-reliance-bistability"],
    },
    {
      instruction:
        "Connect the toy to Soft Decentralized Expected SARSA (arXiv 2611.33228, 2026). From its abstract, state what it proves about convergence and what it shows in the repeated Prisoner's Dilemma with memory, and match each claim to something you computed.",
      expectedOutcome:
        "The paper proves convergence to ε-greedy Nash equilibria in weakly acyclic stochastic games for sufficiently large batch sizes. In the repeated Prisoner's Dilemma with memory it shows that soft updating can reshape basins of attraction without changing the equilibrium set, which your fixed-point step illustrates; that in the deterministic limit basin bounds are governed by the Q-value differences between actions in the target policies, which your 3 : 1 rule mirrors in a simpler game; and that reducing the policy learning rate can favor either cooperative or competitive equilibria, which your beta comparison illustrates.",
      hint: "Your toy is deterministic and has no exploration, whereas the paper's agents keep persistent exploration; the paper derives its analytical basin bounds in what its abstract calls the deterministic limit.",
      conceptsExplored: ["adaptive-systems-soft-update-equilibrium-selection","adaptive-systems-self-consistent-adaptive-equilibrium"],
    },
  ],
};
