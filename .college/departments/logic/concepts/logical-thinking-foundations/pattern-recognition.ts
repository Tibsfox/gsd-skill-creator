import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const patternRecognition: RosettaConcept = {
  id: 'log-pattern-recognition',
  name: 'Logical Pattern Recognition',
  domain: 'logic',
  description: 'Pattern recognition in logic means finding the rule that produces what you see and stating it so it can be checked. ' +
    'In a sequence, the rule links each term to the ones before it: 2, 4, 8, 16 doubles each time, and A, C, E, G skips one letter. ' +
    'In a grid or matrix puzzle, each row and column follows a rule, such as a shape that rotates a quarter turn or a count that rises by one, and the missing cell is the one that satisfies every rule at once. ' +
    'In arguments, the pattern is the form left when the content is replaced by letters: "If it rains, the street is wet; it rains; so the street is wet" and "If n is even, n + 1 is odd; n is even; so n + 1 is odd" share the valid form if P then Q, P, therefore Q. ' +
    'Spotting a shared form lets you judge many arguments at once, and spotting a different form (if P then Q, Q, therefore P) exposes an invalid one that sounds similar. ' +
    'A rule found from a few examples is a hypothesis, not a certainty: 1, 2, 4 could continue 8 (doubling) or 7 (adding 1, then 2, then 3). ' +
    'Good practice is to state the rule explicitly, test it against every given term, prefer the simplest rule that fits, and look for a counterexample before relying on it.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'log-classification-principles',
      description: 'Finding a pattern starts from sorting items by the properties they share, which classification teaches.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-inductive-reasoning',
      description: 'Inferring a rule from finitely many examples is inductive: the examples support the rule without guaranteeing it.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-argument-structure',
      description: 'Recognizing an argument form means seeing the premise-conclusion structure that argument structure names, apart from its content.',
    },
    {
      type: 'cross-reference',
      targetId: 'math-pattern-recognition',
      description: 'Mathematics treats the same skill for numerical and visual patterns, where describing the rule precisely leads into algebra.',
    },
    {
      type: 'cross-reference',
      targetId: 'prob-pattern-recognition',
      description: 'Problem solvers use pattern recognition to match a new problem to the form of one already solved.',
    },
  ],
  complexPlanePosition: {
    real: 0.8,
    imaginary: 0.25,
    magnitude: Math.sqrt(0.64 + 0.0625),
    angle: Math.atan2(0.25, 0.8),
  },
};
