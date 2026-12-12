/**
 * Convergence Versus Structural Stability try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/convergence-versus-structural-stability
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const convergenceVersusStructuralStabilitySession: TrySessionDefinition = {
  id: "adaptive-systems-convergence-versus-structural-stability-first-steps",
  title: "Converging Is Not Enough",
  description:
    "Using a one-dimensional map for the relative phase of two coupled oscillators, compare a phase lock that survives every small change with one that attracts every start yet breaks under the smallest nudge. You then read the Morse-Smale criterion for oscillator networks (arXiv 2610.10993, 2026) through that contrast.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Model the relative phase of two coupled oscillators by the circle map φ(n+1) = φ(n) + h(ω - K sin φ(n)) with step h = 0.5, coupling K = 1 and frequency mismatch ω = 0.5. Find the fixed points and their multipliers g'(φ) = 1 - hK cos φ.",
      expectedOutcome:
        "sin φ = 0.5 gives φ = π/6 ≈ 0.524 and φ = 5π/6 ≈ 2.618. The multipliers are 1 - 0.5 cos(π/6) ≈ 0.567 (stable) and 1 - 0.5 cos(5π/6) ≈ 1.433 (unstable). Neither has modulus 1, so both fixed points are hyperbolic.",
      hint: "A fixed point of a map is hyperbolic when no multiplier lies on the unit circle; in one dimension that means g'(φ) is not ±1.",
      conceptsExplored: ["adaptive-systems-convergence-versus-structural-stability"],
    },
    {
      instruction:
        "Iterate the ω = 0.5 map from φ = 0, 2.0 and -2.0, then nudge ω to 0.55 and recompute the fixed points and their multipliers.",
      expectedOutcome:
        "Every start except the unstable point 5π/6 converges to π/6 (modulo 2π), geometrically, since near it the error shrinks by a factor of about 0.567 per step. At ω = 0.55 the fixed points move to ≈ 0.582 and ≈ 2.559 with multipliers ≈ 0.582 and ≈ 1.418: still one attractor and one repeller, so the portrait is unchanged, as a structurally stable system requires.",
      hint: "The map is increasing (g' lies between 0.5 and 1.5), so orbits cannot jump over a fixed point.",
      conceptsExplored: ["adaptive-systems-convergence-versus-structural-stability"],
    },
    {
      instruction:
        "Now set ω = K = 1. Find the fixed point and its multiplier, iterate from φ = 0, and estimate how fast the distance to the fixed point shrinks.",
      expectedOutcome:
        "The only fixed point is φ = π/2, with multiplier 1 - 0.5 cos(π/2) = 1, so it is not hyperbolic. The increment 0.5(1 - sin φ) is never negative and the map is increasing, so every start converges to π/2: one attracting pattern from every initial phase. Convergence is slow: the distance δ obeys δ(n+1) ≈ δ(n) - δ(n)²/4, so δ is about 4/n, roughly 0.038 after 100 steps from φ = 0.",
      hint: "Write φ = π/2 - δ and expand 1 - sin φ = 1 - cos δ ≈ δ²/2.",
      conceptsExplored: ["adaptive-systems-convergence-versus-structural-stability"],
    },
    {
      instruction:
        "Perturb the ω = 1 case by 0.02 in each direction, to ω = 1.02 and ω = 0.98. Count the fixed points and compute their multipliers.",
      expectedOutcome:
        "At ω = 1.02 every step advances φ by at least 0.5 × 0.02 = 0.01, so there is no fixed point and the relative phase drifts forever: locking is lost. At ω = 0.98, sin φ = 0.98 gives φ ≈ 1.370 and ≈ 1.771 with multipliers ≈ 0.90 and ≈ 1.10, a stable and an unstable pattern. An arbitrarily small change destroys or splits the pattern, so this system converges from every start yet is not structurally stable.",
      hint: "Compare the minimum of ω - sin φ with zero in each case.",
      conceptsExplored: ["adaptive-systems-convergence-versus-structural-stability"],
    },
    {
      instruction:
        "Morse-Smale dynamics also needs transversal connections. For a flow in the plane, an orbit from equilibrium p to equilibrium q can be transversal only if dim W^u(p) + dim W^s(q) ≥ 3. Check a saddle-to-sink connection and a saddle-to-saddle connection.",
      expectedOutcome:
        "Saddle to sink: 1 + 2 = 3, so the connection can be transversal and survive small perturbations. Saddle to saddle: 1 + 1 = 2 < 3, so the connection is never transversal and a generic small perturbation breaks it, changing the portrait. Recurrence confined to finitely many hyperbolic equilibria and cycles, joined transversally, is the Morse-Smale condition, which makes a system on a compact manifold structurally stable.",
      hint: "Both manifolds contain the flow direction along the connecting orbit, so their tangent spaces can span the plane only if their dimensions add to at least n + 1 = 3.",
      conceptsExplored: ["adaptive-systems-convergence-versus-structural-stability","adaptive-systems-chain-recurrence-complete-lyapunov-functions"],
    },
    {
      instruction:
        "Read the paper through steps 1 to 5. Buescu, D'Aniello and Oliveira study relative phases in discrete-time networks of coupled oscillators. State what their criterion guarantees, where it applies, and what their constructed networks show.",
      expectedOutcome:
        "They establish a sharp criterion for Morse-Smale dynamics of relative phases: almost every initial configuration approaches a unique stable phase pattern and the dynamics persist under small perturbations, covering chains and networks with additional weak links and extending to continuous time and more general interactions. Their constructed networks converge to a single attracting pattern but fail to retain their global dynamics under perturbations, the network-scale form of the gap your ω = 1 map illustrates (an illustration, not their construction).",
      hint: "Sort each statement into convergence of the given system or persistence under perturbation; the paper's point is that the second does not follow from the first.",
      conceptsExplored: ["adaptive-systems-convergence-versus-structural-stability","adaptive-systems-recurrent-lyapunov-functions"],
    },
  ],
};
