/**
 * Consolidation Granularity try-session (memory-2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/consolidation-granularity
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const consolidationGranularitySession: TrySessionDefinition = {
  id: "adaptive-systems-consolidation-granularity-first-steps",
  title: "Consolidation Granularity: Find the Right Resolution",
  description:
    "You build a coarse-graining by hand, measure when it stops being autonomous, find the slow modes that persist as memory, and trace a risk curve whose minimum is at an intermediate granularity, the shape the cited paper reports for three memory models.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take a 4-state Markov chain with rows s1 = [0.5, 0.4, 0.05, 0.05], s2 = [0.4, 0.5, 0.05, 0.05], s3 = [0.05, 0.05, 0.5, 0.4], s4 = [0.05, 0.05, 0.4, 0.5]. Group the states into blocks A = {s1, s2} and B = {s3, s4}. For each state, compute the probability of moving into A and into B.",
      expectedOutcome:
        "s1 and s2 each go to A with probability 0.9 and to B with 0.1; s3 and s4 each go to B with 0.9 and to A with 0.1. Every member of a block gives the same block probabilities, so the coarse chain [[0.9, 0.1], [0.1, 0.9]] is exactly autonomous.",
      hint: "Sum each row over the columns of a block.",
      conceptsExplored: ["adaptive-systems-consolidation-granularity","math-perfect-colorings-equitable-partitions"],
    },
    {
      instruction:
        "Now change row s2 to [0.4, 0.4, 0.15, 0.05] and recompute. As this session's illustrative leakage score, take the largest difference, across members of the same block, in the probability of entering a given block.",
      expectedOutcome:
        "s2 now enters A with probability 0.8 while s1 still enters A with 0.9, so the illustrative leakage score is 0.1. The coarse state A no longer determines its own future: predicting the next block requires the detail you discarded.",
      hint: "Only the A block changed; B's rows still agree.",
      conceptsExplored: ["adaptive-systems-consolidation-granularity"],
    },
    {
      instruction:
        "Return to the original chain. Apply it to the vectors v1 = (1, -1, 0, 0), v2 = (0, 0, 1, -1) and v3 = (1, 1, -1, -1), multiplying each row of the matrix by the vector, and read off eigenvalues. Then compute each eigenvalue raised to the 10th power.",
      expectedOutcome:
        "v1 and v2 are eigenvectors with eigenvalue 0.1, and v3 has eigenvalue 0.8 (with the constant vector at eigenvalue 1). After 10 steps 0.8^10 is about 0.107 while 0.1^10 is 1e-10: within-block detail is forgotten fast and the A-versus-B distinction is the slow mode that persists.",
      hint: "v3 measures which block you are in; v1 and v2 measure where you are inside a block.",
      conceptsExplored: ["adaptive-systems-consolidation-granularity","adaptive-systems-koopman-generator-edmd-approximation"],
    },
    {
      instruction:
        "Eight situations require responses [0, 0, 0, 0, 1, 1, 3, 3]. Store k equal-width bins (k = 1, 2, 4, 8), each answering with its bin mean. Compute merge error as the mean squared gap between required response and bin mean, and add an illustrative estimation cost k/16 (as if 16 noisy samples of unit variance were shared among the bins). Total the two for each k.",
      expectedOutcome:
        "Merge errors are 1.5, 0.5, 0, 0 and estimation costs 0.0625, 0.125, 0.25, 0.5, giving totals 1.5625, 0.625, 0.25, 0.5. The minimum is at k = 4: coarser merges situations needing different responses, finer spends samples on distinctions that change no response.",
      hint: "With k = 2 the bins are [0, 0, 0, 0] with mean 0 and [1, 1, 3, 3] with mean 2.",
      conceptsExplored: ["adaptive-systems-consolidation-granularity","math-measure-quantization"],
    },
    {
      instruction:
        "Contrast two streams. In one, each day's reward is an independent draw from a fixed distribution; in the other, a hidden regime is chosen once at birth and fixes rewards for life, and the learner later meets situations from the other regime. Decide whether a single running average suffices in each case.",
      expectedOutcome:
        "In the self-averaging stream the running mean converges and one number summarizes the past. In the second stream the average blends regimes that need different responses, so the distinguishing experiences must be stored; this is the sense in which the paper says that when experience does not self-average, storage is necessary rather than efficient.",
      hint: "Ask whether more data makes the summary converge to one useful value.",
      conceptsExplored: ["adaptive-systems-consolidation-granularity","data-science-compression-spectrum"],
    },
    {
      instruction:
        "Connect to the cited paper. State its four requirements for a useful coarse-graining and the three models in which it finds an intermediate optimum, and say which earlier step illustrates each requirement.",
      expectedOutcome:
        "The coarse-graining must preserve future-relevant distinctions and generalize to novel experiences (step 4, where k = 2 merges and k = 8 spreads samples thin), support approximately autonomous coarse dynamics (steps 1 to 3), and justify its physical cost (the estimation term in step 4); step 5 adds that storage itself can be necessary. The paper reports future risk minimized at an intermediate granularity in a Willshaw associative memory, a metastable neural attractor and a stochastic affinity-maturation model.",
      hint: "The abstract lists the four requirements in one sentence.",
      conceptsExplored: ["adaptive-systems-consolidation-granularity"],
    },
  ],
};
