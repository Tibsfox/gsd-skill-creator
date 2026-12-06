/**
 * Provability Logic Arithmetical Completeness try-session (November-2026 arXiv).
 *
 * @module departments/logic/try-sessions/provability-logic-arithmetical-completeness
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const provabilityLogicArithmeticalCompletenessSession: TrySessionDefinition = {
  id: "logic-provability-logic-arithmetical-completeness-first-steps",
  title: "Provability Logic: What Arithmetic Proves About Proving",
  description:
    "Evaluate box formulas on tiny finite frames to see why Löb's axiom holds and reflection fails, read the results as statements about formal provability, then run a short proof search to meet the object that the cited paper embeds into arithmetic.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the smallest frame: one world w that sees no world at all (not even itself). Box A is true at a world when A is true at every world it sees. Let p be false at w. Evaluate box p, then box p implies p, then box of falsity, all at w.",
      expectedOutcome:
        "Box p is true at w because there is no successor to check, p is false, so box p implies p is false at w. Box of falsity is true at w for the same vacuous reason. Reflection, box p implies p, therefore has a countermodel with 1 world.",
      hint: "A universal claim over an empty set of successors is true. A world with no successors is called a dead end.",
      conceptsExplored: ["logic-provability-logic-arithmetical-completeness","log-propositional-logic"],
    },
    {
      instruction:
        "Use two worlds, u sees v and v sees nothing. Write Con for 'not box of falsity'. Evaluate box of falsity at v and at u, then Con at u, then box Con at u. Finally evaluate the formula Con implies not box Con at both worlds.",
      expectedOutcome:
        "Box of falsity is true at v and false at u, so Con is true at u and false at v. Box Con is false at u because Con fails at the one successor v. Con implies not box Con is true at u (true implies true) and true at v (its antecedent is false), so it holds at both of the 2 worlds.",
      hint: "Read u as a consistent theory: it is consistent (Con holds) yet does not prove its consistency (box Con fails).",
      conceptsExplored: ["logic-provability-logic-arithmetical-completeness","log-propositional-logic"],
    },
    {
      instruction:
        "Take a three-world chain: x sees y and z, y sees z, z sees nothing. Let p be true at z only. Evaluate box p implies p at z, y and x, then Löb's axiom, box(box p implies p) implies box p, at x. If you can, write a few lines of code that check the axiom at every world under every valuation of p.",
      expectedOutcome:
        "At z, box p and p are true, so box p implies p is true. At y, box p is true and p is false, so box p implies p is false. At x, box p is false (p fails at y), so box p implies p is true. At x, box(box p implies p) is false because the inner formula fails at y, and box p is false, so Löb's axiom is true at x. The sweep covers 8 valuations times 3 worlds, 24 checks, and all 24 succeed.",
      hint: "Whenever box p fails at a world, go to the last world above it where p fails. There box p is true and p is false, so box p implies p fails, which makes the antecedent of Löb's axiom false.",
      conceptsExplored: ["logic-provability-logic-arithmetical-completeness","log-propositional-logic"],
    },
    {
      instruction:
        "Now break the frame condition: one world r that sees itself, with p false at r. Evaluate box p, box p implies p, box(box p implies p) and Löb's axiom at r.",
      expectedOutcome:
        "Box p is false at r, so box p implies p is true at r, so box(box p implies p) is true at r. Löb's axiom then reads true implies false and is false at r. A reflexive world refutes Löb's axiom, which is why GL frames have no world that sees itself, while the S4 frames of the Gödel embedding are reflexive.",
      hint: "Compare with step 1: the dead-end world refuted reflection, the reflexive world refutes Löb. The two principles pull in opposite directions.",
      conceptsExplored: ["logic-provability-logic-arithmetical-completeness","logic-godel-modal-embedding-intuitionistic-logic"],
    },
    {
      instruction:
        "Substitute falsity for p in Löb's axiom and simplify, using that 'box of falsity implies falsity' is the same as Con from step 2. Then read the box as 'provable in Peano arithmetic' and say in words what the formula states.",
      expectedOutcome:
        "You get box Con implies box of falsity: if arithmetic proves its own consistency then it proves a contradiction. Read contrapositively, a consistent arithmetic does not prove its own consistency, which is the second incompleteness theorem obtained as 1 instance of Löb's axiom.",
      hint: "A implies falsity is the negation of A, so box of falsity implies falsity is 'not box of falsity'.",
      conceptsExplored: ["logic-provability-logic-arithmetical-completeness","log-predicate-logic"],
    },
    {
      instruction:
        "A realization replaces each variable by an arithmetic sentence and the box by the provability predicate. Realize box p implies p twice: once with p as the sentence 0=0 and once with p as 0=1. For each, decide whether Peano arithmetic, assumed consistent, proves the result. Then state Solovay's theorem and say on which side of it box p implies p falls.",
      expectedOutcome:
        "With 0=0 the result is provable, since its consequent 0=0 is provable. With 0=1 the result says 'if 0=1 is provable then 0=1', which is equivalent to the consistency statement, and by step 5 it is not provable. So 1 of the 2 realizations is unprovable. Solovay's theorem says GL derives a formula exactly when all its realizations are provable, so box p implies p is not a GL theorem, in agreement with the countermodel of step 1.",
      hint: "The test is provability of every realization, not truth: each instance of reflection is true of a sound theory, yet some are unprovable in it.",
      conceptsExplored: ["logic-provability-logic-arithmetical-completeness","log-formal-proof-systems"],
    },
    {
      instruction:
        "Search backwards for proofs in a standard sequent calculus for GL. Its modal rule derives 'box G yields box A' from the premise 'box G, G, box A yields A'. First search for Löb's axiom starting from 'box(box p implies p) yields box p'. Then search for 'box p yields p'. Compare what you find with the abstract of arXiv 2611.17165.",
      expectedOutcome:
        "For Löb's axiom the modal rule gives the premise 'box(box p implies p), box p implies p, box p yields p'. Splitting the implication on the left leaves 2 sequents, one with box p on both sides and one with p on both sides, so both close at once and the search succeeds. For 'box p yields p' no rule applies: p is an atom that is absent on the left and the modal rule needs a boxed formula on the right, so the search fails at once. That stuck sequent describes the dead-end world of step 1. The paper proves arithmetical completeness by embedding failed proof searches into arithmetic instead of Kripke models; its methodology requires only a well-behaved sequent calculus, and the abstract calls the approach particularly interesting for logics that do not behave well semantically, such as ER.",
      hint: "A failed search and a countermodel carry the same information here, but the search exists whenever the calculus is well-behaved, with no appeal to a completeness theorem for frames.",
      conceptsExplored: ["logic-provability-logic-arithmetical-completeness","log-formal-proof-systems"],
    },
  ],
};
