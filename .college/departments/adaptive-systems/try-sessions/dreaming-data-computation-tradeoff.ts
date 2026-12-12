/**
 * Dreaming Data-Computation Tradeoff try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/dreaming-data-computation-tradeoff
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const dreamingDataComputationTradeoffSession: TrySessionDefinition = {
  id: "adaptive-systems-dreaming-data-computation-tradeoff-first-steps",
  title: "Dreaming as a Spectral Filter on Crosstalk",
  description:
    "Store two overlapping patterns in a four-unit Hebbian memory, split the local field into signal and crosstalk, and watch a standard dreaming kernel from the literature damp the crosstalk mode. The kernel formula and all numbers are this session's illustration, since the paper's abstract gives no formula.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Store two patterns on N = 4 units: xi1 = (1, 1, 1, 1) and xi2 = (1, 1, 1, -1). Compute their overlap q = (xi1 . xi2)/N. With Hebbian couplings J = (1/N)(xi1 xi1^T + xi2 xi2^T), self-couplings kept, compute the local field h = J xi1 at each unit when the cue is xi1.",
      expectedOutcome:
        "The overlap is q = 2/4 = 0.5. The field is h = 1 * xi1 + 0.5 * xi2 = (1.5, 1.5, 1.5, 0.5): a signal of size 1 along the cue plus crosstalk of size 0.5 along the other pattern, which cuts the field at unit 4 to 0.5.",
      hint: "J xi1 = xi1 (xi1 . xi1)/N + xi2 (xi2 . xi1)/N.",
      conceptsExplored: ["adaptive-systems-dreaming-data-computation-tradeoff"],
    },
    {
      instruction:
        "Form the 2 by 2 pattern correlation matrix C with entries (xi_mu . xi_nu)/N and find its eigenvalues and eigenvectors. Express the signal and crosstalk sizes from step 1 through the eigenvalues.",
      expectedOutcome:
        "C = [[1, 0.5], [0.5, 1]] has eigenvalue 1.5 on the sum direction (1, 1) and 0.5 on the difference direction (1, -1). Signal = (1.5 + 0.5)/2 = 1 and crosstalk = (1.5 - 0.5)/2 = 0.5: the crosstalk exists only because the high mode exceeds the low one.",
      hint: "For a 2 by 2 matrix with equal diagonals, the eigenvalues are diagonal plus and minus off-diagonal.",
      conceptsExplored: ["adaptive-systems-dreaming-data-computation-tradeoff","math-marchenko-pastur-law"],
    },
    {
      instruction:
        "A standard dreaming kernel replaces the Hebbian rule by J(t) = (1/N) xi^T (1 + t)(I + tC)^(-1) xi, which multiplies the mode with eigenvalue lam by w = (1 + t)/(1 + t lam). Compute w for lam = 1.5 and lam = 0.5 at sleep time t = 1 and t = 3.",
      expectedOutcome:
        "At t = 1 the weights are 2/2.5 = 0.8 for the high mode and 2/1.5 = 1.333 for the low mode. At t = 3 they are 4/5.5 = 0.727 and 4/2.5 = 1.6. The high-eigenvalue mode is attenuated and increasingly so; a mode with eigenvalue exactly 1 would be left unchanged.",
      hint: "At t = 0 every weight is 1, which is the plain Hebbian rule.",
      conceptsExplored: ["adaptive-systems-dreaming-data-computation-tradeoff"],
    },
    {
      instruction:
        "Redo the field for cue xi1 at t = 1. Each mode's contribution becomes lam times w. Recompute signal = half the sum and crosstalk = half the difference, then the field at units 1-3 and at unit 4.",
      expectedOutcome:
        "The mode gains are 1.5 * 0.8 = 1.2 and 0.5 * 1.333 = 0.667. Signal = 0.933 and crosstalk = 0.267, so the field is (1.2, 1.2, 1.2, 0.667). The crosstalk fell from 0.5 to 0.267 while the signal stayed near 1, and the weakest unit's field rose from 0.5 to 0.667.",
      hint: "Units 1-3 see signal plus crosstalk; unit 4 sees signal minus crosstalk.",
      conceptsExplored: ["adaptive-systems-dreaming-data-computation-tradeoff"],
    },
    {
      instruction:
        "Show that for two patterns with overlap q the crosstalk-to-signal ratio after sleep time t is q/(1 + t(1 - q^2)). Evaluate it for q = 0.5 at t = 0, 1, 3 and as t grows without bound.",
      expectedOutcome:
        "The ratio is 0.5 at t = 0, 0.5/1.75 = 0.286 at t = 1, 0.5/3.25 = 0.154 at t = 3, and tends to 0 as t grows, where the field becomes (1, 1, 1, 1) and the cue is retrieved with no interference.",
      hint: "The mode gains are (1 + q)(1 + t)/(1 + t(1 + q)) and (1 - q)(1 + t)/(1 + t(1 - q)); take difference over sum.",
      conceptsExplored: ["adaptive-systems-dreaming-data-computation-tradeoff"],
    },
    {
      instruction:
        "Suppose cleaner data would have given patterns with overlap 0.25 instead of 0.5. How much sleep time t makes the q = 0.5 memory show the same crosstalk-to-signal ratio as an undreamt q = 0.25 memory?",
      expectedOutcome:
        "Solve 0.5/(1 + 0.75 t) = 0.25: 1 + 0.75 t = 2, so t = 4/3, about 1.33. In this toy, offline computation on the stored couplings buys the same interference level as less-overlapping patterns would have: computation traded for data quality.",
      hint: "An undreamt memory has ratio equal to its overlap q.",
      conceptsExplored: ["adaptive-systems-dreaming-data-computation-tradeoff","adaptive-systems-consolidation-granularity"],
    },
    {
      instruction:
        "Connect the toy to the abstract of arXiv 2605.13721. Which sentence does steps 3-5 illustrate, which does step 6 illustrate, and what does the paper have that the toy lacks?",
      expectedOutcome:
        "Steps 3-5 illustrate that dreaming improves retrieval by differentially attenuating high-eigenvalue interference modes of the empirical correlation matrix, suppressing inter-pattern crosstalk while preserving the signal. Step 6 is a toy of the data-computation trade-off in the plane of dataset entropy and sleeping time: off-line consolidation substitutes for additional training data. The paper adds a multi-layer heteroassociative architecture, a replica-symmetric free energy, and the finding that dreaming and inter-layer coupling are synergistic, confirmed by Monte Carlo simulations for L=3.",
      hint: "The toy has one layer and two patterns; the paper's statements concern phase diagrams over storage load, noise, dataset entropy and sleeping time.",
      conceptsExplored: ["adaptive-systems-dreaming-data-computation-tradeoff","ai-computation-context-gated-associative-retrieval","adaptive-systems-bounded-synapse-memory-horizon"],
    },
  ],
};
