/**
 * Selection Function Conditionals try-session (August-2026 arXiv scan).
 *
 * @module departments/logic/try-sessions/selection-function-conditionals
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const selectionFunctionConditionalsSession: TrySessionDefinition = {
  id: "logic-selection-function-conditionals-first-steps",
  title: "Selection Function Conditionals: If Beyond the Truth Table",
  description:
    "Evaluate one counterfactual about striking a match in a three-world model, first with the material conditional and then with a selection function, and watch the two readings come apart. The last step states what the cited paper proves about axiomatizing this semantics.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Set up three worlds. In w0, the actual world, a match is not struck, is dry and is not lit. In w1 it is struck, dry and lit. In w2 it is struck, wet and not lit. Write the propositions S (struck) and L (lit) as sets of worlds. Then evaluate the material conditionals S -> L and S -> not-L at w0.",
      expectedOutcome:
        "S = {w1, w2} and L = {w1}. S is false at w0, so both S -> L and S -> not-L are true at w0. The material conditional makes 'if the match were struck it would light' and 'if the match were struck it would not light' true together, only because the match was not struck.",
      hint: "A material conditional is false only when its antecedent is true and its consequent false; a false antecedent makes it true whatever the consequent says.",
      conceptsExplored: ["logic-selection-function-conditionals","log-logical-connectives"],
    },
    {
      instruction:
        "Rank the worlds by similarity to w0: w0 first, then w1, then w2, on the ground that w1 keeps the match dry as it actually is. The selection function f(A, w0) returns the first world in this ranking that belongs to the proposition A. The conditional A > C is true at w0 exactly when f(A, w0) belongs to C. Compute f(S, w0), then decide S > L and S > not-L at w0.",
      expectedOutcome:
        "The first member of S = {w1, w2} in the ranking is w1, so f(S, w0) = w1. L = {w1} contains w1, so S > L is true at w0. Not-L = {w0, w2} does not contain w1, so S > not-L is false at w0. Exactly one of the pair is true, unlike the material reading under which both were true.",
      hint: "Find the selected world first; after that the conditional is just a membership test for the consequent.",
      conceptsExplored: ["logic-selection-function-conditionals","log-logical-connectives"],
    },
    {
      instruction:
        "Keep the worlds and all the facts unchanged, but swap the ranking from w0 to w0, w2, w1. Recompute S > L at w0. What does the result show about defining this conditional by a truth table?",
      expectedOutcome:
        "Now f(S, w0) = w2, and L is false at w2, so S > L is false at w0. The truth values of S and L at w0 are the same as before, both false, yet the conditional changed from true to false. A truth table has a single entry for the row false-false, so no truth table computes this connective: its value depends on the selection function.",
      hint: "Truth-functional means the truth values of the parts at the world of evaluation fix the value of the whole. Here they stayed fixed while the whole changed.",
      conceptsExplored: ["logic-selection-function-conditionals","log-propositions-truth-values","log-logical-connectives"],
    },
    {
      instruction:
        "Return to the ranking w0, w1, w2. Let W = {w2} be the proposition that the match is wet. Evaluate (S and W) > L at w0 and compare it with S > L from step 2. Then evaluate the material conditional (S and W) -> L at w0.",
      expectedOutcome:
        "S and W = {w2}, so f(S and W, w0) = w2, where L is false: (S and W) > L is false at w0 although S > L is true there. Strengthening the antecedent, the step from A > C to (A and B) > C, fails. For the material conditional it cannot fail: (S and W) -> L is true at w0 because its antecedent is false, and in general A -> C entails (A and B) -> C.",
      hint: "Adding a conjunct to the antecedent can move the selected world further away, to a world where the consequent no longer holds.",
      conceptsExplored: ["logic-selection-function-conditionals","log-logical-connectives","log-validity-soundness"],
    },
    {
      instruction:
        "A selection function must return w itself whenever A is already true at w. Use this rule to evaluate S > L at w1 and at w2 without any ranking. Then list the worlds where S > L is true and the worlds where S > not-L is true.",
      expectedOutcome:
        "At w1, S is true, so f(S, w1) = w1; L is true at w1, so S > L is true there. At w2, f(S, w2) = w2; L is false there, so S > L is false and S > not-L is true. Together with step 2, S > L is true at {w0, w1} and S > not-L is true at {w2}. Where the antecedent is true the conditional takes the truth value of its consequent, which is why modus ponens is valid. At each of the 3 worlds exactly one of the two conditionals holds, because a single selected world settles both.",
      hint: "No world is more similar to w than w itself, so a true antecedent selects the world you are standing in.",
      conceptsExplored: ["logic-selection-function-conditionals","log-validity-soundness"],
    },
    {
      instruction:
        "A selection function takes a proposition and a world as arguments. With 3 worlds, count the propositions and then the argument pairs. Sort the pairs into four groups: fixed by the rule of step 5, empty proposition, exactly one candidate world, and a real choice. How many selection functions that always return a world of the proposition and obey the rule of step 5 exist on 3 worlds? How many argument pairs are there with 4 worlds?",
      expectedOutcome:
        "There are 2^3 = 8 propositions and 8 x 3 = 24 pairs. Each world belongs to 4 propositions, so 12 pairs are fixed by returning the world itself. The empty proposition gives 3 pairs with nothing to select, where the conditional counts as vacuously true. Of the remaining 9 pairs, 6 have a single candidate world and 3 offer a choice between two worlds, one choice per base world, so there are 2^3 = 8 selection functions. With 4 worlds there are 16 x 4 = 64 pairs.",
      hint: "For the base world w0, the non-empty propositions that exclude w0 are {w1}, {w2} and {w1, w2}; only the last leaves a choice.",
      conceptsExplored: ["logic-selection-function-conditionals"],
    },
    {
      instruction:
        "The logical problem of conditionals asks for an axiomatization: a mechanically checkable set of axioms and rules whose theorems are exactly the formulas true at every world of every model of this kind. State what the cited paper says about the sentential language and about the language with first-order quantifiers, and contrast the second with classical first-order logic.",
      expectedOutcome:
        "According to the paper (arXiv 2608.07387, 2026), the sentential form of this semantics is recursively axiomatizable, but its enrichment with first-order quantifiers is not: Stalnaker's logical problem of conditionals is unsolvable in the language with first-order quantifiers. The authors demonstrate this by showing how to interpret arithmetic in the logic. Classical first-order logic, by contrast, has a complete proof system, so quantifiers added to truth-functional connectives keep axiomatizability, while quantifiers added to the selection-function conditional lose it.",
      hint: "Steps 1 to 6 used only the sentential language, the side of the boundary on which a recursive axiomatization exists.",
      conceptsExplored: ["logic-selection-function-conditionals","log-predicate-logic","log-formal-proof-systems"],
    },
  ],
};
