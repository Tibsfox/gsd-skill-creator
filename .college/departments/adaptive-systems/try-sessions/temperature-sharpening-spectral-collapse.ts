/**
 * Temperature Sharpening Spectral Collapse try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/temperature-sharpening-spectral-collapse
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const temperatureSharpeningSpectralCollapseSession: TrySessionDefinition = {
  id: "adaptive-systems-temperature-sharpening-spectral-collapse-first-steps",
  title: "Temperature Sharpening: Watching the Spectral Gap Close",
  description:
    "Sharpen small Markov chains by hand to see subdominant eigenvalues move toward the unit circle, then see why flattened self-samples hold them back (arXiv 2610.30009, 2026).",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the two-state chain with rows [0.6, 0.4] and [0.4, 0.6]. Find its eigenvalues and its spectral gap 1 - |λ2|.",
      expectedOutcome:
        "The eigenvalues are 1 and 0.2: for a 2-by-2 stochastic matrix the second eigenvalue is 1 minus the two off-diagonal entries, 1 - 0.4 - 0.4. The gap is 0.8, and the distance from the stationary distribution (1/2, 1/2) shrinks by a factor of 0.2 each step.",
      hint: "Rows sum to 1, so 1 is always an eigenvalue; the trace 1.2 gives the other.",
      conceptsExplored: ["adaptive-systems-temperature-sharpening-spectral-collapse"],
    },
    {
      instruction:
        "Sample at T_s = 0.5: raise each entry to the power 1/T_s = 2 and renormalize each row. Repeat three times, recording λ2 and the gap after each step.",
      expectedOutcome:
        "Rows become [9/13, 4/13], then [81/97, 16/97], then [6561/6817, 256/6817]. λ2 runs 0.2, 5/13 ≈ 0.385, 65/97 ≈ 0.670, 6305/6817 ≈ 0.925, and the gap 0.8, 0.615, 0.330, 0.075. The chain heads toward the identity matrix, a deterministic system that never leaves its starting state.",
      hint: "For rows [a, 1 - a] and [1 - a, a], λ2 = 2a - 1.",
      conceptsExplored: ["adaptive-systems-temperature-sharpening-spectral-collapse"],
    },
    {
      instruction:
        "Turn the gaps into times: compute 1/(1 - λ2) for the four chains. For a two-state chain this is also Kemeny's constant, since there is only one non-unit eigenvalue.",
      expectedOutcome:
        "1.25, 1.625, about 3.03 and about 13.3 steps. Three sharpenings multiply the time the chain needs to forget its start by more than ten, so a learner fed its samples sees ever less of the state space per batch.",
      hint: "1/0.8, 13/8, 97/32, 6817/512.",
      conceptsExplored: ["adaptive-systems-temperature-sharpening-spectral-collapse","math-kemeny-constant"],
    },
    {
      instruction:
        "Approach the circle away from 1. Take the three-state cyclic chain whose rows are rotations of (0.1, 0.8, 0.1): stay, step forward, step back. Find the modulus of its complex eigenvalue pair, sharpen once at T_s = 0.5, and find it again.",
      expectedOutcome:
        "For a circulant with first row (e, 1 - 2e, e) the non-unit eigenvalues have modulus 1 - 3e. Before sharpening e = 0.1 and the modulus is 0.7; after, e = 0.01/0.66 = 1/66 and the modulus is 21/22 ≈ 0.955. Repeated sharpening approaches the cyclic permutation, whose eigenvalues are the cube roots of unity on the unit circle: a deterministic rotation that never forgets its starting phase.",
      hint: "The eigenvalues are e + (1 - 2e)ω + eω^2 with ω = e^(2πi/3); the real part is 1.5e - 0.5 and the imaginary part is (1 - 3e)√3/2.",
      conceptsExplored: ["adaptive-systems-temperature-sharpening-spectral-collapse"],
    },
    {
      instruction:
        "Raise the temperature instead: apply T_d = 2 (power 1/2, then renormalize) to the original two-state chain.",
      expectedOutcome:
        "Rows become about [0.5505, 0.4495], and λ2 = (√3 - √2)/(√3 + √2) = 5 - 2√6 ≈ 0.101, so the gap widens from 0.8 to about 0.899. High-temperature samples flatten each row and push the off-diagonal entries up.",
      hint: "√0.6/(√0.6 + √0.4) = √3/(√3 + √2).",
      conceptsExplored: ["adaptive-systems-temperature-sharpening-spectral-collapse"],
    },
    {
      instruction:
        "Why flattening protects: in a 2-by-2 chain λ2 = 1 - b1 - b2 for off-diagonal entries b1, b2. If both stay at or above ε, how close can λ2 get to 1? Then iterate this session's caricature of training on both kinds of sample, a -> 0.5·sharpen(a, 0.5) + 0.5·sharpen(a, 2), from a = 0.6.",
      expectedOutcome:
        "λ2 ≤ 1 - 2ε, so a floor on the entries keeps the eigenvalue off 1. The caricature rises 0.6, 0.621, 0.645, ... and settles near a ≈ 0.812, where λ2 ≈ 0.625 and the gap stays near 0.375 instead of closing. This blend is a toy, not the paper's training procedure.",
      hint: "sharpen(a, T) = a^(1/T)/(a^(1/T) + (1 - a)^(1/T)); a short loop finds the fixed point.",
      conceptsExplored: ["adaptive-systems-temperature-sharpening-spectral-collapse"],
    },
    {
      instruction:
        "Connect to the paper. State what it reports about sub-unit sampling temperature with data accumulation, how its regulariser acts on the operator, and where the mitigation was tested.",
      expectedOutcome:
        "When T_s < 1, even data accumulation does not appear to arrest the drift toward a deterministic operator. Dreaming Learning adds, in parallel with regular training, a loss on the model's own samples drawn at T_d > 1, which keeps operator entries from becoming vanishingly small and the eigenvalues bounded away from the unit circle; spectra over 5000 generations are consistent with this, and the effect persists in LSTM language models and a 124M-parameter GPT-2.",
      hint: "Quote the abstract's hedges: 'does not appear to', 'consistent with'.",
      conceptsExplored: ["adaptive-systems-temperature-sharpening-spectral-collapse","adaptive-systems-self-consistent-adaptive-equilibrium"],
    },
  ],
};
