/**
 * Decidable First-Order Fragments try-session (August-2026 arXiv scan).
 *
 * @module departments/logic/try-sessions/decidable-first-order-fragments
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const decidableFirstOrderFragmentsSession: TrySessionDefinition = {
  id: "logic-decidable-first-order-fragments-first-steps",
  title: "Decidable Fragments: Counting Variables and Finding Guards",
  description:
    "Translate a modal formula into first-order syntax, sort four sentences into the two-variable, guarded and triguarded fragments, and see by hand why a finite model property makes satisfiability decidable.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Translate the modal formula 'possibly p' (true at a point x when some R-successor of x satisfies P) into first-order logic with x free. Count the distinct variables you used, and name the atom that sits directly under the quantifier beside the rest of the formula.",
      expectedOutcome:
        "You write ∃y (R(x,y) ∧ P(y)). It uses 2 variables, x and y, and the quantifier is relativised by the atom R(x,y), which contains both of them. The formula is in the two-variable fragment and is written in guarded form.",
      hint: "A guard is an atom, conjoined to the body of an existential quantifier or placed as the antecedent under a universal one, that mentions every free variable of the quantified subformula.",
      conceptsExplored: ["logic-decidable-first-order-fragments","log-predicate-logic"],
    },
    {
      instruction:
        "Translate 'possibly possibly p'. First do it naively with a fresh variable for each step, then rewrite it so that only x and y appear, by reusing x for the second step.",
      expectedOutcome:
        "Naive: ∃y (R(x,y) ∧ ∃z (R(y,z) ∧ P(z))), with 3 variables. Reusing: ∃y (R(x,y) ∧ ∃x (R(y,x) ∧ P(x))), with 2 variables and the same meaning, because the inner ∃x rebinds x once the outer x is no longer needed. Any nesting depth of modal operators fits in 2 variables this way, and each quantifier keeps its guard.",
      hint: "Inside the inner quantifier only the current point y matters, so the name x is free to be reused for the next successor.",
      conceptsExplored: ["logic-decidable-first-order-fragments","log-predicate-logic"],
    },
    {
      instruction:
        "Sort four sentences by the two classic tests. (a) ∀x∀y (R(x,y) → R(y,x)). (b) ∀x∀y ((P(x) ∧ Q(y)) → R(x,y)). (c) ∀x∀y∀z (B(x,y,z) → B(z,y,x)). (d) ∀x∀y∀z ((R(x,y) ∧ R(y,z)) → R(x,z)). For each, count the variables, and look for a single atom in the antecedent that contains every quantified variable.",
      expectedOutcome:
        "(a) 2 variables, guard R(x,y): two-variable and guarded. (b) 2 variables, but neither P(x) nor Q(y) contains both x and y: two-variable, not guarded as written. (c) 3 variables, guard B(x,y,z): guarded, not two-variable as written. (d) 3 variables, and neither R(x,y) nor R(y,z) contains all of x, y and z: as written it is in neither fragment. The two sets of formulas overlap, and neither contains the other.",
      hint: "A conjunction of two atoms is not an atom, so it cannot serve as a guard however many variables it mentions in total.",
      conceptsExplored: ["logic-decidable-first-order-fragments","log-predicate-logic"],
    },
    {
      instruction:
        "Apply the triguarded rule stated in the abstract of arXiv 2608.02013: guardedness of quantification is required only for subformulae with three or more free variables. Re-test sentences (a) to (d) from the previous step.",
      expectedOutcome:
        "(a) and (b) quantify over subformulae with at most 2 free variables, so no guard is demanded. (c) has 3 free variables under its quantifiers and supplies the guard B(x,y,z). (d) has 3 free variables under its quantifiers and no guard. So 3 of the 4 sentences pass, and (d) as written still fails. This agrees with the abstract's statement that the triguarded fragment subsumes both the guarded and the two-variable fragment.",
      hint: "The rule never looks at how many variables a whole sentence uses, only at how many are free in the subformula being quantified.",
      conceptsExplored: ["logic-decidable-first-order-fragments"],
    },
    {
      instruction:
        "Find the smallest model of the two-variable sentence S: ∀x∃y R(x,y) ∧ ∀x ¬R(x,x), which says every point has a successor and no point is its own successor. Try a domain with 1 element, then with 2.",
      expectedOutcome:
        "With 1 element a, the first conjunct forces R(a,a) and the second forbids it, so there is no model. With 2 elements a and b, the relation R = {(a,b), (b,a)} works, and it is the only one of the 16 binary relations on a 2-element domain that satisfies S. The smallest model has 2 elements.",
      hint: "A binary relation on 2 elements is a choice of yes or no for each of the 4 ordered pairs, which gives 2^4 = 16 relations; the second conjunct removes every relation containing (a,a) or (b,b).",
      conceptsExplored: ["logic-decidable-first-order-fragments","log-predicate-logic"],
    },
    {
      instruction:
        "Add sentence (d), transitivity, to S. Show that the combined sentence has no finite model, then exhibit an infinite one.",
      expectedOutcome:
        "In a finite model, start at any point and keep taking successors a0, a1, a2 and so on. Some point must repeat, say ai = aj with i < j; transitivity along the chain gives R(ai, aj), that is R(ai, ai), which the second conjunct forbids. So no finite model exists, yet the natural numbers with R read as 'less than' satisfy all three conjuncts. The combined sentence is satisfiable but not finitely satisfiable, so first-order logic as a whole lacks the finite model property; this witness uses sentence (d), the one that failed every test above.",
      hint: "Finitely many points and an endless chain of successors force a repeat; that pigeonhole step is the whole argument.",
      conceptsExplored: ["logic-decidable-first-order-fragments","log-predicate-logic"],
    },
    {
      instruction:
        "Explain why a finite model property yields a decision procedure for satisfiability, then read off what the abstract of arXiv 2608.02013 establishes for the triguarded fragment.",
      expectedOutcome:
        "Run two searches side by side: enumerate finite structures of size 1, 2, 3 and so on, checking each against the sentence, while enumerating proofs of its negation. In a fragment with the finite model property a satisfiable sentence is caught by the first search and an unsatisfiable one by the second, by completeness, so the procedure always halts. For the triguarded fragment the abstract reports the finite model property with a tight doubly exponential bound on the model size, satisfiability that is N2ExpTime-complete when restricting the use of equality and NExpTime-complete when the maximum predicate arity is fixed, NP-completeness in terms of data complexity, and undecidability for many natural extensions, including the liberal use of equality.",
      hint: "With an explicit bound on model size the proof search is no longer needed: only structures up to the bound have to be checked.",
      conceptsExplored: ["logic-decidable-first-order-fragments","log-formal-proof-systems","log-predicate-logic"],
    },
  ],
};
