/**
 * Positional Information Area-Law Bound try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/positional-information-area-law-bound
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const positionalInformationAreaLawBoundSession: TrySessionDefinition = {
  id: "adaptive-systems-positional-information-area-law-bound-first-steps",
  title: "Positional Information: How Many Bits Can a Noisy Pattern Hold?",
  description:
    "Starting from a one-wall French flag, you compute positional information in bits, see how wall jitter and fine-tuned front speeds limit it, and build a toy in which a global constraint pins the wall by integral feedback. The final step states the area-law-like bound of arXiv 2511.01682 and its global-feedback bypass.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A row of 8 cells, with position X uniform on 1 to 8, forms a pattern with one sharp domain wall: cells 1 to 4 are in state A and cells 5 to 8 in state B. Compute the positional information I(X; S) in bits. Then do the same for 9 cells, three states and sharp walls after cells 3 and 6.",
      expectedOutcome:
        "With one sharp wall S is a deterministic function of X, so I = H(S) = 1 bit: a cell learns only which half it is in. With three equal domains I = log2 3, about 1.585 bits. A cell with q discrete states can never read more than log2 q bits of position from its own state.",
      hint: "When S is fixed by X, H(S | X) = 0 and the mutual information is just the entropy of the state.",
      conceptsExplored: ["adaptive-systems-positional-information-area-law-bound"],
    },
    {
      instruction:
        "Let the wall jitter: in the 8-cell flag, the last A cell W is 3, 4 or 5 with equal probability, independently of X. Compute H(S), H(S | X) and I(X; S).",
      expectedOutcome:
        "P(S = A) is still 1/2, so H(S) = 1 bit. Only cells 4 and 5 are uncertain, with probabilities 2/3 and 1/3 of state A, so H(S | X) = (2/8) h(1/3), about 0.230 bits, where h is the binary entropy, and I is about 0.770 bits. Wall fluctuations cost almost a quarter of a bit.",
      hint: "h(1/3) = -(1/3) log2(1/3) - (2/3) log2(2/3), about 0.918.",
      conceptsExplored: ["adaptive-systems-positional-information-area-law-bound"],
    },
    {
      instruction:
        "Move to a continuous position on a tissue of length L, read out with Gaussian positional error of standard deviation sigma much smaller than L. Using the small-noise approximation I = log2(L / (sigma sqrt(2 pi e))), compute I for L / sigma = 100 and for L / sigma = 200.",
      expectedOutcome:
        "sqrt(2 pi e) is about 4.133, so I = log2(24.2), about 4.60 bits, for L / sigma = 100, roughly 24 distinguishable positions, and about 5.60 bits for L / sigma = 200: halving the noise buys exactly one more bit.",
      hint: "The formula is the entropy of a uniform position, log2 L, minus the entropy of a Gaussian error, log2(sigma sqrt(2 pi e)).",
      conceptsExplored: ["adaptive-systems-positional-information-area-law-bound"],
    },
    {
      instruction:
        "Count what crosses a boundary. In a 1D chain with nearest-neighbour couplings, how many couplings join an interior block of n cells to the rest? In a 2D square lattice, how many join an interior n by n block, and how does that compare with the n^2 cells inside for n = 10 and n = 20?",
      expectedOutcome:
        "In 1D the answer is 2 for every n. In 2D it is 4n: 40 couplings for 100 cells at n = 10 and 80 for 400 at n = 20, so the boundary grows like the perimeter while the block grows like the area. This counting is the intuition behind area laws, where what a region shares with the rest scales with its boundary, the shape the paper's bound is reminiscent of.",
      hint: "Each boundary coupling is one nearest-neighbour pair with one cell inside the block and one outside.",
      conceptsExplored: ["adaptive-systems-positional-information-area-law-bound"],
    },
    {
      instruction:
        "Domain walls move unless balanced. For the bistable equation u_t = u_xx + u(1 - u)(u - a), a front between u = 1 and u = 0 travels at speed (1 - 2a) / sqrt(2). Compute the speed for a = 0.48 and how far the wall drifts in 1000 time units.",
      expectedOutcome:
        "The speed is 0.04 / 1.414, about 0.0283, so the wall drifts about 28.3 length units in 1000 time units, and it stands still only at a = 1/2 exactly. A wall held by local balance needs a parameter tuned exactly, echoing the paper's finding that the universal bound is saturated by fine-tuning transport coefficients.",
      hint: "A finite-difference simulation from a step initial condition reproduces this speed to three digits.",
      conceptsExplored: ["adaptive-systems-positional-information-area-law-bound"],
    },
    {
      instruction:
        "Add a global constraint. Let the wall position w move at speed kappa (c - c_pin), where c = (M - h w) / L is a shared level depleted by the domain behind the wall, with M = 100, h = 2, L = 100 and c_pin = 0.5. Find the rest position, check whether it depends on kappa (try kappa = 1 and 3), and recompute it for M = 110.",
      expectedOutcome:
        "At rest c = c_pin exactly, so w* = (M - c_pin L) / h = (100 - 50) / 2 = 25 for every positive kappa, and w* = 30 for M = 110. The wall integrates the error c - c_pin until it vanishes: integral feedback, which sets the position by a global quantity rather than by the rate kappa.",
      hint: "Integral action removes steady-state error to a constant disturbance for any stabilizing gain; here the loop gain is kappa h / L, positive for every positive kappa.",
      conceptsExplored: ["adaptive-systems-positional-information-area-law-bound","adaptive-systems-internal-model-principle-observers","adaptive-systems-infinitesimal-period-homeostasis"],
    },
    {
      instruction:
        "Connect to the paper. State the bound Romeo and colleagues prove, and say how steps 5 and 6 mirror its two halves: saturating the bound, and bypassing it.",
      expectedOutcome:
        "They prove that the positional information capacity of short-range classical systems with discrete states obeys a bound reminiscent of area laws for quantum information, and the universal bound is saturated by fine-tuning transport coefficients, a fine-tuning analogous to step 5's toy wall, which holds still only at a = 1/2. When long-range correlations are present, as in their wave-pinning model motivated by biological mechanisms, global constraints reduce the need for fine-tuning by providing effective integral feedback, the mechanism step 6's toy illustrates (arXiv 2511.01682, 2025).",
      hint: "Steps 5 and 6 are toys of your own, not the paper's models; step 6 shows only why a global constraint can act like integral feedback.",
      conceptsExplored: ["adaptive-systems-positional-information-area-law-bound","adaptive-systems-thermodynamic-lag-error-bound","adaptive-systems-internal-model-principle-observers"],
    },
  ],
};
