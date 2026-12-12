/**
 * Drift Stability Plasticity Signature try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/drift-stability-plasticity-signature
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const driftStabilityPlasticitySignatureSession: TrySessionDefinition = {
  id: "adaptive-systems-drift-stability-plasticity-signature-first-steps",
  title: "Representational Drift: What Protecting Old Knowledge Leaves Free",
  description:
    "Use a two-weight linear chain to separate keeping an old behaviour from keeping an old internal code, then protect the old task three ways and measure drift and new-task error for each. The last step ties the toy to the replay and anchoring results in arXiv 2608.16141.",
  estimatedMinutes: 18,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the chain y = w2 * h with hidden value h = w1 * x. Old task A wants y = 2x. Start at (w1, w2) = (1, 2) and use x = 1 as a fixed probe. Record the probe's hidden value and output, then list three other weight pairs that give the same output for every x.",
      expectedOutcome:
        "The probe has h = 1 and y = 2. Any pair with w1 * w2 = 2 computes the same function, for example (2, 1), (4, 0.5) and (0.5, 4), with probe hidden values 2, 4 and 0.5. Behaviour fixes the product only; the internal code is free along a curve.",
      hint: "The output is w1 * w2 * x, so only the product matters to task A.",
      conceptsExplored: ["adaptive-systems-drift-stability-plasticity-signature"],
    },
    {
      instruction:
        "New task B reads the same hidden unit through a fixed weight of 1 and wants output 4x, so it needs w1 = 4. Protect task A by replay: require w1 * w2 = 2 to keep holding while B is learned. Find the new weights, both task outputs on the probe, and the drift, defined as the absolute change in the probe's hidden value.",
      expectedOutcome:
        "The weights become (4, 0.5). Task A's output is still 2, task B's output is 4 with zero error, and the probe's hidden value moved from 1 to 4, a drift of 3. Old behaviour is intact although the old code is gone.",
      hint: "Replay constrains outputs on old inputs; w2 is free to compensate for any change in w1.",
      conceptsExplored: ["adaptive-systems-drift-stability-plasticity-signature"],
    },
    {
      instruction:
        "Protect task A instead by anchoring the weights so strongly that they stay at (1, 2). Compute task B's output on the probe, its squared error, and the drift.",
      expectedOutcome:
        "Task B's output is 1 against a target of 4, a squared error of 9. The drift is 0 and task A is perfectly preserved. Freezing the code kept the old task and blocked the new one.",
      hint: "Task B's output on the probe equals w1.",
      conceptsExplored: ["adaptive-systems-drift-stability-plasticity-signature","adaptive-systems-drift-plus-penalty-continual-learning"],
    },
    {
      instruction:
        "Now combine replay with a graded anchor on the old representation: choose w1 to minimise (w1 - 4)^2 + lam * (w1 - 1)^2, then set w2 = 2 / w1 so task A stays exact. Solve for w1 and tabulate w1, w2, drift and task B's squared error for lam = 0, 1 and 9.",
      expectedOutcome:
        "The minimiser is w1 = (4 + lam)/(1 + lam). For lam = 0: w1 = 4, w2 = 0.5, drift 3, error 0. For lam = 1: w1 = 2.5, w2 = 0.8, drift 1.5, error 2.25. For lam = 9: w1 = 1.3, w2 about 1.538, drift 0.3, error 7.29. Task A is exact in every row; less drift means more new-task error.",
      hint: "Set the derivative 2 (w1 - 4) + 2 lam (w1 - 1) to zero.",
      conceptsExplored: ["adaptive-systems-drift-stability-plasticity-signature"],
    },
    {
      instruction:
        "Under plain replay, let three later tasks arrive in turn that need w1 = 2, then 3, then 4. After each, give w2, task A's output on the probe, and the cumulative drift from the starting code. Add a second probe x = -1 and say what about the pair of probe codes changes and what does not.",
      expectedOutcome:
        "w2 is 1, then 2/3, then 0.5; task A's output on the probe is 2 every time; drift from the start is 1, 2, 3, growing with the number of intervening tasks. The two probes' hidden values go from +1 and -1 to +4 and -4: their magnitudes change while their signs and their order stay the same, so the coarse organisation survives the drift.",
      hint: "Drift here is measured against the first snapshot, not against the previous task.",
      conceptsExplored: ["adaptive-systems-drift-stability-plasticity-signature"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2608.16141 and match steps 2 to 5 to its findings. State what the paper's experiments have that the toy does not.",
      expectedOutcome:
        "Step 2 and step 5 match experience replay preserving earlier tasks while representations drifted progressively with the number of intervening tasks, with coarse class organization persisting; step 3 matches an algorithm that strongly anchored weights nearly freezing representations; step 4 matches directly anchoring an old representation during replay suppressing drift and impairing acquisition of subsequent tasks. The paper shows this in convolutional networks on sequential image classification and recurrent networks on sequences of cognitive tasks; the toy's numbers are illustrative only.",
      hint: "The paper's conclusion is that drift's magnitude is shaped by the mechanism that protects old knowledge.",
      conceptsExplored: ["adaptive-systems-drift-stability-plasticity-signature","adaptive-systems-attractor-bifurcation-memory-formation"],
    },
  ],
};
