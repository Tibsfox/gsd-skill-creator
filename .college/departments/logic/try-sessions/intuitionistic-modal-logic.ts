/**
 * Intuitionistic Modal Logic try-session (August-2026 arXiv scan).
 *
 * @module departments/logic/try-sessions/intuitionistic-modal-logic
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const intuitionisticModalLogicSession: TrySessionDefinition = {
  id: "logic-intuitionistic-modal-logic-first-steps",
  title: "Intuitionistic Modal Logic: When Box and Diamond Part Ways",
  description:
    "Work small Kripke models by hand to watch excluded middle fail, the box-diamond duality break and the intuitionistic and constructive families separate, ending with the interpolation results of the cited survey.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start without modalities. An intuitionistic Kripke model has information states ordered by <=, and an atom once true stays true at later states. A state forces ~A when no state at or above it forces A, forces A | B when it forces A or forces B, and forces A -> B when every state at or above it that forces A also forces B. Take two states a <= b with p true only at b. Evaluate p | ~p, ~~p and ~~p -> p at a.",
      expectedOutcome:
        "At a, p is not forced. ~p is not forced either, because b lies above a and forces p. So p | ~p fails at a. ~p is forced at neither a nor b, so ~~p is forced at a. Hence ~~p -> p also fails at a: excluded middle and double-negation elimination are both invalid, although both hold at b.",
      hint: "Negation looks ahead: ~A at a state is a promise that A will never become true at any later state. At a that promise cannot be made for p, and it cannot be made for ~p either.",
      conceptsExplored: ["logic-intuitionistic-modal-logic","log-propositional-logic","log-logical-connectives"],
    },
    {
      instruction:
        "Add a modal relation R beside the order <=. Use the clauses of the intuitionistic family: w forces []A when every R-successor of every state at or above w forces A; w forces <>A when some R-successor of w forces A. Keep a <= b with p true only at b, and let R hold only from b to b. Evaluate <>p, []~p and ~[]~p at a. For contrast, first do the classical case of a single world with no R-successor.",
      expectedOutcome:
        "Classical single world: <>p is false and []~p is vacuously true, so ~[]~p is false; the two sides agree, as the classical definition of <>A as ~[]~A requires. In the two-state model a has no R-successor, so <>p fails at a. []~p fails at a because b lies above a, b R b holds and b does not force ~p; it fails at b for the same reason. So ~[]~p is forced at a. The implication ~[]~p -> <>p therefore fails at a: the classical definition of diamond from box is no longer valid, which is why diamond is given axioms of its own.",
      hint: "State a has no successor yet but may acquire one as information grows to b. That is enough to rule out 'necessarily not p' without yet providing a witness for 'possibly p'.",
      conceptsExplored: ["logic-intuitionistic-modal-logic","log-propositional-logic"],
    },
    {
      instruction:
        "Two diamond principles are provable in classical K: N, which is ~<>false (falsity is never possible), and Dist, which is <>(A | B) -> (<>A | <>B). Over an intuitionistic base they become optional. Tabulate three named systems: CK, the base constructive modal logic, accepts neither; WK adds N to CK; IK, the base intuitionistic modal logic, accepts both. Count how many of N and Dist each system proves and order the systems by strength.",
      expectedOutcome:
        "CK proves 0 of the two, WK proves 1 (N only) and IK proves 2. Every theorem of CK is a theorem of WK and every theorem of WK is a theorem of IK, so the order from weakest to strongest is CK, WK, IK. The constructive family (CML) grows from CK and the intuitionistic family (IML) from IK, with WK lying between the two base systems.",
      hint: "Classically both principles come for free once <> is defined as ~[]~. Without that definition each one is a separate decision about what a proof of 'possibly A' must provide.",
      conceptsExplored: ["logic-intuitionistic-modal-logic","log-formal-proof-systems"],
    },
    {
      instruction:
        "See why the constructive family rejects Dist. Use the constructive diamond clause: w forces <>A when every state at or above w has some R-successor forcing A. Build states a <= b and a <= c plus two further states y and z; let R hold from a to y, from b to y and from c to z; make p true only at y and q true only at z. Evaluate <>(p | q), <>p and <>q at a.",
      expectedOutcome:
        "<>(p | q) is forced at a: the states at or above a are a, b and c, and their successors y, y and z each force p | q. <>p fails at a because c's only successor z does not force p. <>q fails at a because a's only successor y does not force q. An intuitionistic disjunction needs one disjunct forced, so <>p | <>q fails at a and Dist is refuted in this 5-state model: every future offers p or q, but there is not yet a fact about which.",
      hint: "List the states at or above a first (there are 3), then for each one list its R-successors and what they force. The constructive diamond asks for a witness at every one of those states.",
      conceptsExplored: ["logic-intuitionistic-modal-logic","log-logical-connectives"],
    },
    {
      instruction:
        "Re-read the 5-state model with the earlier diamond clause (some R-successor of w itself forces A). Evaluate <>p at a and at c. Then test a frame condition that the intuitionistic family imposes: if w <= w' and w R v, then w' has an R-successor at or above v. Does it hold for a <= c and a R y?",
      expectedOutcome:
        "Under the earlier clause <>p is forced at a (a R y and y forces p) but not at c (c's only successor z does not force p). Since a <= c, a forced formula would stop being forced at a later state, which intuitionistic semantics never allows. The frame condition fails: c's only R-successor is z, and z is not at or above y. So the intuitionistic family excludes this frame, while the constructive clause needs no such condition because its quantifier over later states is built into the diamond. The same picture refutes Dist on one reading and is not a model at all on the other.",
      hint: "Truth must persist along <=. Either the frames are restricted so that the simple diamond clause persists, or the diamond clause is changed so that it persists on every frame.",
      conceptsExplored: ["logic-intuitionistic-modal-logic","log-propositional-logic"],
    },
    {
      instruction:
        "Finish with interpolation. Craig interpolation: whenever A -> B is provable there is a formula I, built only from atoms common to A and B, with A -> I and I -> B provable. Lyndon's stronger form also matches polarity: an atom occurring positively (negatively) in I occurs positively (negatively) in both A and B. Find a Lyndon interpolant for [](p & q) -> [](p | r), then state what the cited survey (arXiv 2608.29708) adds.",
      expectedOutcome:
        "The only shared atom is p, and I = []p works: [](p & q) -> []p and []p -> [](p | r) follow by necessitation and the box axiom K from the intuitionistic theorems (p & q) -> p and p -> (p | r), so both are provable already in CK. The atom p occurs only positively in A, B and I, so the polarity condition holds. The survey by Yuta Sato proves Lyndon interpolation theorems for CK and WK, points out a small defect in the original semantics for CK, and discusses why intuitionistic modal logics (IMLs) and constructive modal logics (CMLs) form two prominent families, with further logics lying between the two traditions.",
      hint: "An occurrence is positive when it sits inside an even number of negations and implication antecedents, counting zero as even. Here no atom sits inside any, so every occurrence is positive.",
      conceptsExplored: ["logic-intuitionistic-modal-logic","log-formal-proof-systems"],
    },
  ],
};
