/**
 * Critical Patch Size Nonlocal Dispersal try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/critical-patch-size-nonlocal-dispersal
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const criticalPatchSizeNonlocalDispersalSession: TrySessionDefinition = {
  id: "adaptive-systems-critical-patch-size-nonlocal-dispersal-first-steps",
  title: "Critical Patch Size: When Boundary Losses Beat Growth",
  description:
    "Compute the classical critical patch size for growth with diffusion, rebuild it on a lattice where a nearest-neighbour kernel can be swapped for a peaked, long-reaching one, and compare with the paper's two thresholds (arXiv 2601.06681, 2026).",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the classical linear patch model du/dt = D d^2u/dx^2 + r u on 0 < x < L with u = 0 at both ends, so individuals reaching the edge are lost. Insert u = e^(st) sin(pi x / L), find the growth rate s, and find the length at which s = 0.",
      expectedOutcome:
        "s = r - D pi^2 / L^2, so the population grows only if L > L* = pi sqrt(D / r). For D = 1 and r = 1, L* = pi, about 3.14: a patch of length 2 has s of about -1.47 and dies out, while length 4 has s of about +0.38 and persists.",
      hint: "The sine is the slowest-decaying shape that vanishes at both edges; higher modes sin(n pi x / L) lose faster.",
      conceptsExplored: ["adaptive-systems-critical-patch-size-nonlocal-dispersal"],
    },
    {
      instruction:
        "Compute L* for D = 4, r = 1 and for D = 1, r = 4, and explain the trade-off in words.",
      expectedOutcome:
        "L* = 2 pi, about 6.28, for D = 4 and L* = pi / 2, about 1.57, for r = 4: L* scales as sqrt(D / r). Faster spreading carries more individuals across the edge, so the patch must be larger; faster growth replaces losses, so a smaller patch suffices.",
      hint: "Quadrupling D doubles the critical length; quadrupling r halves it.",
      conceptsExplored: ["adaptive-systems-critical-patch-size-nonlocal-dispersal"],
    },
    {
      instruction:
        "Rebuild the model on a lattice of N cells (this session's toy). Each generation every cell multiplies by R = 1.2, then each individual stays with probability 0.5 or moves one cell left or right with probability 0.25 each, and anyone leaving the patch is lost. The patch matrix is tridiagonal with 0.5 on the diagonal and 0.25 beside it, with largest eigenvalue 0.5 + 0.5 cos(pi/(N+1)). Find the smallest N at which 1.2 times that eigenvalue exceeds 1.",
      expectedOutcome:
        "The eigenvalue is 0.5, 0.75, 0.854 and 0.905 for N = 1 to 4; times 1.2 that gives 0.6, 0.9, 1.024 and 1.085. The critical patch is 3 cells: 2 cells die out and 3 persist.",
      hint: "Check N = 3 with numpy.linalg.eigvals on [[0.5, 0.25, 0], [0.25, 0.5, 0.25], [0, 0.25, 0.5]].",
      conceptsExplored: ["adaptive-systems-critical-patch-size-nonlocal-dispersal","math-perron-frobenius-centrality"],
    },
    {
      instruction:
        "Swap in a peaked, long-reaching kernel of the same variance: stay with probability 0.875 or jump two cells left or right with probability 0.0625 each. Check that both kernels have variance 0.5, compare their kurtosis E[x^4]/(E[x^2])^2 with the Gaussian value 3, and find the smallest persisting patch at R = 1.2.",
      expectedOutcome:
        "Variances are 2 x 0.25 x 1 = 0.5 and 2 x 0.0625 x 4 = 0.5. Kurtosis is 2 for the nearest-neighbour kernel and 8 for the long-reaching one. A single cell keeps 0.875 of its individuals and 1.2 x 0.875 = 1.05 > 1, so one cell already persists where the nearest-neighbour kernel needed three.",
      hint: "In a one-cell patch only the stay probability matters; at equal variance, long jumps let more probability stay at home.",
      conceptsExplored: ["adaptive-systems-critical-patch-size-nonlocal-dispersal"],
    },
    {
      instruction:
        "Let the patch grow without bound in the linear model of step 1. What persistence condition is left, and what does that say about a collapse threshold that holds at every habitat size?",
      expectedOutcome:
        "As L grows, D pi^2 / L^2 shrinks to zero and the condition becomes r > 0, so in the linear model any positive growth rate persists in a large enough patch. A threshold that bites regardless of domain size, like the paper's critical maximal biomass density below which the population collapses to a desert state, cannot come from boundary losses, which vanish in this limit; it needs dynamics the linear model leaves out.",
      hint: "Separate what the boundary contributes from what the local growth law contributes.",
      conceptsExplored: ["adaptive-systems-critical-patch-size-nonlocal-dispersal"],
    },
    {
      instruction:
        "Relate the edge to an open system with a hole. For Brownian motion killed at the ends of [0, L], the law of the survivors settles to a density proportional to sin(pi x / L). Compare that with the mode of step 1, then state what the paper adds.",
      expectedOutcome:
        "The survivors' limiting shape is the same sine as the slowest mode, so the Yaglom limit describes who survives while the sign of r - D pi^2 / L^2 decides whether the population grows. The paper identifies a critical patch size set by local growth against boundary losses in a generalized Klausmeier model with non-local dispersal, a critical maximal biomass density below which collapse happens regardless of domain size, and numerical evidence that fat-tailed kernels persist in smaller, fragmented habitats than local diffusion predicts.",
      hint: "One object describes the conditional shape of survivors; the other decides whether the total grows.",
      conceptsExplored: ["adaptive-systems-critical-patch-size-nonlocal-dispersal","math-yaglom-limits-open-dynamical-systems"],
    },
  ],
};
