/**
 * Premature Cue Imprinting try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/premature-cue-imprinting
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const prematureCueImprintingSession: TrySessionDefinition = {
  id: "adaptive-systems-premature-cue-imprinting-first-steps",
  title: "Premature Cue Imprinting: When Writing During Recall Stores the Mistake",
  description:
    "Work a four-neuron Hopfield memory by hand, add a Hebbian write during retrieval, and find the strength at which the write stops helping recall and starts storing the cue's error. Then connect the toy threshold to the optimal plasticity strength reported in arXiv 2605.22254.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Store one pattern xi = (+1, +1, +1, +1) in N = 4 neurons with couplings J_ij = xi_i xi_j / 4 for i != j and zero diagonal. Present the cue s = (+1, +1, +1, -1). Compute the cue's overlap m = (xi . s)/4 and the local field h_i = sum_j J_ij s_j at every neuron, then update all neurons to the sign of their field.",
      expectedOutcome:
        "The overlap is 0.5. The fields are 0.25, 0.25, 0.25 at neurons 1 to 3 and 0.75 at neuron 4, all positive, so one update flips neuron 4 and returns the stored pattern. At the stored pattern every field is 0.75.",
      hint: "Neuron 4 hears three agreeing neighbours; each of the others hears two agreeing and one dissenting.",
      conceptsExplored: ["adaptive-systems-premature-cue-imprinting"],
    },
    {
      instruction:
        "Add a write during the read: before the state update, add (eta/4) s_i s_j to every off-diagonal coupling, using the current state s. Work out the extra field this write contributes at neuron i when the state is still s.",
      expectedOutcome:
        "The extra field is (eta/4) s_i times the sum over the three other neurons of s_j squared, which is 0.75 eta s_i: the write pushes every neuron toward whatever value it has now, right or wrong.",
      hint: "s_j squared is 1 for every neuron, so the sum over the other three neurons is 3.",
      conceptsExplored: ["adaptive-systems-premature-cue-imprinting"],
    },
    {
      instruction:
        "Take eta = 0.5. Write the cue into the couplings, then compute the total field at each neuron and update the state.",
      expectedOutcome:
        "Neurons 1 to 3 have field 0.25 + 0.375 = 0.625 and neuron 4 has 0.75 - 0.375 = 0.375. All are positive, so the state becomes the stored pattern: the moderate write weakened the correction at the wrong neuron but did not stop it.",
      hint: "At neuron 4 the stored pattern pulls up with 0.75 and the imprint of the cue pulls down with 0.75 eta.",
      conceptsExplored: ["adaptive-systems-premature-cue-imprinting"],
    },
    {
      instruction:
        "Keep eta = 0.5 and keep writing after retrieval: each further step adds (0.5/4) xi_i xi_j to the couplings. Compute the field at neuron 4, in the stored pattern, after k = 1, 2 and 3 such writes, and compare with the field 0.75 of the network without plasticity. Which network survives an opposing disturbance of size 1 at neuron 4?",
      expectedOutcome:
        "The field is 0.75 (1 + 0.5 k) - 0.375, giving 0.75, 1.125 and 1.5. Without plasticity it stays 0.75, so a disturbance of size 1 flips neuron 4; after two writes the plastic network holds. Writing the retrieved state feeds back to deepen the attractor, the toy version of positive delayed feedback.",
      hint: "The couplings are now (1 + 0.5 k)/4 times the stored-pattern term plus 0.5/4 times the cue term; the cue term contributes -0.375 at neuron 4.",
      conceptsExplored: ["adaptive-systems-premature-cue-imprinting","adaptive-systems-self-consistent-adaptive-equilibrium"],
    },
    {
      instruction:
        "Repeat step 3 with eta = 2, then write the resulting state once more and recompute the field at neuron 4. Find the value of eta at which neuron 4's field after the first write is exactly zero.",
      expectedOutcome:
        "With eta = 2 the fields are 1.75 at neurons 1 to 3 and 0.75 - 1.5 = -0.75 at neuron 4, so the state stays at the cue. A second write of the cue makes the field at neuron 4 equal to 0.75 - 3 = -2.25: the error is now a deepening attractor. The field is zero at eta = 1, the toy's boundary between retrieval and imprinting.",
      hint: "The same feedback that deepened the correct attractor in step 4 now deepens the wrong one.",
      conceptsExplored: ["adaptive-systems-premature-cue-imprinting"],
    },
    {
      instruction:
        "Generalize to N neurons and a cue with overlap m. At a wrong neuron the stored pattern contributes a correcting field (N m + 1)/N and the first write contributes -eta (N - 1)/N. Derive the largest eta that still allows correction, and evaluate it for N = 100 with 10 flipped bits and with 30 flipped bits.",
      expectedOutcome:
        "Correction needs eta < (N m + 1)/(N - 1), which gives 1 for the four-neuron case. For N = 100, 10 flipped bits give m = 0.8 and a bound of 81/99, about 0.818; 30 flipped bits give m = 0.4 and 41/99, about 0.414. The worse the cue, the less write-during-read the memory tolerates.",
      hint: "m = 1 - 2d/N for d flipped bits; for large N the bound is close to m itself.",
      conceptsExplored: ["adaptive-systems-premature-cue-imprinting"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2605.22254. State which part of your toy corresponds to each of its two findings, and name what the paper's setting has that the toy lacks.",
      expectedOutcome:
        "Step 4 matches the finding that moderate plasticity enlarges the basin of attraction and increases the maximum retrievable memory load through a positive delayed feedback; step 5 matches excessively strong plasticity imprinting the imperfect initial cue and creating spurious attractors. The paper treats extensively many stored random patterns, where crosstalk noise is colored and Gaussian, and its dynamical mean-field theory yields an optimal plasticity strength; the toy has one pattern and its numbers are not the paper's.",
      hint: "The toy threshold eta = 1 comes from one pattern and one flipped bit; the paper's optimum comes from the trade-off between memory stabilization against crosstalk noise from many patterns and premature cue imprinting.",
      conceptsExplored: ["adaptive-systems-premature-cue-imprinting","adaptive-systems-short-term-plasticity-trampoline-recall"],
    },
  ],
};
