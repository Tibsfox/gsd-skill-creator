/**
 * Eigenphase Decoherence Dynamical Memory Capacity try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/eigenphase-decoherence-dynamical-memory-capacity
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const eigenphaseDecoherenceDynamicalMemoryCapacitySession: TrySessionDefinition = {
  id: "adaptive-systems-eigenphase-decoherence-dynamical-memory-capacity-first-steps",
  title: "Eigenphase Decoherence: Why Spread Phases Cancel the Echo",
  description:
    "Build a cycle-storing coupling matrix from orthogonal patterns, read its eigenphases, and see how aligned phases add up while spread phases cancel, a toy picture of the mechanism behind the paper's capacity result.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the four mutually orthogonal ±1 patterns h1 = (1, 1, 1, 1), h2 = (1, -1, 1, -1), h3 = (1, 1, -1, -1) and h4 = (1, -1, -1, 1). Form the nonreciprocal cycle store J = (1/4)(h2 h1^T + h3 h2^T + h4 h3^T + h1 h4^T), apply it to h1, and keep applying it.",
      expectedOutcome:
        "Since h_a · h_b is 4 when a = b and 0 otherwise, J h1 = h2, J h2 = h3, J h3 = h4 and J h4 = h1. The state runs through a cycle of period 4, so J stores a limit cycle instead of a fixed point, and J is not symmetric.",
      hint: "Only the term whose right-hand pattern matches the input survives, because every cross product vanishes.",
      conceptsExplored: ["adaptive-systems-eigenphase-decoherence-dynamical-memory-capacity"],
    },
    {
      instruction:
        "Find the eigenvalues of J and their angles, the eigenphases. Use the fact that J permutes h1, h2, h3, h4 in one 4-cycle. Then do the same for the symmetric store S = (1/4)(h1 h1^T + h2 h2^T + h3 h3^T + h4 h4^T).",
      expectedOutcome:
        "J^4 = I and the characteristic polynomial is lambda^4 - 1, so the eigenvalues are 1, i, -1 and -i, with eigenphases 0, 90, 180 and 270 degrees, evenly spread around the circle. S equals the identity, so all four eigenvalues are 1 with eigenphase 0: perfectly aligned, the fixed-point case.",
      hint: "In the basis h1, h2, h3, h4, J is a cyclic permutation matrix, and S is the identity because h1/2, h2/2, h3/2 and h4/2 form an orthonormal basis.",
      conceptsExplored: ["adaptive-systems-eigenphase-decoherence-dynamical-memory-capacity","adaptive-systems-attractor-bifurcation-memory-formation"],
    },
    {
      instruction:
        "Add the four eigenvalues of each store as complex numbers. Then compute the expected squared magnitude of a sum of L unit complex numbers whose phases are independent and uniformly random.",
      expectedOutcome:
        "Aligned: 1 + 1 + 1 + 1 = 4. Spread: 1 + i - 1 - i = 0, complete cancellation. With L independent uniform phases the expected squared magnitude is L, so the typical size is sqrt(L), which is 2 for L = 4: partial cancellation, between the aligned and the evenly spread cases.",
      hint: "The cross terms e^(i(theta_a - theta_b)) average to zero for independent uniform phases, leaving only the L diagonal terms.",
      conceptsExplored: ["adaptive-systems-eigenphase-decoherence-dynamical-memory-capacity"],
    },
    {
      instruction:
        "In this toy, let the echo of a perturbation that re-enters after tau steps scale with the trace of J^tau, which is the sum of lambda^tau over the eigenvalues. Compute it for tau = 1, 2, 3 and 4 for both stores.",
      expectedOutcome:
        "For S the trace is 4 at every lag, so the echo always adds up fully. For J the traces are 0, 0, 0 and 4 for tau = 1, 2, 3, 4, because the sum of i^(k tau) over k vanishes unless tau is a multiple of 4. The spread spectrum cancels the delayed echo at every lag except whole periods.",
      hint: "tr(J^tau) counts the patterns that J^tau sends back to themselves, and a 4-cycle returns a pattern only after whole turns.",
      conceptsExplored: ["adaptive-systems-eigenphase-decoherence-dynamical-memory-capacity"],
    },
    {
      instruction:
        "Generalize with a few lines of code: for L = 3, 5 and 8 build the L-th roots of unity and check the sum of their tau-th powers for tau from 0 to L + 1. Then replace them with L eigenvalues that all share one nonzero angle phi and repeat.",
      expectedOutcome:
        "For each L the power sum is L when tau is 0 or L and zero at every other lag in the range. With one shared angle phi the power sum is L e^(i tau phi), whose magnitude is L at every lag: alignment at any angle gives a full-strength echo, and only the spread of the phases cancels it.",
      hint: "The tau-th powers of the L-th roots of unity are again roots of unity, and they all equal 1 only when L divides tau.",
      conceptsExplored: ["adaptive-systems-eigenphase-decoherence-dynamical-memory-capacity"],
    },
    {
      instruction:
        "Connect to the paper. State what Aguilera and De Martino find for coherently aligned versus uniformly distributed eigenphases, and how they validated it.",
      expectedOutcome:
        "With coherently aligned eigenvalues, retarded self-interactions and quenched noise feed back destructively: at zero eigenphase (fixed point attractors) the classical equilibrium capacity bound is recovered, while for limit cycles retrieval collapses far below it. For uniformly distributed eigenphases, retarded self-interactions and much of the quenched noise cancels, reducing the dynamics to an effective single-spin process and amplifying capacity substantially. They validate the theory against microscopic simulations for limit-cycle and chaotic attractors and identify eigenvalue decoherence as the mechanism enabling enhanced storage of dynamical memories.",
      hint: "The toy explains why spread phases cancel; the paper's mean-field theory is what turns that cancellation into a capacity statement.",
      conceptsExplored: ["adaptive-systems-eigenphase-decoherence-dynamical-memory-capacity","adaptive-systems-critical-load-for-stability"],
    },
  ],
};
