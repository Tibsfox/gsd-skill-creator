/**
 * Partial Information Decomposition Limits try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/partial-information-decomposition-limits
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const partialInformationDecompositionLimitsSession: TrySessionDefinition = {
  id: "data-science-partial-information-decomposition-limits-first-steps",
  title: "Partial Information Decomposition: Redundancy, Synergy and Where the Lattice Breaks",
  description:
    "Work out the information atoms for small binary examples by hand, see why two sources leave one degree of freedom, and count how the gap grows with three sources before reading what the cited paper proves.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Let X1 and X2 be independent fair bits and Y = X1 XOR X2. Compute I(X1;Y), I(X2;Y) and I(X1,X2;Y) in bits. Then use the equations I(X1;Y) = R + U1, I(X2;Y) = R + U2 and I(X1,X2;Y) = R + U1 + U2 + S with all atoms nonnegative to find R, U1, U2 and S.",
      expectedOutcome:
        "I(X1;Y) = 0 and I(X2;Y) = 0, because Y is a fair bit whatever X1 alone is, while I(X1,X2;Y) = 1 bit. Nonnegativity forces R = U1 = U2 = 0, so S = 1 bit: XOR is pure synergy.",
      hint: "Given X1 = 0, Y equals X2, which is still a fair coin; knowing one input changes nothing about Y.",
      conceptsExplored: ["data-science-partial-information-decomposition-limits","data-science-decision-induced-uncertainty-measures"],
    },
    {
      instruction:
        "Now take one fair bit B and set X1 = X2 = Y = B. Compute the three mutual informations and solve for the atoms. Repeat for independent fair bits X1, X2 with Y = X1.",
      expectedOutcome:
        "For the copied bit all three mutual informations equal 1 bit, so U1 = U2 = 1 - R and S = R - 1; nonnegativity of S forces R = 1, U1 = U2 = S = 0, pure redundancy. For Y = X1 the values are 1, 0 and 1 bit, giving U1 = 1 bit and R = U2 = S = 0, pure unique information.",
      hint: "Substitute U1 = U2 = 1 - R into the last equation before using nonnegativity.",
      conceptsExplored: ["data-science-partial-information-decomposition-limits"],
    },
    {
      instruction:
        "Let X1 and X2 be independent fair bits and let Y = (X1, X2), the pair. Compute the three mutual informations and solve the equations. How many atoms are pinned down? Compare a rule that sets redundancy to the smaller single-source information with a rule that sets it to I(X1;X2) for this target.",
      expectedOutcome:
        "I(X1;Y) = I(X2;Y) = 1 bit and I(X1,X2;Y) = 2 bits, so U1 = U2 = 1 - R and S = R: one free parameter. The smaller-information rule gives R = 1, S = 1, U1 = U2 = 0; the I(X1;X2) rule gives R = 0, S = 0, U1 = U2 = 1 bit. Three equations in four unknowns leave the split to the chosen redundancy measure.",
      hint: "Both answers satisfy all three equations and nonnegativity; the data alone cannot choose between them.",
      conceptsExplored: ["data-science-partial-information-decomposition-limits"],
    },
    {
      instruction:
        "Compute the difference I(X1;Y) + I(X2;Y) - I(X1,X2;Y) for the XOR, copied-bit and pair examples, and express it in atoms using the two-source equations. What can this single number (often called co-information, though sign conventions vary) tell you, and what can it not? Then express the chain-rule term I(X2;Y|X1) = I(X1,X2;Y) - I(X1;Y) in atoms.",
      expectedOutcome:
        "Substituting the equations gives the difference = R - S. It is -1 bit for XOR, +1 bit for the copied bit and 0 for the pair. So it reports only which of redundancy or synergy dominates; the pair shows that 0 is compatible with R = S = 0 and with R = S = 1 bit. The chain-rule term is I(X2;Y|X1) = U2 + S, so an ordered split, like a sequential variance decomposition, credits the second source with its unique and synergistic information lumped together.",
      hint: "(R + U1) + (R + U2) - (R + U1 + U2 + S) collapses in one line.",
      conceptsExplored: ["data-science-partial-information-decomposition-limits","data-science-causal-variance-decomposition"],
    },
    {
      instruction:
        "Move to three sources. The redundancy lattice for three sources has 18 atoms (4 for two sources). Count the Shannon constraints, one mutual information I(S;Y) for each nonempty subset S of {X1, X2, X3}, and find how many atoms remain undetermined if those constraints are independent.",
      expectedOutcome:
        "There are 2^3 - 1 = 7 subset mutual informations, so 18 - 7 = 11 quantities must come from the chosen measure, against 4 - 3 = 1 for two sources. Each extra source multiplies the room for disagreement among measures.",
      hint: "Each subset constraint equals the sum of the atoms lying below that subset in the lattice.",
      conceptsExplored: ["data-science-partial-information-decomposition-limits"],
    },
    {
      instruction:
        "Read the cited result (arXiv 2508.05530, 2025) against your counts. Suppose a decomposition of three sources has nonnegative atoms whose sum exceeds I(X1,X2,X3;Y). Which requirement fails? Then state what the paper does for two sources, for three or more, and outside the lattice.",
      expectedOutcome:
        "The equation for the full set of sources is violated, so nonnegativity and consistency cannot both hold. The paper gives explicit closed-form formulas for all two-source atoms satisfying the full set of axioms and desirable properties, which fixes the free parameter of step 3 in a way that meets those axioms; it reviews the known three-variable counterexample where the sum of atoms exceeds the total information, proves that no lattice-based decomposition can be consistent for all subsets when the number of sources exceeds three, and proposes multivariate unique and synergistic measures outside the lattice that satisfy additivity and continuity, tested on the Ising model.",
      hint: "The abstract says PID suffers from fundamental inconsistencies for three or more sources, and states the impossibility theorem for more than three; keep the two statements separate.",
      conceptsExplored: ["data-science-partial-information-decomposition-limits"],
    },
  ],
};
