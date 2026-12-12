/**
 * Drift-Plus-Penalty Continual Learning try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/drift-plus-penalty-continual-learning
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const driftPlusPenaltyContinualLearningSession: TrySessionDefinition = {
  id: "adaptive-systems-drift-plus-penalty-continual-learning-first-steps",
  title: "Drift-Plus-Penalty: Let a Queue Set the Price of Forgetting",
  description:
    "You run a virtual-queue regulator by hand on a one-variable model of plasticity, find where it settles, and see how the control parameter trades early plasticity against accumulated forgetting. The final step relates the toy to the paper's guarantees.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Set up the smallest model. At each task the learner picks a plasticity x between 0 and 1. The new-task loss is (1 - x)^2 and the forgetting caused is x. The long-term requirement is average forgetting at most c = 0.25. Ignoring the requirement, what x would the learner pick, and by how much does it violate the budget per task? What constant x meets the budget with the least loss?",
      expectedOutcome:
        "Unconstrained, the learner picks x = 1 for loss 0 and forgetting 1, exceeding the budget by 0.75 per task. The best constant choice that meets the budget is x = 0.25, with loss 0.75^2 = 0.5625.",
      hint: "Loss falls as x rises, so the constraint binds at x = c.",
      conceptsExplored: ["adaptive-systems-drift-plus-penalty-continual-learning"],
    },
    {
      instruction:
        "Add the virtual queue. Start with Q = 0. At each task pick x to minimize V*(1 - x)^2 + Q*x, then update Q to max(Q + x - 0.25, 0). Derive the minimizing x as a function of Q and V, then run four tasks with V = 1.",
      expectedOutcome:
        "Setting the derivative -2V(1 - x) + Q to zero gives x = 1 - Q/(2V), clipped to [0, 1]. With V = 1: task 1 has x = 1 and Q becomes 0.75; task 2 has x = 0.625 and Q becomes 1.125; task 3 has x = 0.4375 and Q becomes 1.3125; task 4 has x = 0.34375 and Q becomes 1.40625. Plasticity falls as the queue fills.",
      hint: "With V = 1 the rule is x = 1 - Q/2.",
      conceptsExplored: ["adaptive-systems-drift-plus-penalty-continual-learning"],
    },
    {
      instruction:
        "Find where the loop settles for general V. The queue stops moving when x equals the budget 0.25. Solve for the resting queue length Q*, and for the factor by which the distance to Q* shrinks each task.",
      expectedOutcome:
        "x = 0.25 requires 1 - Q/(2V) = 0.25, so Q* = 1.5V. Substituting the rule into the update gives Q_next = Q + 0.75 - Q/(2V), so the gap to Q* is multiplied by 1 - 1/(2V) each task: 1/2 for V = 1 (your gaps were 1.5, 0.75, 0.375, 0.1875, 0.09375) and 7/8 for V = 4. The queue is bounded, and the resting forgetting equals the budget for every V.",
      hint: "Write Q = Q* - e and track e.",
      conceptsExplored: ["adaptive-systems-drift-plus-penalty-continual-learning","adaptive-systems-optimization-algorithms-as-feedback-systems"],
    },
    {
      instruction:
        "Notice what Q*/V is. Solve the constrained problem of step 1 with a fixed penalty instead: minimize (1 - x)^2 + lambda*x and find the lambda that makes x = 0.25. Compare it with Q*/V.",
      expectedOutcome:
        "The fixed-penalty minimizer is x = 1 - lambda/2, so lambda = 1.5 gives x = 0.25. Q*/V = 1.5 for every V: the scaled queue converges to the multiplier that a designer would otherwise have to know in advance. The queue finds the price of forgetting from the violations it has accumulated.",
      hint: "Divide the objective V*(1 - x)^2 + Q*x by V.",
      conceptsExplored: ["adaptive-systems-drift-plus-penalty-continual-learning","adaptive-systems-dual-variable-consensus-constraint-coordination"],
    },
    {
      instruction:
        "Measure the trade-off the parameter controls. Run ten tasks with V = 1 and with V = 4. For each, report the queue after task 10, the average forgetting over the ten tasks, and the average new-task loss.",
      expectedOutcome:
        "V = 1: the queue reaches about 1.499, average forgetting is about 0.400 and average loss about 0.413. V = 4: the queue reaches about 4.42, average forgetting is about 0.692 and average loss about 0.123. In both runs the total forgetting above budget equals the final queue (ten times 0.150 and ten times 0.442). A larger V buys more plasticity early and pays with a larger accumulated excess of forgetting, which stays bounded by Q* = 1.5V.",
      hint: "While the queue never hits zero, Q after T tasks equals the sum of (x - 0.25), so average forgetting is 0.25 + Q/T.",
      conceptsExplored: ["adaptive-systems-drift-plus-penalty-continual-learning","adaptive-systems-two-gate-guardrail"],
    },
    {
      instruction:
        "Connect to the paper. State which objects in your toy correspond to the elements named in the abstract of arXiv 2606.08452, and what the paper establishes that the toy does not.",
      expectedOutcome:
        "Your x-choice is the per-task minimization of current task loss, your Q is the virtual queue that tracks deviations from long-term stability on previously learned tasks, and V is the tunable control parameter. The paper does this for replay-based continual learning with a finite memory buffer (COLD, with COLD-ORACLE as a reference benchmark), establishes stability and convergence guarantees that characterize the stability-plasticity trade-off through that parameter, and reports that COLD consistently outperforms a broad range of state-of-the-art continual learning methods on standard benchmarks. The toy's numbers are yours, not the paper's.",
      hint: "The abstract gives no numerical results, so cite none.",
      conceptsExplored: ["adaptive-systems-drift-plus-penalty-continual-learning","adaptive-systems-drift-stability-plasticity-signature"],
    },
  ],
};
