/**
 * Exposure-Weighted Selection Reversal try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/exposure-weighted-selection-reversal
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const exposureWeightedSelectionReversalSession: TrySessionDefinition = {
  id: "adaptive-systems-exposure-weighted-selection-reversal-first-steps",
  title: "Exposure-Weighted Selection: When Good News Is Not Enough",
  description:
    "In a two-strategy revision model you compute how adoption after favourable signals moves the population, then add an exposure rule that boosts or starves the minority and watch it destabilize a strict equilibrium or protect a worse state. You finish at the paper's distinction between MLRP and effective MLRP (arXiv 2611.25205, 2026).",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Strategy A pays more than strategy B in every state, so all-A is a strict pure Nash equilibrium. A sampled candidate sends a favourable signal with probability sA = 0.6 if it is A and sB = 0.4 if it is B. For this binary signal, check the monotone likelihood ratio property: is P(favourable | A)/P(favourable | B) at least P(unfavourable | A)/P(unfavourable | B)?",
      expectedOutcome:
        "0.6/0.4 = 1.5 and 0.4/0.6 = 0.667 (to three decimals), so 1.5 >= 0.667 and the ordering holds: a favourable signal is relatively more likely from the better strategy. For a binary signal the property is the same as sA >= sB.",
      hint: "Cross-multiply: sA(1 - sB) >= sB(1 - sA) reduces to sA >= sB.",
      conceptsExplored: ["adaptive-systems-exposure-weighted-selection-reversal"],
    },
    {
      instruction:
        "Let x be the share using A. A revising agent is shown candidate A with probability eA and candidate B with probability eB = 1 - eA, and adopts the candidate after a favourable signal, so dx/dt = (1 - x)*eA*sA - x*eB*sB. With random encounters, eA = x, simplify this and evaluate it at x = 0.5.",
      expectedOutcome:
        "dx/dt = x(1 - x)(sA - sB) = 0.2*x(1 - x), which is 0.05 at x = 0.5 and positive at every interior share: A grows from any mixed state and all-A is stable. With random encounters growth follows the signal ordering, so the dynamic is payoff-monotone.",
      hint: "Factor x(1 - x) out of both terms.",
      conceptsExplored: ["adaptive-systems-exposure-weighted-selection-reversal"],
    },
    {
      instruction:
        "Now let exposure depend on share: eA = x*kA/(x*kA + (1 - x)*kB), where the minority strategy gets multiplier r and the majority gets 1. Divide dx/dt by x(1 - x) and show that its sign is the sign of kA*sA - kB*sB.",
      expectedOutcome:
        "Dividing gives (eA/x)*sA - (eB/(1 - x))*sB, and eA/x = kA/D and eB/(1 - x) = kB/D with D = x*kA + (1 - x)*kB > 0, so the sign is that of kA*sA - kB*sB. Growth is decided by the signal probability times exposure relative to share, not by the signal alone; random encounters are the case kA = kB.",
      hint: "eA/x is exposure relative to share; it cancels the share in the inflow term.",
      conceptsExplored: ["adaptive-systems-exposure-weighted-selection-reversal","adaptive-systems-information-diversity-update-rules"],
    },
    {
      instruction:
        "Take r = 2, so each member of the minority is shown twice as often. For x > 0.5, B is the minority: find the sign of kA*sA - kB*sB and evaluate D, eA, eB and dx/dt at x = 0.75. Then find the sign for x < 0.5. Where does the population go, and what happens to all-A?",
      expectedOutcome:
        "For x > 0.5: 0.6 - 2 x 0.4 = -0.2 < 0, so x falls; at x = 0.75, D = 1.25, eA = 0.6 and eB = 0.4 (B is shown 40% of the time though only 25% use it), and dx/dt = 0.25 x 0.6 x 0.6 - 0.75 x 0.4 x 0.4 = 0.09 - 0.12 = -0.03. For x < 0.5: 2 x 0.6 - 0.4 = 0.8 > 0, so x rises. The population is pushed toward x = 0.5 from both sides and the strict equilibrium all-A is unstable; near all-A, B invades whenever r > sA/sB = 1.5.",
      hint: "Near x = 1 the sign is that of sA - r*sB.",
      conceptsExplored: ["adaptive-systems-exposure-weighted-selection-reversal"],
    },
    {
      instruction:
        "Take r = 0.5, so each member of the minority is shown half as often and popular strategies are favoured. Start at x = 0.25, where A is the minority, and compute D, eA, eB and dx/dt. Which pure states are locally stable?",
      expectedOutcome:
        "kA = 0.5 and kB = 1, so D = 0.125 + 0.75 = 0.875, eA = 1/7 = 0.143 and eB = 6/7 = 0.857 (to three decimals), and dx/dt = 0.75 x (1/7) x 0.6 - 0.25 x (6/7) x 0.4 = (0.45 - 0.6)/7 = -0.021, matching the sign of 0.5 x 0.6 - 0.4 = -0.1. Below x = 0.5 the population falls to all-B although A is better; above it 0.6 - 0.5 x 0.4 = 0.4 > 0 sends it to all-A. Both pure states are locally stable, including the non-Nash all-B, and A fails to invade all-B whenever r < sB/sA = 2/3.",
      hint: "Near x = 0 the sign is that of r*sA - sB.",
      conceptsExplored: ["adaptive-systems-exposure-weighted-selection-reversal"],
    },
    {
      instruction:
        "State what Wu adds beyond this toy model, using only what the abstract reports.",
      expectedOutcome:
        "You state that the paper derives the population dynamic from a revision process with state-dependent encounter rates and adoption after favourable payoff signals; that effective MLRP, which accounts for exposure relative to population shares, determines whether better-performing strategies grow faster; that random population encounters preserve MLRP and generate payoff-monotone evolution; and that exposure sufficiently favouring rare strategies makes strict pure Nash equilibria unstable, while exposure sufficiently favouring popular strategies lets non-Nash pure states remain locally stable, even when the signals satisfy MLRP.",
      hint: "Compare with equilibrium guarantees versus learning dynamics: there an equilibrium need not be reached; here you can name the exposure rule that repels or traps the dynamic.",
      conceptsExplored: ["adaptive-systems-exposure-weighted-selection-reversal","adaptive-systems-equilibrium-guarantees-versus-learning-dynamics"],
    },
  ],
};
