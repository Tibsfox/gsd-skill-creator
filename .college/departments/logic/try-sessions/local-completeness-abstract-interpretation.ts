/**
 * Local Completeness Abstract Interpretation try-session (July-2026 arXiv).
 *
 * @module departments/logic/try-sessions/local-completeness-abstract-interpretation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const localCompletenessAbstractInterpretationSession: TrySessionDefinition = {
  id: "logic-local-completeness-abstract-interpretation-first-steps",
  title: "Local Completeness: When an Analysis Raises No False Alarms",
  description:
    "A pencil-and-paper pass over the five-element sign domain: build an abstract transformer, test local completeness at three preconditions, and watch a false alarm appear exactly where the test fails. The last step connects the examples to why the locally complete programs cannot be enumerated.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Fix the sign domain with exactly five elements: Bot (no values), Neg (all negative integers), Zero (only 0), Pos (all positive integers) and Top (all integers). The abstraction alpha sends a set of integers to the least element that contains it. Compute alpha of {2, 5}, {-3}, {0}, {-1, 1} and the empty set.",
      expectedOutcome:
        "You get alpha({2, 5}) = Pos, alpha({-3}) = Neg, alpha({0}) = Zero, alpha({-1, 1}) = Top and alpha of the empty set = Bot. You notice the loss in the fourth case: no element of this domain means nonzero, so {-1, 1} is abstracted to Top, which also describes 0.",
      hint: "Top is forced whenever a set mixes two sign classes, because this domain has no elements for nonnegative, nonpositive or nonzero.",
      conceptsExplored: ["logic-local-completeness-abstract-interpretation"],
    },
    {
      instruction:
        "Build the best abstract transformer for the statement x := x + 1: for each abstract element a, apply the statement to every integer described by a and take alpha of the result. Fill in the five-row table.",
      expectedOutcome:
        "Bot goes to Bot, Neg goes to Top, Zero goes to Pos, Pos goes to Pos and Top goes to Top. The Neg row is the imprecise one: adding 1 to the negative integers gives every integer up to and including 0, which mixes Neg and Zero, so the least element containing the result is Top.",
      hint: "Work from the concrete side: the negatives are ..., -3, -2, -1, so after adding 1 they become ..., -2, -1, 0.",
      conceptsExplored: ["logic-local-completeness-abstract-interpretation"],
    },
    {
      instruction:
        "Test local completeness of x := x + 1 at three preconditions. For each P compute both sides: the abstraction of the concrete result, alpha(f(P)), and the abstract result, which is the table entry for alpha(P). Use P1 = {2, 5}, P2 = {-3} and P3 = {-2, -1}.",
      expectedOutcome:
        "P1: f(P1) = {3, 6}, whose abstraction is Pos, and the table gives Pos for Pos; equal, so locally complete. P2: f(P2) = {-2}, whose abstraction is Neg, but the table gives Top for Neg; not equal, so locally incomplete. P3: f(P3) = {-1, 0}, whose abstraction is Top, and the table gives Top for Neg; equal, so locally complete. P2 and P3 have the same abstraction Neg, so local completeness depends on the concrete precondition and not only on its abstraction.",
      hint: "Local completeness at P is the equation alpha(f(P)) = f_abs(alpha(P)). Soundness alone promises only that the left side is below or equal to the right side.",
      conceptsExplored: ["logic-local-completeness-abstract-interpretation","log-validity-soundness"],
    },
    {
      instruction:
        "Turn the equation into a verification verdict. After x := x + 1 the program asserts that x is negative, and the analyser raises an alarm unless its abstract result is Neg or Bot. Decide for P2 = {-3} and for P3 = {-2, -1} whether the alarm is raised and whether some real execution violates the assertion.",
      expectedOutcome:
        "For P2 the abstract result is Top, so the alarm is raised, but the only execution ends with x = -2, which satisfies the assertion: a false alarm. For P3 the abstract result is also Top and the alarm is raised, and the execution starting from -1 ends with x = 0, which violates the assertion: a true alarm. At the locally complete precondition the alarm is genuine; the false positive appears at the precondition where local completeness fails.",
      hint: "When the two sides of the equation agree, the abstract result is the tightest description this domain can give of what really happens, so an alarm about a property the domain can express cannot be spurious.",
      conceptsExplored: ["logic-local-completeness-abstract-interpretation","log-validity-soundness"],
    },
    {
      instruction:
        "Contrast local with global completeness. Build the table for the statement x := -x and check the equation at P2 = {-3} and at the awkward set {-1, 1}. Then say whether x := x + 1 is globally complete on this domain.",
      expectedOutcome:
        "For x := -x the table is Bot to Bot, Neg to Pos, Zero to Zero, Pos to Neg, Top to Top. At P2 the concrete result is {3}, whose abstraction is Pos, and the table gives Pos for Neg. At {-1, 1} the concrete result is {1, -1}, whose abstraction is Top, and the table gives Top for Top. Negation only swaps sign classes, so the equation holds at every precondition and the statement is globally complete. x := x + 1 is not globally complete, because it fails at P2, yet it is locally complete at P1 and P3.",
      hint: "Global completeness is local completeness at every precondition at once, so a single failing precondition such as P2 refutes it.",
      conceptsExplored: ["logic-local-completeness-abstract-interpretation","log-formal-proof-systems"],
    },
    {
      instruction:
        "Analyse the two-statement program x := x + 1; x := x - 1 from the precondition P = {5} by applying abstract transformers statement by statement, and compare with the one-statement program skip, which computes the same function.",
      expectedOutcome:
        "Concretely both programs end in {5}, whose abstraction is Pos. Abstractly the first program starts at Pos, stays at Pos after adding 1, then reaches Top after subtracting 1, because the positive integers minus 1 include 0. The analysis of the two-statement program returns Top where the truth is Pos, while the analysis of skip returns Pos. The loss sits in the second statement: at {6} the concrete side gives alpha({5}) = Pos and the abstract side gives Top. Rewriting a program can change the completeness of its analysis without changing what it computes.",
      hint: "The abstract interpreter never sees the set {6}; it sees only Pos, and Pos minus 1 has to cover 0, 1, 2 and so on.",
      conceptsExplored: ["logic-local-completeness-abstract-interpretation"],
    },
    {
      instruction:
        "Step back from single examples to the class of all programs. Suppose someone offers a procedure that lists programs and claims it lists exactly those that are locally complete for a fixed non-trivial abstract domain. A set is productive when a computable procedure turns any program enumerating a subset of it into a member that the enumeration misses. State what the cited paper proves about the claim and what positive result it adds.",
      expectedOutcome:
        "You state that the claim must fail: the paper proves that the class of programs inducing a predicate transformer that is locally complete for a given non-trivial abstract domain is productive, hence not computably enumerable, and that under mild hypotheses the same holds for its complement, with the first class in Π^0_2 and the second in Σ^0_2. The positive result is that the classes of locally complete programs admit decidable coverings, so program transformation yields an effective enumeration of a representative subset that entirely covers the class.",
      hint: "Step 6 showed that rewriting a program can restore completeness. The paper describes its covering as capturing from the outside a class that eludes enumeration from within.",
      conceptsExplored: ["logic-local-completeness-abstract-interpretation","log-formal-proof-systems"],
    },
  ],
};
