/**
 * Weak Normalization of Proofs try-session (September-2026 arXiv).
 *
 * @module departments/logic/try-sessions/weak-normalization-of-proofs
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const weakNormalizationOfProofsSession: TrySessionDefinition = {
  id: "logic-weak-normalization-of-proofs-first-steps",
  title: "Weak Normalization: Choosing Which Cut to Contract",
  description:
    "Contract cuts in small proofs written as terms, watch a contraction create or copy cuts, and find the measure and the choice of cut that make the textbook weak normalization argument work. The last two steps meet the disjunction rule and the claims of the cited paper.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Write proofs as terms: λx. t is implication introduction discharging the assumption x, t s is implication elimination (modus ponens), pair(t, s) is conjunction introduction, and fst(t), snd(t) are the conjunction eliminations. Let a be an assumption of A and b an assumption of B. Find the cut in (λx. x) a and in fst(pair(a, b)), name each cut formula, and contract.",
      expectedOutcome:
        "(λx. x) a has 1 cut with cut formula A → A: the implication is introduced and at once eliminated. Contracting substitutes a for x and leaves the proof a. fst(pair(a, b)) has 1 cut with cut formula A ∧ B; contracting leaves a and discards b. In both cases 2 rule applications (one introduction, one elimination) become 0 and the result is normal.",
      hint: "A cut is an introduction whose conclusion is immediately the major premise of the elimination for the same connective. Contraction for → is substitution; for ∧ it keeps one component.",
      conceptsExplored: ["logic-weak-normalization-of-proofs","log-formal-proof-systems"],
    },
    {
      instruction:
        "Contraction can create a cut that was not there. Take f to be an assumption of A → A discharged in (λf. f a), and apply that proof to (λy. y). Give the cut formula and its degree, where the degree of a cut is the number of connectives in its cut formula and A is an atom. Contract until normal, recording the degree each time.",
      expectedOutcome:
        "(λf. f a)(λy. y) has 1 cut with cut formula (A → A) → A, degree 2. Contracting gives (λy. y) a, which has a new cut with cut formula A → A, degree 1. Contracting again gives a, which is normal. The number of cuts went 1, 1, 0, but the degree went 2, 1: the cut that was created has a strictly smaller formula than the cut that was removed.",
      hint: "The new cut formula A → A is the left-hand part of the old cut formula (A → A) → A. A cut created by a contraction has a proper subformula of the contracted cut formula.",
      conceptsExplored: ["logic-weak-normalization-of-proofs","log-propositional-logic"],
    },
    {
      instruction:
        "Contraction can also copy cuts. Count the cuts in (λx. pair(x, x)) ((λy. y) a). Normalize it twice: once contracting the outer cut first, once contracting the inner cut first, counting cuts after every step. Then replace pair(x, x) by pair(x, pair(x, x)) and contract the outer cut once.",
      expectedOutcome:
        "The proof has 2 cuts. Outer first: pair((λy. y) a, (λy. y) a) still has 2 cuts, because the argument was copied; two more contractions reach pair(a, a), 3 steps in all. Inner first: (λx. pair(x, x)) a has 1 cut, and one more contraction reaches pair(a, a), 2 steps in all. Both orders end in the same normal proof. With three uses of x the outer contraction turns 2 cuts into 3, so the number of cuts can rise and cannot by itself show that normalization ends.",
      hint: "Substitution puts one copy of the argument proof at every use of the discharged assumption, cuts included.",
      conceptsExplored: ["logic-weak-normalization-of-proofs","log-formal-proof-systems"],
    },
    {
      instruction:
        "Use a better measure: the pair (d, n), where d is the largest degree of any cut in the proof and n is the number of cuts of degree d, compared first by d and then by n. Compute (d, n) along the outer-first normalization of (λx. pair(x, x)) ((λy. y) a) from step 3, with A an atom.",
      expectedOutcome:
        "The outer cut formula A → (A ∧ A) has degree 2 and the inner cut formula A → A has degree 1, so the proof starts at (2, 1). After the outer contraction there are two cuts of degree 1, giving (1, 2); the next contraction gives (1, 1); the last leaves no cuts at all. The sequence (2, 1), (1, 2), (1, 1) falls at every step in the lexicographic order, even though the plain count of cuts stayed at 2 after the first step.",
      hint: "Lexicographic order: (1, 2) is below (2, 1) because the first components already decide it.",
      conceptsExplored: ["logic-weak-normalization-of-proofs","log-propositional-logic"],
    },
    {
      instruction:
        "Now the choice matters. Let c be an assumption of B ∧ B and consider (λx. pair(x, x)) ((λz. a) c), where z is an unused assumption of B ∧ B. Compute (d, n), then contract the outer cut first and recompute; start again and contract the inner cut first. State a rule for choosing a cut that makes (d, n) fall, and check it against step 4.",
      expectedOutcome:
        "The outer cut formula A → (A ∧ A) and the inner cut formula (B ∧ B) → A both have degree 2, so the proof starts at (2, 2). Outer first gives pair((λz. a) c, (λz. a) c), still (2, 2): the measure does not fall. Inner first gives (λx. pair(x, x)) a at (2, 1), and one more contraction gives the normal proof pair(a, a). The rule: contract a cut of the largest degree that has no cut of the largest degree inside its own subproofs. In step 4 that rule picks the outer cut, here the inner one, so the choice follows degree and not position.",
      hint: "Copying is harmless when everything copied has smaller degree than the cut being contracted. Note that in step 4 the rule's choice took 3 steps where another order took 2: it guarantees an end, not the shortest route.",
      conceptsExplored: ["logic-weak-normalization-of-proofs","logic-cyclic-proofs-infinite-descent"],
    },
    {
      instruction:
        "Add disjunction. From assumptions A ∨ B, u of C and v of D, build this proof: in the case A derive C ∧ D by conjunction introduction from u and v, in the case B do the same, conclude C ∧ D by disjunction elimination, then apply fst to get C. Count rule applications and look for a cut as defined in step 1. Then move the fst step up into both cases and contract.",
      expectedOutcome:
        "The proof has 4 rule applications: two conjunction introductions, one disjunction elimination, one conjunction elimination. No formula is both the conclusion of an introduction and the major premise of an elimination, because the disjunction elimination sits between them, so there are 0 cuts, yet the detour is plainly there. Such a chain is called a cut segment, and with disjunction present the textbook normal form excludes cut segments as well as cuts. Moving fst into both cases gives 5 rule applications and 2 cuts; contracting both leaves 1 rule application, the disjunction elimination with u in each case, and 0 cuts.",
      hint: "Disjunction elimination repeats its minor premises' formula as its conclusion, so an introduction above it and an elimination below it are separated by one step.",
      conceptsExplored: ["logic-weak-normalization-of-proofs","log-formal-proof-systems","log-logical-connectives"],
    },
    {
      instruction:
        "Turn the rule of step 5 into a procedure that, given a proof, decides whether to contract the cut at its root or to reduce a subproof, and which subproof. Run it on the proofs of steps 3 and 5. Then read the abstract of arXiv 2609.14314 and list what it claims beyond the implication and conjunction cases you have worked.",
      expectedOutcome:
        "On the step 3 proof the procedure contracts the root cut first and reaches pair(a, a) after 3 contractions; on the step 5 proof it reduces the argument subproof and then contracts the root, 2 contractions. Each run repeats exactly, so it is a deterministic algorithm for these cases. The abstract claims new proofs of weak normalization for intuitionistic and classical propositional logics with the full set of operators (falsum, implication, conjunction and disjunction), working with cuts rather than cut segments, with explicit local rules for determining whether to contract a whole proof or reduce one of its subproofs, and in the latter case which subproof to reduce. It says that much of the complication in the intuitionistic case is due to the disjunction elimination rule, that all the complication in the classical case shifts to cuts involving the reductio ad absurdum rule, and that the paper discusses a formalization of the entire proof in Lean and presents a deterministic algorithm for weak normalization.",
      hint: "Your degree-based rule is the textbook one for implication and conjunction. The abstract does not spell out the paper's own rules, so compare only the kind of decision being made: contract here, or go into a named subproof.",
      conceptsExplored: ["logic-weak-normalization-of-proofs","log-formal-proof-systems","logic-ai-verified-proof"],
    },
  ],
};
