import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const paradoxes: RosettaConcept = {
  id: 'log-paradoxes',
  name: 'Paradoxes and the Limits of Formal Systems',
  domain: 'logic',
  description: 'A paradox is an argument that moves by apparently valid steps from apparently true premises to a contradiction; resolving it means finding which premise or rule must go. ' +
    'The liar paradox: "This sentence is false." If it is true, it is false; if it is false, it is true. Self-reference combined with an unrestricted truth predicate yields a contradiction. ' +
    'Russell\'s paradox (1901): naive set theory allows a set for every property, so take R, the set of all sets that are not members of themselves; then R ∈ R exactly when R ∉ R. Russell\'s 1902 letter to Frege showed that Frege\'s foundation for arithmetic was inconsistent. ' +
    'The responses mark the boundaries of formal systems. Zermelo\'s axioms (1908) replace unrestricted comprehension with separation, which only carves subsets out of sets already given, and Russell\'s theory of types stratifies sets so that none can contain itself. ' +
    'Tarski showed that arithmetic cannot define its own truth predicate, so truth for a language is defined in a richer metalanguage. ' +
    'Gödel turned the liar into a theorem: a consistent, effectively axiomatized theory strong enough for arithmetic has a true sentence saying, in effect, "I am not provable", which the theory cannot prove. ' +
    'The sorites paradox of vague predicates and Zeno\'s paradoxes of motion show that paradoxes also arise without self-reference.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'log-propositions-truth-values',
      description: 'The liar attacks the assumption that every statement is either true or false and never both, so bivalence must be understood first.',
    },
    {
      type: 'cross-reference',
      targetId: 'logic-positive-disquotational-truth-theory',
      description: 'Restricting the T-schema to sentences where truth occurs positively is one formal way to keep a truth predicate while blocking the liar.',
    },
    {
      type: 'cross-reference',
      targetId: 'logic-provability-logic-arithmetical-completeness',
      description: 'Gödel\'s sentence replaces "false" with "unprovable"; provability logic GL captures the general laws of such self-referential provability statements.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-logic-in-mathematics',
      description: 'Russell\'s paradox is why set theory, the usual foundation of mathematics, uses restricted axioms such as separation instead of a set for every property.',
    },
  ],
  // Position: abstract self-reference and foundations; the most advanced entry in the wing
  complexPlanePosition: {
    real: 0.45,
    imaginary: 0.7,
    magnitude: Math.sqrt(0.45 ** 2 + 0.7 ** 2),
    angle: Math.atan2(0.7, 0.45),
  },
};
