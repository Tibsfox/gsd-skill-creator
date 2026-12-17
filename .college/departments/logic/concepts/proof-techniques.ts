import type { RosettaConcept } from '../../../rosetta-core/types.js';

export const proofTechniques: RosettaConcept = {
  id: 'log-proof-techniques',
  name: 'Proof Techniques',
  domain: 'logic',
  description: 'A mathematical proof is a chain of valid steps from definitions, axioms and proven results to the statement claimed; much of the work is choosing a technique that fits the statement\'s form. ' +
    'Direct proof: to show "if P then Q", assume P and derive Q. If n is odd, n = 2k + 1, so n² = 4k² + 4k + 1 = 2(2k² + 2k) + 1 is odd. ' +
    'Proof by contrapositive: prove "if not Q then not P" instead, which is logically equivalent. ' +
    'Proof by contradiction: assume the statement is false and derive a contradiction, so the assumption must be rejected; the irrationality of √2 and the infinitude of the primes are classic examples. ' +
    'Proof by mathematical induction proves P(n) for every natural number: the base case establishes P(0) or P(1), and the inductive step shows that P(k) implies P(k + 1), so truth passes along the whole chain like falling dominoes. Strong induction assumes P for all smaller values. ' +
    'Proof by cases splits a claim into cases that together cover every possibility. ' +
    'A single counterexample disproves a universal claim, and an existence proof exhibits a witness. ' +
    'A well-written proof states what is assumed, what is to be shown and which technique is in use.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'log-predicate-logic',
      description: 'Choosing a technique means reading the statement\'s logical form -- its quantifiers and conditionals -- which predicate logic makes explicit.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-formal-proof-systems',
      description: 'Formal proof systems turn these informal techniques into explicit rules: conditional proof, reductio and induction each become a licensed step.',
    },
    {
      type: 'cross-reference',
      targetId: 'logic-cyclic-proofs-infinite-descent',
      description: 'Infinite descent proves what induction proves by contradiction: a failing case would yield a smaller failing case, and that cannot go on for ever.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-logic-in-mathematics',
      description: 'Logic in mathematics explains why each technique is valid from a theorem\'s logical form; this concept practises the techniques on concrete statements.',
    },
  ],
  // Position: core proof methods, at the level of the formal-logic wing
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.55,
    magnitude: Math.sqrt(0.55 ** 2 + 0.55 ** 2),
    angle: Math.atan2(0.55, 0.55),
  },
};
