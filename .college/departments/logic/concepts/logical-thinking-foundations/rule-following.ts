import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const ruleFollowing: RosettaConcept = {
  id: 'log-rule-following',
  name: 'Rules and Rule Following',
  domain: 'logic',
  description: 'A rule links a condition to a required, permitted or forbidden response: "if a library book is returned late, a fine is charged". ' +
    'Logically, most rules are conditionals, and the condition may combine several requirements with AND, OR and NOT, as in "visitors over 16, or with an adult, may enter". ' +
    'Applying a rule is a short deduction: state the rule, check whether the case meets every part of the condition, and if it does, draw the consequence. ' +
    'If the case does not meet the condition, the rule is silent: failing a sufficient condition does not prove the opposite outcome. ' +
    'Rules work as constraints: a set of rules marks some actions or arrangements as allowed and the rest as excluded, which is how games, puzzles and timetables are solved. ' +
    'John Searle distinguished regulative rules, which govern behaviour that exists without them (drive on the right), from constitutive rules, which create the activity itself (the rules that make a position checkmate). ' +
    'Real rule systems also need exceptions ("except on public holidays"), priorities for rules that conflict, and clear definitions, because a vague term leaves some cases undecided. ' +
    'Wittgenstein asked what makes an application correct at all, since any finite set of examples fits more than one rule; in practice shared ways of applying a rule fix the intended reading, since an explicit definition can itself be read in more than one way.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'log-propositions-truth-values',
      description: 'Checking a rule\'s condition means deciding whether a proposition about the case is true or false before any consequence can follow.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-if-then-relationships',
      description: 'Most rules are conditionals, so applying them correctly depends on not confusing a rule with its converse or its inverse.',
    },
    {
      type: 'cross-reference',
      targetId: 'logic-deontic-logic',
      description: 'The required, permitted and forbidden responses that rules prescribe are the obligation, permission and prohibition operators deontic logic formalizes.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-logic-puzzles',
      description: 'Logic puzzles are rule-following practice: each clue is a constraint, and solving means finding the arrangement every rule allows.',
    },
  ],
  // Position: everyday rules as conditionals; foundations-level application
  complexPlanePosition: {
    real: 0.75,
    imaginary: 0.2,
    magnitude: Math.sqrt(0.75 ** 2 + 0.2 ** 2),
    angle: Math.atan2(0.2, 0.75),
  },
};
