/**
 * Justification Logic try-session (July-2026 arXiv).
 *
 * @module departments/logic/try-sessions/justification-logic
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const justificationLogicSession: TrySessionDefinition = {
  id: "logic-justification-logic-first-steps",
  title: "Justification Logic: Proofs as Terms Inside Formulas",
  description:
    "Replace the modal box with explicit proof terms, build and type-check small terms by hand, compare a Hilbert-style proof with its lambda-term, and normalise a term that contains a detour. The last step connects both kinds of proof term to the cited paper.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start from the modal principle K, box(A → B) → (box A → box B), reading box as is provable. Rewrite it so that every box is replaced by an explicit proof term and the conclusion names the proof it obtains.",
      expectedOutcome:
        "You write s:(A → B) → (t:A → (s·t):B): if s is a proof of A → B and t is a proof of A, then the application s·t is a proof of B. The boxed version says only that proofs exist; the explicit version shows how the proof of B is built from the other two.",
      hint: "Read t:A as t is a proof of A. Modus ponens consumes two proofs, so the new term needs a binary operation on terms; its usual name is application.",
      conceptsExplored: ["logic-justification-logic","log-formal-proof-systems"],
    },
    {
      instruction:
        "Given the three facts a:(P → Q), b:(Q → R) and c:P, construct a term that proves R and count the applications it uses. Then explain why (b·a)·c is not a correct proof term here.",
      expectedOutcome:
        "First a·c proves Q, then b·(a·c) proves R, using 2 applications. The term (b·a)·c fails at its first step: b proves Q → R, so it must be applied to a proof of Q, and a is a proof of P → Q, not of Q.",
      hint: "The application s·t is justified only when s proves an implication whose left side is exactly the formula that t proves.",
      conceptsExplored: ["logic-justification-logic","log-propositional-logic"],
    },
    {
      instruction:
        "Now use the Curry-Howard reading, in which a proof of an implication is a function. Write a typed lambda-term of type (P → Q) → ((Q → R) → (P → R)) and check its type by hand, counting abstractions and applications.",
      expectedOutcome:
        "The term is λf. λg. λx. g (f x). With f of type P → Q, g of type Q → R and x of type P, the subterm f x has type Q and g (f x) has type R, so the whole term has the required type. It contains 3 abstractions, matching 3 implication introductions, and 2 applications, matching the 2 uses of modus ponens in the previous step.",
      hint: "Each lambda discharges one hypothesis. The body g (f x) is the term b·(a·c) from the previous step with the named proofs replaced by variables.",
      conceptsExplored: ["logic-justification-logic","log-formal-proof-systems"],
    },
    {
      instruction:
        "Prove A → A twice. First use a Hilbert-style system with modus ponens and the two axiom schemes K: A → (B → A) and S: (A → (B → C)) → ((A → B) → (A → C)), and count the lines. Then give the lambda-term of type A → A.",
      expectedOutcome:
        "The Hilbert-style proof takes 5 lines: an instance of S with B set to A → A and C set to A, an instance of K with B set to A → A, modus ponens, an instance of K with B set to A, and modus ponens again. That is 3 axiom instances and 2 uses of modus ponens, and as a proof term it has the shape (S·K)·K. The lambda-term is λx. x, a single abstraction. Both are proofs of the same formula, written in two different term languages.",
      hint: "The instance of S is (A → ((A → A) → A)) → ((A → (A → A)) → (A → A)). Both of its premises are instances of K.",
      conceptsExplored: ["logic-justification-logic","log-formal-proof-systems","log-propositional-logic"],
    },
    {
      instruction:
        "Normalise a proof with a detour. Take a of type P → Q and c of type P, and reduce the term (λf. λx. f x) a c by beta-reduction one step at a time, checking the type before and after.",
      expectedOutcome:
        "The first step substitutes a for f and gives (λx. a x) c; the second substitutes c for x and gives a c. That is 2 beta-steps, and a c is in normal form. The original term and the result both have type Q, so reduction changed the proof but not the formula proved. Each beta-step removes a detour in which an implication is introduced and immediately used; in a sequent calculus the corresponding operation is the elimination of cuts.",
      hint: "The term λf. λx. f x has type (P → Q) → (P → Q). Applying it to a and then to c uses up both outer arrows and leaves Q.",
      conceptsExplored: ["logic-justification-logic","log-formal-proof-systems"],
    },
    {
      instruction:
        "Connect the session to the cited paper. Look back at the two proof terms for A → A from step 4. Say which kind standard justification logics place in front of the colon, which kind the paper places there, and list what the paper establishes for its logic.",
      expectedOutcome:
        "You answer that, as the paper describes them, standard justification logics embed Hilbert-style axiomatic proofs of intuitionistic propositional logic as proof terms, the (S·K)·K kind, while the paper introduces a justification logic of the lambda-calculus whose proof terms are exactly the typed lambda-terms, the λx. x kind, so one modal logic reasons about computation and proof simultaneously. For this logic the paper gives an axiomatisation, a natural deduction system with a Curry-Howard interpretation, and a Gentzen-style sequent calculus with cut-elimination, from which a normalisation result follows by working in the negative fragment.",
      hint: "Steps 1 and 2 built proof terms by application from named proofs, the Hilbert-style reading; steps 3 and 5 used lambda-terms. The paper makes the second kind the proof terms of the modality.",
      conceptsExplored: ["logic-justification-logic","log-formal-proof-systems"],
    },
  ],
};
