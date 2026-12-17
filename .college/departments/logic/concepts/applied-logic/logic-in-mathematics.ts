import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const logicInMathematics: RosettaConcept = {
  id: 'log-logic-in-mathematics',
  name: 'Logic in Mathematics',
  domain: 'logic',
  description: 'Mathematical theorems are statements, most often universally quantified conditionals: "for every integer n, if n is even then n² is even" has the form ∀n (Even(n) → Even(n²)). ' +
    'A theorem is accepted only when it has been derived from axioms, definitions and earlier theorems by valid inference, so its truth rests on proof, not on checked examples. ' +
    'Proof methods follow logical forms: a direct proof assumes P and derives Q; proof by contrapositive derives not P from not Q; proof by contradiction assumes the negation and reaches a contradiction; proof by cases splits a disjunction; induction covers all natural numbers. ' +
    'Quantifier rules govern the rest: to prove "for all x", reason about an arbitrary x; to prove "there exists", exhibit a witness; one counterexample refutes a universal claim. ' +
    'Set theory is the standard foundation. Its only primitive relation is membership (∈), and the axiom of extensionality says that two sets with the same members are equal. ' +
    'Inside it the natural numbers are built as sets (0 = ∅, n + 1 = n ∪ {n}), ordered pairs as Kuratowski\'s {{a},{a,b}}, relations as sets of pairs and functions as single-valued relations. ' +
    'The usual axiom system is ZFC, Zermelo-Fraenkel set theory with the axiom of choice, stated in first-order logic.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'log-predicate-logic',
      description: 'Theorems are quantified formulas and set theory is a first-order theory, so the quantifiers, predicates and variable binding of predicate logic come first.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-proof-techniques',
      description: 'Logic in mathematics explains why each proof method is valid from a theorem\'s logical form; proof techniques practises the methods on worked examples.',
    },
    {
      type: 'cross-reference',
      targetId: 'logic-kuratowski-ordered-pair',
      description: 'The Kuratowski pair is the worked example of building mathematics from membership alone: order is encoded as {{a},{a,b}} and justified by extensionality.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-formal-proof-systems',
      description: 'Formal proof systems spell out the informal proofs of mathematics as sequences of axioms and rule applications that a proof assistant can check.',
    },
  ],
  // Position: abstract foundations at an introductory level, just above the formal-logic core
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.5 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.5),
  },
};
