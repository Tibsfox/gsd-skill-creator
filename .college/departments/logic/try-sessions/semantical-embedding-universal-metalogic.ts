/**
 * Semantical Embedding Universal Metalogic try-session (October-2026 arXiv).
 *
 * @module departments/logic/try-sessions/semantical-embedding-universal-metalogic
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const semanticalEmbeddingUniversalMetalogicSession: TrySessionDefinition = {
  id: "logic-semantical-embedding-universal-metalogic-first-steps",
  title: "Semantical Embedding: Many Logics in One Host",
  description:
    "Embed modal logic by hand in a three-world model: lift propositions to predicates on worlds, define box as a quantifier, and decide validity. Then change the object logic by changing one condition on the relation; the last step connects this to the LogiKEy methodology of arXiv 2610.08214.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Fix three worlds W = {1, 2, 3}. In the embedding a proposition is a predicate on worlds, written here as the set of worlds where it holds. Let p = {1, 2} and q = {2}. Define the lifted connectives pointwise: (not A)(w) = not A(w), (A and B)(w) = A(w) and B(w), (A -> B)(w) = not A(w) or B(w). Compute not p, p and q, and p -> q.",
      expectedOutcome:
        "not p = {3}, p and q = {2}, and p -> q = {2, 3}: the implication fails only at world 1, where p holds and q does not. Each connective of the object logic is defined by the host's own classical connective applied at a world.",
      hint: "Work world by world. A lifted propositional connective never looks at any world other than the one where it is evaluated.",
      conceptsExplored: ["logic-semantical-embedding-universal-metalogic","log-logical-connectives","log-propositional-logic"],
    },
    {
      instruction:
        "Add an accessibility relation R with arrows 1 to 2, 2 to 3 and 3 to 3. Define (box A)(w) as: for every v, if R(w, v) then A(v); and (diamond A)(w) as: for some v, R(w, v) and A(v). Compute box p, box q and diamond p.",
      expectedOutcome:
        "box p = {1}: world 1 sees only world 2, where p holds, while worlds 2 and 3 see only world 3, where p fails. box q = {1} for the same reason, and diamond p = {1}. The modal operators are definitions that use a quantifier of the host logic ranging over worlds.",
      hint: "Each world here has exactly one successor, so box and diamond agree: both ask whether A holds at that successor.",
      conceptsExplored: ["logic-semantical-embedding-universal-metalogic","log-predicate-logic"],
    },
    {
      instruction:
        "Define validity of a lifted formula as holding at every world. Evaluate the K axiom instance box (p -> q) -> (box p -> box q) in this model and decide whether it is valid.",
      expectedOutcome:
        "box (p -> q) = {1, 2, 3}, since the successors 2, 3 and 3 all lie in p -> q = {2, 3}. box p -> box q = {1, 2, 3}, since box p and box q are both {1}. The whole formula is {1, 2, 3}, so it is valid in this model, as the K axiom is in every model.",
      hint: "Compute the three boxes first, then apply the pointwise implication from step 1 twice.",
      conceptsExplored: ["logic-semantical-embedding-universal-metalogic","log-validity-soundness"],
    },
    {
      instruction:
        "Act as a counter-model finder for the T axiom box A -> A. Evaluate box q -> q, then test all 8 propositions A over W and count how many make box A -> A fail at some world.",
      expectedOutcome:
        "box q -> q = {2, 3}: it fails at world 1, where box q holds but q does not. Of the 8 propositions, 4 falsify the axiom: {2}, {3}, {1, 3} and {2, 3}. The model is a counter-model to T, and it has no arrow from 1 to 1 or from 2 to 2.",
      hint: "The axiom fails at w exactly when every successor of w satisfies A but w itself does not. World 3 sees itself, so it can never be the failing world.",
      conceptsExplored: ["logic-semantical-embedding-universal-metalogic","log-validity-soundness"],
    },
    {
      instruction:
        "Change the object logic by one condition on R: require reflexivity, which adds the arrows 1 to 1 and 2 to 2. Recompute box q and box q -> q, and argue in one line why box A -> A is now valid for every A. With a few lines of code, count how many of the 512 relations on W make box A -> A valid for all 8 propositions.",
      expectedOutcome:
        "Now world 1 sees {1, 2} and world 2 sees {2, 3}, so box q is the empty set and box q -> q = {1, 2, 3}. In general, if box A holds at w then A holds at every successor of w, and w is its own successor, so A holds at w. Exactly 64 of the 512 relations validate the axiom for every proposition, and they are exactly the reflexive ones.",
      hint: "A relation on three worlds is a yes or no for each of 9 ordered pairs. Reflexive relations fix 3 of them, leaving 2 to the power 6 choices.",
      conceptsExplored: ["logic-semantical-embedding-universal-metalogic","log-predicate-logic"],
    },
    {
      instruction:
        "Reuse the original R (arrows 1 to 2, 2 to 3, 3 to 3) for a different logic: read box as O, \"it is obligatory that\". Check that every world has at least one successor, then evaluate the D axiom O p -> not O not p.",
      expectedOutcome:
        "Every world has a successor, so R is serial. O p = {1} and O (not p) = {2, 3}, so not O not p = {1} and O p -> not O not p = {1, 2, 3}: valid. The structure that refutes T satisfies D, which suits the deontic reading: at world 1, q is obligatory (O q holds) although q is false there.",
      hint: "Seriality rules out a world with no successors, where O A and O not A would both hold vacuously.",
      conceptsExplored: ["logic-semantical-embedding-universal-metalogic","logic-deontic-logic"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2610.08214). List what stayed fixed and what changed across steps 1 to 6. Then name the stages of the graded sequence of classroom examples in its abstract and the objection it says it rebuts.",
      expectedOutcome:
        "The host stayed fixed: classical reasoning about worlds, predicates and a relation. The object logic changed with the condition on R: none, then reflexivity, then seriality. The abstract's sequence runs from a liars-and-truth-tellers puzzle (propositional to modal logic) to the Wise Men puzzle (dynamic epistemic logic), Boolos's curious inference (what a higher-order meta-logic buys), Chisholm's paradox (deontic logic, from standard to dyadic deontic logic) and Gödel's ontological argument. The objection it rebuts is that embedding everything in classical HOL is monism rather than pluralism.",
      hint: "In a proof assistant the hand computations of steps 3 to 5 are the work of automated theorem provers and (counter-)model finders, which is how one tool serves as the environment for every logic in the sequence.",
      conceptsExplored: ["logic-semantical-embedding-universal-metalogic","logic-dynamic-epistemic-logic","logic-deontic-logic","log-logic-puzzles"],
    },
  ],
};
