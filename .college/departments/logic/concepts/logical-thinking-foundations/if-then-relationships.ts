import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const ifThenRelationships: RosettaConcept = {
  id: 'log-if-then-relationships',
  name: 'If-Then Relationships',
  domain: 'logic',
  description: 'A conditional statement "if P then Q" (P → Q) links an antecedent P, the condition, to a consequent Q, what is claimed to follow. ' +
    'It is false only when P is true and Q is false; when P is false the conditional counts as true (vacuously true). ' +
    'Three related forms: the converse "if Q then P", the inverse "if not P then not Q" and the contrapositive "if not Q then not P". ' +
    'Only the contrapositive is logically equivalent to the original; the converse and the inverse are equivalent only to each other. "If it is a square, it is a rectangle" is true, but its converse is false. ' +
    'Confusing them produces two formal fallacies: affirming the consequent (P → Q, Q, therefore P) and denying the antecedent (P → Q, not P, therefore not Q). The valid forms are modus ponens and modus tollens. ' +
    'In P → Q, P is a sufficient condition for Q and Q is a necessary condition for P. ' +
    'Everyday wordings rewrite as conditionals: "P only if Q" means P → Q; "P if Q" means Q → P; "P unless Q" means not Q → P; "P if and only if Q" is the biconditional. ' +
    'The same structure drives programs: an if-statement runs its branch exactly when its condition is true.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'log-logical-connectives',
      description: 'The conditional is one of the logical connectives, and its truth table -- false only for a true antecedent with a false consequent -- is the starting point here.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-validity-soundness',
      description: 'Modus ponens and modus tollens are the valid argument forms built on a conditional; affirming the consequent and denying the antecedent are their invalid look-alikes.',
    },
    {
      type: 'cross-reference',
      targetId: 'code-control-flow',
      description: 'An if-statement has the same antecedent-consequent structure as a logical conditional: the branch runs when the condition evaluates to true.',
    },
    {
      type: 'cross-reference',
      targetId: 'logic-selection-function-conditionals',
      description: 'The material conditional taught here is truth-functional; selection-function semantics gives a conditional that is not, so a false antecedent no longer makes it true.',
    },
  ],
  // Position: concrete everyday conditionals, one step beyond the basic connectives
  complexPlanePosition: {
    real: 0.7,
    imaginary: 0.35,
    magnitude: Math.sqrt(0.7 ** 2 + 0.35 ** 2),
    angle: Math.atan2(0.35, 0.7),
  },
};
