/**
 * Without-Loss-of-Generality Equivariant Extension try-session (November-2026 arXiv).
 *
 * @module departments/logic/try-sessions/without-loss-generality-equivariant-extension
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const withoutLossGeneralityEquivariantExtensionSession: TrySessionDefinition = {
  id: "logic-without-loss-generality-equivariant-extension-first-steps",
  title: "Without Loss of Generality: Extending From Canonical Inputs",
  description:
    "Turn 'assume x <= y' into a construction: canonise the input, apply a function defined only on canonical inputs, and undo the symmetry on the output. Then see when the result is equivariant and unique.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take pairs of integers (x, y) with the two-element group {identity, swap} acting by swapping the entries, and let the group act trivially on outputs. Call a pair canonical when x <= y, and let the canoniser swap exactly when x > y. Define f0(x, y) = y - x on canonical pairs only. Extend it by f(pair) = f0(canonical form of pair), and compute f(2, 5) and f(5, 2).",
      expectedOutcome:
        "(2, 5) is already canonical, so f(2, 5) = 5 - 2 = 3. (5, 2) is canonised to (2, 5), so f(5, 2) = 3. The extension gives the same value on a pair and on its swap, which is what equivariance means when outputs do not move. This is the pattern behind 'without loss of generality assume x <= y'. Applying the bare formula y - x to (5, 2) would have given 2 - 5 = -3.",
      hint: "f0 is not defined on (5, 2). Canonise first, then apply f0.",
      conceptsExplored: ["logic-without-loss-generality-equivariant-extension"],
    },
    {
      instruction:
        "Let outputs move too. The group {identity, negate} acts on the integers by sending x to -x, on inputs and on outputs alike. Canonical inputs are x >= 0, and the canoniser negates exactly when x < 0. Take f0(x) = x^2 + x on canonical inputs. The extension canonises, applies f0, then undoes the symmetry on the output. Compute f(3) and f(-3).",
      expectedOutcome:
        "f(3) = 9 + 3 = 12. For -3 the canoniser negates to 3, f0(3) = 12, and undoing the negation on the output gives f(-3) = -12. So f(-3) = -f(3): negating the input negates the output, which is equivariance for this pair of actions. The bare formula x^2 + x at -3 gives 9 - 3 = 6, not -12; the extension is x|x| + x, the odd extension of f0.",
      hint: "Negation is its own inverse, so 'undoing' the symmetry on the output is negating once more.",
      conceptsExplored: ["logic-without-loss-generality-equivariant-extension","math-functions"],
    },
    {
      instruction:
        "Prove uniqueness in the negation setting. Let h be any function on the integers that is equivariant, h(-x) = -h(x), and agrees with f0(x) = x^2 + x on x >= 0. What must h(-3) be? Generalise to every x < 0.",
      expectedOutcome:
        "h(-3) = -h(3) = -f0(3) = -12, the value the construction produced. For any x < 0, h(x) = -h(-x) = -f0(-x), where -x is canonical. Every value of an equivariant extension is forced by the values on canonical inputs, so there is at most 1 equivariant extension and the construction is the only candidate.",
      hint: "Use equivariance once to move the argument into the canonical region, where h and f0 agree.",
      conceptsExplored: ["logic-without-loss-generality-equivariant-extension","log-formal-proof-systems"],
    },
    {
      instruction:
        "Break it. Keep the negation group, its actions and the canoniser, but take f0(x) = x + 1 on x >= 0. Compute the extension at 2, at -2 and at 0, and test equivariance at each.",
      expectedOutcome:
        "f(2) = 3 and f(-2) = -f0(2) = -3, so equivariance holds at 2 and -2. At 0 it fails: 0 is fixed by negation, so equivariance demands f(0) = -f(0), that is f(0) = 0, yet f(0) = f0(0) = 1. No equivariant extension of this f0 exists at all. A canonical input fixed by some symmetry constrains the output there, so the construction needs hypotheses before it yields an equivariant function.",
      hint: "Ask which inputs are left unchanged by a non-identity group element, and what equivariance then says about the output.",
      conceptsExplored: ["logic-without-loss-generality-equivariant-extension"],
    },
    {
      instruction:
        "Count the saving. A property of three dice, each showing 1 to 6, is symmetric under all 3! = 6 reorderings. With sorting as the canoniser, the canonical inputs are the triples with x <= y <= z. How many triples are there in total, and how many canonical ones need checking?",
      expectedOutcome:
        "There are 6^3 = 216 triples. Sorted triples correspond to multisets of size 3 drawn from 6 values, and there are C(8, 3) = 56 of them: 20 with three distinct values, 30 with exactly two equal and 6 with all equal. Checking the property on 56 canonical triples settles all 216, a saving of almost a factor of 4; the factor is below 6 because triples with repeated values have fewer than 6 distinct reorderings.",
      hint: "Count sorted triples by case, or use the multiset formula C(n + k - 1, k) with n = 6 and k = 3. Check: 20 * 6 + 30 * 3 + 6 * 1 = 216.",
      conceptsExplored: ["logic-without-loss-generality-equivariant-extension"],
    },
    {
      instruction:
        "Read a proof as a function. Claim: for all integers x and y, |x - y| = max(x, y) - min(x, y). Prove it for canonical pairs x <= y, check that swapping x and y leaves the claim unchanged, and then say how the proof for the pair (7, 4) is obtained.",
      expectedOutcome:
        "For x <= y: |x - y| = y - x, the max is y and the min is x, so both sides equal y - x. Swapping leaves the claim unchanged because |x - y| = |y - x| and max and min ignore order. For (7, 4), canonise to (4, 7), where both sides equal 3, and transport back: |7 - 4| = 3 = 7 - 4. Under the Curry-Howard correspondence the case proof is a function on canonical inputs and the full proof is its extension, which is how arXiv 2611.17106 captures symmetric w.l.o.g. arguments in a dependently-typed setting.",
      hint: "The proof for a non-canonical pair is the proof for its canonical form, read through the symmetry that relates the two.",
      conceptsExplored: ["logic-without-loss-generality-equivariant-extension","log-formal-proof-systems"],
    },
    {
      instruction:
        "Map the session onto arXiv 2611.17106. Name, in the swap and negation examples, the three ingredients the paper's construction takes, then state what the paper proves about the construction and where it extends it.",
      expectedOutcome:
        "The ingredients are group actions describing the symmetries of the input and of the output (swap or negation), a canoniser capturing how arbitrary inputs are sent to canonical ones (swap if x > y, negate if x < 0), and a function on the canonical inputs (f0). The construction extends any such function to the whole domain, and the authors characterise the conditions on the canonisers which guarantee that it gives the unique equivariant extension. They also extend the construction to algebraic data types, where the symmetries of the constructors both uniquely determine the symmetries of the data type and pave the way for efficient execution.",
      hint: "The f0(x) = x + 1 example shows why a guarantee of this kind needs conditions; the abstract says the paper characterises them.",
      conceptsExplored: ["logic-without-loss-generality-equivariant-extension","logic-decreasing-diagrams-confluence"],
    },
  ],
};
