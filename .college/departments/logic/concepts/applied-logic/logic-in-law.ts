import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const logicInLaw: RosettaConcept = {
  id: 'log-logic-in-law',
  name: 'Logic in Law',
  domain: 'logic',
  description: 'Legal reasoning applies general rules to particular facts, and its basic shape is the legal syllogism: the rule is the major premise, the facts found by the court are the minor premise, and the judgment is the conclusion. ' +
    'Legal rules are norms: obligations (must), permissions (may) and prohibitions (must not), usually with exceptions and defences that defeat the rule in particular cases. ' +
    'Burdens of proof say which party must establish a claim and to what standard: beyond reasonable doubt in criminal cases, the preponderance of the evidence (more likely than not) in most civil cases, and, in US law, clear and convincing evidence, an intermediate standard, for some civil matters. ' +
    'The presumption of innocence is a default: the accused is treated as innocent until the prosecution rebuts the presumption, so the defendant does not have to prove innocence. ' +
    'In common-law systems precedent (stare decisis) makes reasoning analogical: a court follows an earlier decision whose material facts are relevantly similar and distinguishes one whose facts differ. ' +
    'Interpreting statutes means handling ambiguous words, implied exceptions and rules that conflict; standard maxims prefer the higher rule (lex superior), the later rule (lex posterior) and the more specific rule (lex specialis). ' +
    'Law students learn the pattern as IRAC: issue, rule, application, conclusion.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'log-argument-structure',
      description: 'A legal judgment is an argument in standard form: the rule and the facts are its premises and the verdict is the conclusion they are offered to support.',
    },
    {
      type: 'cross-reference',
      targetId: 'crit-burden-of-proof',
      description: 'The everyday rule that whoever makes a claim bears the burden becomes, in law, an allocation between parties with graded standards of proof.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-analogical-reasoning',
      description: 'Following or distinguishing a precedent is argument by analogy: its strength depends on how many relevant facts the two cases share.',
    },
    {
      type: 'cross-reference',
      targetId: 'logic-deontic-logic',
      description: 'The obligations, permissions and prohibitions handled informally here are the operators deontic logic formalizes, with permission defined as not obligatory-not.',
    },
  ],
  // Position: concrete institutional setting for argument, proof standards and analogy
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.6 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.6),
  },
};
