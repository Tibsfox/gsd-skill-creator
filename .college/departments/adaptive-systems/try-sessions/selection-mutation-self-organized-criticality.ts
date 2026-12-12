/**
 * Selection-Mutation Self-Organized Criticality try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/selection-mutation-self-organized-criticality
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const selectionMutationSelfOrganizedCriticalitySession: TrySessionDefinition = {
  id: "adaptive-systems-selection-mutation-self-organized-criticality-first-steps",
  title: "Self-Organized Criticality: Branching Ratio, Spectral Radius and the Power-Law Tail",
  description:
    "Compute cascade sizes for a branching process below and at criticality, read the branching ratio off a small matrix, and see why only the critical case has a heavy tail. The branching examples are textbook illustrations; the final step states what the paper (arXiv 2604.15669, 2026) adds.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with the smallest cascade model. One change triggers on average sigma further changes, each of which does the same. Write the expected number of changes in generations 0, 1, 2, ... and sum them for sigma = 0.5 and sigma = 0.9.",
      expectedOutcome:
        "The expected generation sizes are 1, sigma, sigma^2, ..., a geometric series with sum 1/(1 - sigma). For sigma = 0.5 the mean cascade size is 2; for sigma = 0.9 it is 10. As sigma approaches 1 the mean grows without bound.",
      hint: "Each generation is the previous one multiplied by sigma.",
      conceptsExplored: ["adaptive-systems-selection-mutation-self-organized-criticality"],
    },
    {
      instruction:
        "Move to two agent types. Let M = [[0.4, 0.4], [0.4, 0.4]], where entry (i, j) is the mean number of type-i changes triggered by one type-j change. Find the eigenvalues of M and the expected total cascade started by one type-1 change.",
      expectedOutcome:
        "The eigenvalues are 0.8 and 0, so the spectral radius is 0.8. Since M*M = 0.8*M, the later generations add (0.4, 0.4)*(1 + 0.8 + 0.64 + ...) = (2, 2) to the seed (1, 0), giving (3, 2): 5 changes in total, which equals 1/(1 - 0.8).",
      hint: "The trace is 0.8 and the determinant is 0; the total is the first column of the inverse of (I - M).",
      conceptsExplored: ["adaptive-systems-selection-mutation-self-organized-criticality","math-perron-frobenius-centrality"],
    },
    {
      instruction:
        "Raise every entry of M to 0.5. Give the spectral radius and say what happens to the expected total cascade.",
      expectedOutcome:
        "The eigenvalues are 1 and 0, so the spectral radius is exactly 1. Each generation now has the same expected size as the one before (0.5 + 0.5 = 1 from a single seed), the series no longer converges, and I - M is singular: this is the marginal-stability point.",
      hint: "A perturbation multiplied by a matrix with spectral radius 1 neither dies out nor blows up along the leading eigenvector.",
      conceptsExplored: ["adaptive-systems-selection-mutation-self-organized-criticality","adaptive-systems-lyapunov-gradient-stability"],
    },
    {
      instruction:
        "Get the critical size distribution exactly in one case. Each change triggers either 0 or 2 further changes, each with probability 1/2 (so sigma = 1). Compute the probability that the whole cascade has size 1, 3, 5 and 7.",
      expectedOutcome:
        "P(1) = 1/2, P(3) = 1/8, P(5) = 1/16, P(7) = 5/128. In general a cascade of size 2n + 1 is a binary tree with n branching nodes, there are Catalan(n) such trees (1, 1, 2, 5, ...), and each has probability (1/2)^(2n + 1).",
      hint: "Size 5 can happen in 2 ways, depending on which of the two children branches; size 7 in 5 ways.",
      conceptsExplored: ["adaptive-systems-selection-mutation-self-organized-criticality"],
    },
    {
      instruction:
        "Read off the tail. For the cascade of step 4 the probability of size at least 2n + 1 is C(2n, n)/4^n, which is close to 1/sqrt(pi*n) for large n. Check the formula at n = 1 and n = 2 against step 4, then estimate it at n = 50 and n = 5000.",
      expectedOutcome:
        "At n = 1 it gives 2/4 = 1/2 = 1 - P(1); at n = 2 it gives 6/16 = 3/8 = 1/2 - 1/8. At n = 50 it is about 0.08 and at n = 5000 about 0.008: a hundred times larger cascade is only ten times rarer. That is a power-law tail, with size probabilities falling as size to the power -3/2.",
      hint: "1/sqrt(pi*50) is 1/sqrt(157.1), about 0.0798; multiplying n by 100 divides the value by 10.",
      conceptsExplored: ["adaptive-systems-selection-mutation-self-organized-criticality"],
    },
    {
      instruction:
        "Compare with a subcritical version: 2 further changes with probability 0.4, none with probability 0.6. Give sigma, the mean cascade size, and P(1) and P(3).",
      expectedOutcome:
        "sigma = 0.8 and the mean size is 1/(1 - 0.8) = 5. P(1) = 0.6 and P(3) = 0.4*0.6*0.6 = 0.144. Each extra branching node multiplies a tree's probability by 0.4*0.6 = 0.24 instead of 0.25, so large sizes are cut off exponentially and very large cascades effectively never occur.",
      hint: "A tree with n branching nodes and n + 1 leaves has probability 0.4^n * 0.6^(n + 1).",
      conceptsExplored: ["adaptive-systems-selection-mutation-self-organized-criticality"],
    },
    {
      instruction:
        "Connect to the paper. State what EvoSK is, where it settles, which identity ties steps 1 to 3 together there, and why the selection-mutation balance picks out the critical case of step 5 over that of step 6.",
      expectedOutcome:
        "In EvoSK agents learn on a Sherrington-Kirkpatrick landscape while the least fit are replaced; it self-organizes to the edge of ergodicity breaking, with scale-free avalanches (τ ≈ -1.5) and rewards beating any tuned non-evolutionary regime. Its cascade's branching ratio is the spectral radius of the learning dynamics' Jacobian, making critical branching and ergodicity breaking one marginal-stability condition. Subcritical cascades decay too fast to dislodge frozen agents, supercritical cascades shield them from selection, and only the critical power-law tail supplies the polynomial rate the balance requires.",
      hint: "No one sets sigma to 1 in the paper's system; replacement of the least fit moves it there.",
      conceptsExplored: ["adaptive-systems-selection-mutation-self-organized-criticality","adaptive-systems-two-time-scale-population-selection"],
    },
  ],
};
