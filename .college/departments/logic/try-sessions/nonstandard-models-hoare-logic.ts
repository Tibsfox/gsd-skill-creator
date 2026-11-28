/**
 * Nonstandard Models Hoare Logic try-session (August-2026 arXiv scan).
 *
 * @module departments/logic/try-sessions/nonstandard-models-hoare-logic
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const nonstandardModelsHoareLogicSession: TrySessionDefinition = {
  id: "logic-nonstandard-models-hoare-logic-first-steps",
  title: "Nonstandard Models: When Hoare Rules Underdetermine Programs",
  description:
    "Prove a small loop correct with Hoare triples, see what the proof leaves unsaid, meet nonstandard models of arithmetic, and build a toy unintended reading of the loop rule. The last step states what the cited paper shows and proposes.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A Hoare triple {P} C {Q} says: if P holds before C runs and C terminates, then Q holds afterwards. The assignment axiom is {Q with E substituted for x} x := E {Q}. Use it to find the precondition of x := x + 1 for the postcondition x > 5, then test it on the integers x = 5 and x = 4.",
      expectedOutcome:
        "Substituting x + 1 for x in x > 5 gives x + 1 > 5, that is x > 4. Starting from x = 5 the assignment yields 6, and 6 > 5 holds. Starting from x = 4 it yields 5, which is not greater than 5; that is consistent, because x = 4 does not satisfy the precondition x > 4.",
      hint: "The axiom works backwards: take the postcondition and replace every x in it by the expression being assigned.",
      conceptsExplored: ["logic-nonstandard-models-hoare-logic","log-formal-proof-systems"],
    },
    {
      instruction:
        "Let SUM be the program i := 0; s := 0; while i != n do (i := i + 1; s := s + i). Trace it for n = 4, listing the pair (i, s) each time the loop test is reached. Check that the invariant 2s = i(i + 1) holds at every listed pair, and read off the postcondition.",
      expectedOutcome:
        "The pairs are (0, 0), (1, 1), (2, 3), (3, 6), (4, 10). The invariant gives 0 = 0, 2 = 2, 6 = 6, 12 = 12 and 20 = 20. The loop exits when i = n, so the loop rule yields the postcondition 2s = n(n + 1); for n = 4 that is s = 10. The invariant is preserved in general: if 2s = i(i + 1), then after the body 2(s + i + 1) = (i + 1)(i + 2).",
      hint: "The loop rule: if the body preserves the invariant whenever the test is true, then after the loop the invariant holds and the test is false.",
      conceptsExplored: ["logic-nonstandard-models-hoare-logic","log-formal-proof-systems"],
    },
    {
      instruction:
        "Run SUM with n = -1 for a few iterations. Does it terminate? Is the triple {true} SUM {2s = n(n + 1)} still correct for this input?",
      expectedOutcome:
        "The values of i are 0, 1, 2, 3 and so on, and never equal -1, so the loop does not terminate. The triple is still correct, because a Hoare triple of this kind promises something only about runs that terminate; this reading is called partial correctness. The proof from step 2 goes through unchanged and says nothing about whether the loop ends.",
      hint: "Reread the definition of the triple in step 1 and look for the words 'and C terminates'.",
      conceptsExplored: ["logic-nonstandard-models-hoare-logic","logic-ltl-finite-infinite-trace-semantics"],
    },
    {
      instruction:
        "Now the arithmetic precedent. Add to the first-order truths of arithmetic a new constant c and the infinitely many axioms c > 0, c > 1, c > 2 and so on. Take the finite subset c > 0 up to c > 41 and find a value of c among the ordinary natural numbers that satisfies it. Then apply the compactness theorem: if every finite subset of a set of first-order sentences has a model, the whole set has a model.",
      expectedOutcome:
        "c = 42 satisfies c > 0 up to c > 41, and in the same way any finite subset is satisfied by one more than the largest numeral it mentions. By compactness the whole set has a model. That model satisfies every first-order truth of arithmetic yet contains an element c larger than every numeral, so it is not the standard natural numbers: it is a nonstandard model. The axioms did not determine their intended model.",
      hint: "No single natural number satisfies all the axioms c > n at once; compactness supplies a model without naming one.",
      conceptsExplored: ["logic-nonstandard-models-hoare-logic","log-predicate-logic"],
    },
    {
      instruction:
        "Build a toy unintended reading of a programming language. Keep the usual meaning of assignment, sequencing and branching, but declare that a while loop never produces a final state. Check the loop rule under this reading. Then compare the two readings on the program W: while x != x do skip, started with x = 3. How many final states does each reading give, and does each satisfy the derivable triple {x = 3} W {x = 3}?",
      expectedOutcome:
        "Under the toy reading the conclusion of the loop rule, {I} while b do C {I and not b}, holds vacuously because there are no terminating runs to check, and the other rules are unchanged, so every derivable triple still holds. For W the usual reading performs 0 iterations and gives 1 final state, with x = 3; the toy reading gives 0 final states. Both satisfy {x = 3} W {x = 3}. Two readings that disagree about what W does satisfy the same rules, so the rules alone do not single out one of them. This toy is an illustration, not the paper's construction.",
      hint: "A partial-correctness triple can be falsified only by a terminating run that ends in a state violating Q. A reading with fewer terminating runs can never falsify more triples.",
      conceptsExplored: ["logic-nonstandard-models-hoare-logic","log-formal-proof-systems"],
    },
    {
      instruction:
        "Add a proof obligation and watch the toy reading fail. Textbook total correctness asks each loop for a variant: a natural-number expression that strictly decreases on every iteration. For SUM with n >= 0 use the variant n - i and list its values for n = 4. Then ask whether the toy reading from step 5 can satisfy the stronger claim that SUM started with n = 4 terminates with s = 10.",
      expectedOutcome:
        "The variant takes the values 4, 3, 2, 1, 0, decreasing by 1 on each of the 4 iterations, so the loop must stop, and the usual reading terminates with s = 10. The toy reading produces no final state for SUM, so it fails the stronger claim and does not satisfy the enlarged rule set. One extra obligation that the intended semantics meets has removed an unintended model. The variant rule is a textbook example of such an obligation; the cited paper proposes its own.",
      hint: "A natural number cannot decrease forever, so a strictly decreasing variant bounds the number of iterations by its starting value.",
      conceptsExplored: ["logic-nonstandard-models-hoare-logic"],
    },
    {
      instruction:
        "Connect the steps to the cited paper. State what it shows about axiomatic semantics based on Hoare logic, what it proposes, and why existing proofs are not disturbed.",
      expectedOutcome:
        "Patrick Cousot (arXiv 2608.22998, 2026) shows that, similar to Skolem's nonstandard models of Peano's naturals, axiomatic semantics based on Hoare logic has nonstandard models and so does not specify a unique, well-defined, and formal operational semantics of programming languages. The paper proposes to enrich axiomatic semantics with additional proof obligations to solve this ambiguity problem. These obligations are always satisfied for standard trace models, so Hoare logic proofs are unchanged for these standard models. Step 4 is the arithmetic precedent, and steps 5 and 6 show the same shape in miniature.",
      hint: "Look for the same pattern in both settings: a set of rules, an intended model, an unintended model that satisfies the same rules, and an added requirement that the intended model meets.",
      conceptsExplored: ["logic-nonstandard-models-hoare-logic","log-formal-proof-systems","log-predicate-logic"],
    },
  ],
};
