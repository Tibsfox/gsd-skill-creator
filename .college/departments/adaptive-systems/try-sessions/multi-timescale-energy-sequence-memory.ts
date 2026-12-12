/**
 * Multi-Timescale Energy Sequence Memory try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/multi-timescale-energy-sequence-memory
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const multiTimescaleEnergySequenceMemorySession: TrySessionDefinition = {
  id: "adaptive-systems-multi-timescale-energy-sequence-memory-first-steps",
  title: "Sequence Memory from a Moving Energy Landscape",
  description:
    "Build a four-unit memory by hand, add a slow push toward each pattern's successor, and compute when each memory lets go; then compare the toy with what the EDEN paper reports (arXiv 2510.24965, 2025).",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Store ξ1 = (1, 1, 1, 1), ξ2 = (1, 1, -1, -1) and ξ3 = (1, -1, 1, -1) in a four-unit network. Check that they are pairwise orthogonal, then at s = ξ1 compute the overlaps m_μ = ξ^μ·s/4, the Hebbian field h = Σ_μ ξ^μ m_μ, and the energy E = -(N/2) Σ_μ m_μ^2 with N = 4.",
      expectedOutcome:
        "Every pairwise dot product is 0. At s = ξ1 the overlaps are (1, 0, 0), so h = ξ1 and sign(h) = ξ1: a fixed point. E = -2, and ξ2 and ξ3 give the same -2. Three equally deep minima and no preferred order: the network recalls but never moves on.",
      hint: "E = -(1/2) sᵀWs with W = (1/N) Σ ξ^μ ξ^μᵀ, rewritten in overlaps.",
      conceptsExplored: ["adaptive-systems-multi-timescale-energy-sequence-memory","adaptive-systems-hopfield-potential-game-equivalence"],
    },
    {
      instruction:
        "Add a push toward the successor. While the state sits at ξ1, a slow population adds λξ2 to the field: h = ξ1 + λξ2. Write h componentwise and apply s <- sign(h) for λ = 0.5 and λ = 1.5.",
      expectedOutcome:
        "h = (1 + λ, 1 + λ, 1 - λ, 1 - λ). For λ = 0.5 the signs are (1, 1, 1, 1): ξ1 stays. For λ = 1.5 they are (1, 1, -1, -1) = ξ2: the state jumps. The last two components change sign at λ = 1, the threshold in this toy.",
      hint: "Only units 3 and 4, where ξ1 and ξ2 disagree, can flip.",
      conceptsExplored: ["adaptive-systems-multi-timescale-energy-sequence-memory"],
    },
    {
      instruction:
        "Make the push slow: scale it by a modulator u(t) = 1 - e^(-t/τ) that starts at 0 when the state arrives. Freezing u on the fast timescale makes λuξ2 a constant external field, so write the fast energy E(s) = -(N/2) Σ m_μ^2 - λu ξ2·s and evaluate it at ξ1 and ξ2.",
      expectedOutcome:
        "E(ξ1) = -2 and E(ξ2) = -2 - 4λu: as u grows the landscape tilts toward ξ2. Asymmetric couplings generally admit no energy function, but with the slow variable frozen the fast dynamics again has one, and the update releases ξ1 once λu > 1.",
      hint: "ξ2·ξ1 = 0 and ξ2·ξ2 = 4.",
      conceptsExplored: ["adaptive-systems-multi-timescale-energy-sequence-memory"],
    },
    {
      instruction:
        "Find the escape time t* at which λu(t) first exceeds 1. Evaluate it for λ = 2 and λ = 1.25, and say what happens for λ <= 1.",
      expectedOutcome:
        "t* = τ ln(λ/(λ - 1)): τ ln 2 ≈ 0.69τ for λ = 2 and τ ln 5 ≈ 1.61τ for λ = 1.25. For λ <= 1, λu never exceeds 1 and the memory is held forever. As λ falls toward 1 from above, t* grows without bound, so in this toy a sharp threshold separates a static regime from a dynamic one.",
      hint: "Solve λ(1 - e^(-t/τ)) = 1 for t.",
      conceptsExplored: ["adaptive-systems-multi-timescale-energy-sequence-memory","math-exponential-decay"],
    },
    {
      instruction:
        "Close the sequence: after each jump reset u to 0 and push toward the next pattern, so ξ2 is pushed toward ξ3 and ξ3 toward ξ1. Write h at ξ2 and at ξ3 and find which units flip once λu > 1.",
      expectedOutcome:
        "At ξ2, h = (1 + λu, 1 - λu, -1 + λu, -1 - λu): units 2 and 3 flip, giving ξ3. At ξ3, h = (1 + λu, -1 + λu, 1 + λu, -1 + λu): units 2 and 4 flip, giving ξ1. The state cycles ξ1 -> ξ2 -> ξ3 -> ξ1, dwelling t* at each, a period of 3τ ln 2 ≈ 2.08τ for λ = 2.",
      hint: "Units flip exactly where the current pattern and its successor disagree.",
      conceptsExplored: ["adaptive-systems-multi-timescale-energy-sequence-memory"],
    },
    {
      instruction:
        "Count capacity. Four units hold at most four mutually orthogonal ±1 patterns, so this toy's sequences grow at most linearly with N. The abstract gives no value of γ; take γ = 1.1 purely for illustration and find the N from which 1.1^N stays above N.",
      expectedOutcome:
        "1.1^38 ≈ 37.4 < 38 but 1.1^39 ≈ 41.1 > 39, and the exponential stays ahead from N = 39 on. Any γ > 1 eventually beats a linear count, and each added neuron multiplies an exponential capacity by γ instead of adding a fixed amount.",
      hint: "Compare N ln 1.1 with ln N, or tabulate a few powers.",
      conceptsExplored: ["adaptive-systems-multi-timescale-energy-sequence-memory"],
    },
    {
      instruction:
        "Map the toy onto the paper. Match each piece (frozen-u energy, escape time, threshold in λ, the fixed-capacity network) to what the EDEN abstract reports, and say what the toy leaves out.",
      expectedOutcome:
        "EDEN combines a static high-capacity energy network with a slow, asymmetrically interacting modulatory population; it derives short-timescale energy functions, computes memory escape times analytically, finds a phase transition between static and dynamic regimes, and achieves exponential sequence memory capacity O(γ^N) against the linear O(N) of conventional models, with dynamics resembling time and ramping cells. The toy shares the timescale logic but uses a small Hebbian network and one scalar modulator, not EDEN's high-capacity network or its modulatory population.",
      hint: "Quote the abstract for every claim about EDEN; keep toy numbers labelled as toy numbers.",
      conceptsExplored: ["adaptive-systems-multi-timescale-energy-sequence-memory","adaptive-systems-short-term-plasticity-trampoline-recall"],
    },
  ],
};
