import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const truthTables: RosettaConcept = {
  id: 'log-truth-tables',
  name: 'Truth Tables',
  domain: 'logic',
  description: 'Propositions and Truth Values introduces the truth table as a list of every truth-value combination; this concept is the procedure for building and reading one. ' +
    'Each connective is defined by a small table, and a formula with n distinct atoms needs 2^n rows: 4 for two atoms, 8 for three. ' +
    'Rows follow a fixed order so none is missed or repeated: the first column is half T then half F, the next alternates in quarters, the last every row. ' +
    'Columns are built from the inside out, one per subformula, each applying a connective\'s rule to columns already complete; the main connective\'s column comes last. ' +
    'For (p → q) ∧ ¬q, the final column is true only where p and q are both false. ' +
    'The final column classifies the formula: all T, a tautology; all F, a contradiction; otherwise contingent. ' +
    'Two formulas are equivalent when their final columns match, as the two sides of each De Morgan law do. ' +
    'An argument form is valid when no row makes every premise true and the conclusion false; the indirect method assumes such a row and seeks a contradiction. ' +
    'Ludwig Wittgenstein and Emil Post introduced the modern form independently in 1921. ' +
    'The method always terminates, but the table doubles with each new atom; with k truth values it needs k^n rows.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'log-propositions-truth-values',
      description: 'A truth table assigns T or F to each atomic proposition, so it presupposes bivalent propositions and the split between atomic and compound ones.',
    },
    {
      type: 'dependency',
      targetId: 'log-logical-connectives',
      description: 'Every column after the atoms is filled by applying a connective\'s rule, so the AND, OR, NOT and conditional tables must be known first.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-propositional-logic',
      description: 'Propositional logic defines tautology and equivalence over all truth assignments; the truth table is the finite check that decides them, at the cost of 2^n rows.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-validity-soundness',
      description: 'A truth table decides validity for propositional argument forms: a form is valid exactly when no row has all premises true and the conclusion false.',
    },
  ],
  // Position: a mechanical procedure on familiar connectives; foundations level
  complexPlanePosition: {
    real: 0.8,
    imaginary: 0.3,
    magnitude: Math.sqrt(0.8 ** 2 + 0.3 ** 2),
    angle: Math.atan2(0.3, 0.8),
  },
};
