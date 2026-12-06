/**
 * Relevant Logic Variable Sharing try-session (November-2026 arXiv).
 *
 * @module departments/logic/try-sessions/relevant-logic-variable-sharing
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const relevantLogicVariableSharingSession: TrySessionDefinition = {
  id: "logic-relevant-logic-variable-sharing-first-steps",
  title: "Relevant Logic: Implication That Shares Content",
  description:
    "A first pass through relevance as a constraint on implication: test formulas for shared variables, evaluate the ternary-relation clause on a small model, find an interpolant, and connect to the nested-sequent proofs for B+.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "List the propositional variables of the antecedent and of the consequent for four implications: (a) p -> (q -> q), (b) (p & ~p) -> q, (c) (p & q) -> p, (d) p -> (q -> p). Mark which share a variable across the main arrow, then check by truth table that (a) and (b) are classical tautologies.",
      expectedOutcome:
        "(a) has {p} against {q} and (b) has {p} against {q}: no shared variable. (c) has {p, q} against {p} and (d) has {p} against {p, q}: both share p. All 4 rows of the table for (a) are true because q -> q is always true, and all 4 rows for (b) are true because p & ~p is always false. So classical logic proves two implications whose two sides have nothing in common, and a logic with the variable-sharing property must reject both.",
      hint: "The variable-sharing property says: if A -> B is a theorem, then A and B have at least one variable in common. Read it as a filter on candidate theorems.",
      conceptsExplored: ["logic-relevant-logic-variable-sharing","log-propositional-logic","log-logical-connectives"],
    },
    {
      instruction:
        "Evaluate implication with a ternary relation. Take points a, b, c with the single triple R(a, b, c). Let p be true at a and b only, and q true at b and c only. Use the clause: A -> B holds at x when, for every triple R(x, y, z), A at y gives B at z. Decide p -> q, q -> p, p -> p and q -> q at the point a.",
      expectedOutcome:
        "Only the triple (a, b, c) starts at a, so each test reads the antecedent at b and the consequent at c. p -> q holds (p at b, q at c). q -> p fails (q at b, but p is false at c). p -> p fails (p at b, but p is false at c). q -> q holds (q at b and at c). Result: 2 hold and 2 fail, and even the identity p -> p can fail at a point, because antecedent and consequent are checked at two different points.",
      hint: "Do not look at what is true at a itself. The clause reads the antecedent at the second point of the triple and the consequent at the third.",
      conceptsExplored: ["logic-relevant-logic-variable-sharing","logic-selection-function-conditionals"],
    },
    {
      instruction:
        "Add a normal point g, the point at which validity is judged: A -> B holds at g when, at every point x of the model, A at x gives B at x. Keep the model of the previous step, with p and q false at g. Check p -> p and then p -> (q -> p) at g.",
      expectedOutcome:
        "p -> p holds at g, since p at x gives p at x for each of the 4 points. For p -> (q -> p), take x = a: p is true at a, but q -> p fails at a by the previous step, so the implication fails at g. The model refutes p -> (q -> p) although its two sides share p. Variable sharing is therefore a necessary condition for being a theorem of a relevant logic, not a sufficient one.",
      hint: "You need one point where p is true and q -> p is false. The previous step already found a point where q -> p fails.",
      conceptsExplored: ["logic-relevant-logic-variable-sharing","log-validity-soundness"],
    },
    {
      instruction:
        "Find a Craig interpolant for (p & q) -> (p | r): a formula C that uses only variables occurring on both sides, such that (p & q) -> C and C -> (p | r) both hold.",
      expectedOutcome:
        "The only shared variable is p, and C = p works: (p & q) -> p is conjunction elimination and p -> (p | r) is disjunction introduction. Each half shares the variable p across its own arrow, so the interpolant is a witness of the shared content that links antecedent to consequent.",
      hint: "First intersect the variable sets: {p, q} and {p, r} meet in {p}. The interpolant may use nothing else.",
      conceptsExplored: ["logic-relevant-logic-variable-sharing","log-logical-connectives"],
    },
    {
      instruction:
        "Explain why Craig interpolation gives variable sharing when the language has no constants such as 'true' or 'false'. Suppose A -> B is a theorem with an interpolant C, and suppose A and B share 0 variables. How many formulas could C be?",
      expectedOutcome:
        "With no constants every formula contains at least 1 variable, so there are 0 formulas over an empty set of variables and no interpolant C can exist. Hence a theorem A -> B that has an interpolant must have a shared variable: interpolation for relevant implication implies variable sharing in a constant-free propositional language, as the abstract of arXiv 2611.16758 states. Classical logic interpolates (p & ~p) -> q only by using the constant 'false'.",
      hint: "Try to write down any formula at all using no variables and no constants. Connectives need something to connect.",
      conceptsExplored: ["logic-relevant-logic-variable-sharing","log-propositional-logic"],
    },
    {
      instruction:
        "Match proof structure to semantics. A Kripke accessibility relation links 2 points and a Routley-Meyer relation links 3. If one sequent stands for the current point, how many nested components does a nesting operator need in each case, and what does arXiv 2611.16758 prove with the second kind?",
      expectedOutcome:
        "A binary relation leaves 1 further point, so nesting is unary; a ternary relation leaves 2 further points, so the nesting operator is binary, the binary relevant blocks of the paper's calculus. After establishing soundness and cut-free completeness, the authors prove that B+, the negation-free fragment of base relevant logic B, enjoys both the variable-sharing property and the Craig interpolation property: the first syntactic proof of the former and the first proof of the latter for B+, both derived directly from the cut-free system.",
      hint: "Subtract the current point from the arity of the relation: 2 - 1 and 3 - 1.",
      conceptsExplored: ["logic-relevant-logic-variable-sharing","logic-weak-normalization-of-proofs"],
    },
  ],
};
