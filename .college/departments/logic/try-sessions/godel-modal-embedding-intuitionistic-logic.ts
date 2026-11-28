/**
 * Gödel Modal Embedding of Intuitionism try-session (September-2026 arXiv).
 *
 * @module departments/logic/try-sessions/godel-modal-embedding-intuitionistic-logic
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const godelModalEmbeddingIntuitionisticLogicSession: TrySessionDefinition = {
  id: "logic-godel-modal-embedding-intuitionistic-logic-first-steps",
  title: "Gödel's Embedding: Intuitionistic Logic Read Inside S4",
  description:
    "Translate a few small formulas into the modal logic S4, evaluate them on two- and three-world models, and see excluded middle and double-negation elimination fail while their intuitionistic relatives hold. The last step sorts the history of the embedding as the cited paper's abstract tells it.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Use this standard form of the translation T: T(p) = □p for an atom p, T(⊥) = ⊥, T(A ∧ B) = T(A) ∧ T(B), T(A ∨ B) = T(A) ∨ T(B), and T(A → B) = □(T(A) → T(B)), with ¬A read as A → ⊥. Translate p → p, ¬p and p ∨ ¬p, and count the boxes in each result.",
      expectedOutcome:
        "T(p → p) = □(□p → □p) with 3 boxes; T(¬p) = □(□p → ⊥), which is □¬□p, with 2 boxes; T(p ∨ ¬p) = □p ∨ □¬□p with 3 boxes. Each atom occurrence and each implication contributes exactly one box, and ∧, ∨ and ⊥ contribute none.",
      hint: "Work from the inside out. Negation is an implication into ⊥, so it receives a box of its own in addition to the box on its atom.",
      conceptsExplored: ["logic-godel-modal-embedding-intuitionistic-logic","log-propositional-logic"],
    },
    {
      instruction:
        "Build the smallest S4 model that separates the two logics: worlds a and b, where a sees a and b, and b sees only b. This relation is reflexive and transitive. Let p be true at b only. A formula □X is true at a world when X is true at every world it sees. Evaluate □p, □¬□p and T(p ∨ ¬p) at both worlds.",
      expectedOutcome:
        "□p is false at a, because a sees itself and p is false there, and true at b. So ¬□p is true at a and false at b, and □¬□p is false at both worlds, since each of them sees b. T(p ∨ ¬p) = □p ∨ □¬□p is therefore false at a and true at b. Theorems of S4 are true at every world of every reflexive transitive model, so T(p ∨ ¬p) is not a theorem of S4, and by soundness of the embedding p ∨ ¬p is not intuitionistically provable.",
      hint: "World a is a stage at which p is not yet settled and b is a later stage at which it is. At a, neither 'p is established' nor 'p can never be established' holds.",
      conceptsExplored: ["logic-godel-modal-embedding-intuitionistic-logic","log-propositional-logic","logic-intuitionistic-modal-logic"],
    },
    {
      instruction:
        "Translate p → ¬¬p, which is intuitionistically provable, and argue that the result is true at every world of every reflexive transitive model, marking where you use reflexivity and where transitivity. Then test it on a frame that is not transitive: worlds a, b, c, each seeing itself, a also sees b, b also sees c, but a does not see c; p is true at a and b only.",
      expectedOutcome:
        "T(p → ¬¬p) = □(□p → □¬□¬□p), with 5 boxes. Suppose □p holds at a world w and let v be any world w sees. Transitivity gives □p at v, and reflexivity lets v see itself, so v sees a world where □p holds, which is what ¬□¬□p says at v. Hence the translation is valid in S4. On the non-transitive frame □p is true at a only; □¬□p is true at b and c, so ¬□¬□p is false at b, □¬□¬□p is false at a, and the translation is false at a. So transitivity cannot be dropped; reflexivity was used only to give v a world it sees.",
      hint: "¬□¬□p at v says: some world that v sees satisfies □p. Transitivity corresponds to the S4 principle □X → □□X, and reflexivity to □X → X.",
      conceptsExplored: ["logic-godel-modal-embedding-intuitionistic-logic","logic-intuitionistic-modal-logic"],
    },
    {
      instruction:
        "Reverse the implication: translate ¬¬p → p and evaluate it at world a of the two-world model from step 2 (a sees a and b, b sees b, p true at b only).",
      expectedOutcome:
        "T(¬¬p → p) = □(□¬□¬□p → □p), again with 5 boxes. In that model □p holds at b, and both a and b see b, so ¬□¬□p holds at both worlds and □¬□¬□p is true at a. But □p is false at a, so the implication inside the outer box is false at a and the translation is false at a. Double-negation elimination is a classical tautology whose translation is not valid in S4, so it is not intuitionistically provable, although its converse from step 3 is.",
      hint: "At a it is true that p cannot be ruled out, since the later world b establishes it, yet p is not established at a itself.",
      conceptsExplored: ["logic-godel-modal-embedding-intuitionistic-logic","log-propositional-logic"],
    },
    {
      instruction:
        "Read □ as 'it is provable that'. Show that in a reflexive transitive model, if □p is true at a world then it is true at every world that world sees. Check this on the chain a, b, c in which each world sees itself and all later worlds, with p true at a and c only. Then say why the translation boxes its atoms.",
      expectedOutcome:
        "If □p holds at w and w sees v, then every world v sees is also seen by w, by transitivity, so p holds there and □p holds at v. On the chain, p is true at a and false at the later world b, so p alone does not persist; □p is false at a and b and true at c only, and c sees only itself, so □p does persist. Persistence expresses that what has been proved stays proved, and boxing the atoms guarantees it: every translated formula T(A) persists in this way.",
      hint: "A box formula looks at all later worlds at once, so moving to a later world can only shrink the set of worlds it has to check.",
      conceptsExplored: ["logic-godel-modal-embedding-intuitionistic-logic","logic-justification-logic"],
    },
    {
      instruction:
        "State the two halves of the embedding theorem for T, and say which half steps 2 and 4 relied on. Then read the abstract of arXiv 2609.24673 and assign each half, and each extension, to the people the abstract names.",
      expectedOutcome:
        "Soundness: if A is intuitionistically provable then T(A) is provable in S4. Faithfulness: if T(A) is provable in S4 then A is intuitionistically provable. Steps 2 and 4 used soundness in contrapositive form. According to the abstract, Gödel's original publication proved only soundness for intuitionistic propositional logic; the converse was proved fifteen years later by McKinsey and Tarski, although Gödel had obtained a proof of faithfulness in unpublished notes in 1941; Rasiowa and Sikorski later extended the embedding to first-order intuitionistic logic; and in 1954 Maehara independently obtained the same results using proof-theoretic methods, even extending the embedding to one from intuitionistic first-order logic into intuitionistic first-order modal logic. The cited document presents an English translation of Maehara's 1954 paper.",
      hint: "Soundness lets a countermodel in S4 refute intuitionistic provability. Faithfulness is the half that makes S4 an exact mirror: every intuitionistically unprovable formula has a translation that S4 does not prove.",
      conceptsExplored: ["logic-godel-modal-embedding-intuitionistic-logic","log-formal-proof-systems","logic-intuitionistic-modal-logic"],
    },
  ],
};
