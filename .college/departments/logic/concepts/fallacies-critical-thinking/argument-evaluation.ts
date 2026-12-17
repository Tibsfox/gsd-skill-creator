import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const argumentEvaluation: RosettaConcept = {
  id: 'log-argument-evaluation',
  name: 'Argument Evaluation',
  domain: 'logic',
  description: 'Evaluating an argument asks two separate questions: are the premises true, or at least acceptable, and do they give enough support to the conclusion? ' +
    'First reconstruct the argument in standard form, supply its hidden premises and read it charitably, so the version judged is the strongest one. ' +
    'Deductive arguments are judged by validity (if the premises are true the conclusion must be) and soundness (valid with true premises). ' +
    'Inductive arguments are judged by strength (the premises make the conclusion probable) and cogency (strong with true premises). ' +
    'Informal logic adds three criteria, the RSA triangle of Johnson and Blair: acceptability (would a reasonable audience grant each premise?), relevance (does each premise bear on the conclusion?) and sufficiency (do the premises together give enough evidence?). ' +
    'Further checks: hidden assumptions that carry the weight, fallacies, and the strongest counterarguments with how the argument answers them. ' +
    'Toulmin\'s model makes the same checks visible by separating claim, grounds, warrant, backing, qualifier and rebuttal. ' +
    'A good evaluation also says where an argument fails: a false premise and a weak inference call for different repairs. ' +
    'Because the criteria are explicit, two evaluators can apply them in the same order and compare verdicts, and the same discipline carries over to testing a debugging hypothesis or judging a source\'s credibility.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'log-argument-structure',
      description: 'Evaluation starts from a reconstructed argument: premises, conclusion, hidden premises and linked or convergent support must be identified before they can be judged.',
    },
    {
      type: 'dependency',
      targetId: 'log-validity-soundness',
      description: 'Validity and soundness are the criteria for deductive arguments; argument evaluation adds strength, cogency and the acceptability, relevance and sufficiency tests.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-informal-fallacies',
      description: 'Each named fallacy is a recurring failure of one criterion: an ad hominem fails relevance, a hasty generalization fails sufficiency.',
    },
    {
      type: 'cross-reference',
      targetId: 'diglit-source-credibility',
      description: 'Judging a source applies the same criteria to testimony: is the claim acceptable from this source, relevant to the question and sufficiently corroborated?',
    },
  ],
  // Position: combines deductive and inductive standards; sits beside the critical-thinking framework
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.65,
    magnitude: Math.sqrt(0.5 ** 2 + 0.65 ** 2),
    angle: Math.atan2(0.65, 0.5),
  },
};
