import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const propagandaTechniques: RosettaConcept = {
  id: 'log-propaganda-techniques',
  name: 'Propaganda Techniques',
  domain: 'logic',
  description: 'Propaganda is communication designed to shape attitudes and actions by bypassing careful evaluation rather than by giving good reasons. ' +
    'The Institute for Propaganda Analysis, founded in 1937, named seven devices that are still taught: name-calling, glittering generalities, transfer, testimonial, plain folks, card stacking and bandwagon. ' +
    'Emotional appeals stir fear, anger, pride or pity so that a conclusion feels urgent before it is examined; a fear appeal pairs a threat with the remedy being sold. ' +
    'Bandwagon: "everyone is joining" -- popularity offered as proof, the appeal-to-popularity fallacy powered by the wish to conform. ' +
    'Loaded language: words with strong connotations ("regime" versus "government", "freedom fighter" versus "terrorist") settle the question in the description. ' +
    'Cherry-picking (card stacking): only the evidence favouring one side is shown, so each fact may be true while the overall picture is false. ' +
    'Other recurring techniques are repetition until a claim feels familiar, scapegoating a group for complex problems, and false dilemmas that hide the alternatives. ' +
    'Defence: name the technique, separate the emotional frame from the factual claim, ask what evidence was left out, and restate the argument in neutral words to see whether it still holds.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'log-informal-fallacies',
      description: 'Many propaganda devices are fallacies used on purpose: bandwagon is the appeal to popularity, testimonial a misused appeal to authority, name-calling an ad hominem.',
    },
    {
      type: 'cross-reference',
      targetId: 'crit-advertising-persuasion',
      description: 'Advertising draws on the same toolkit of emotional appeals, social proof and testimonials, aimed at purchases rather than political belief.',
    },
    {
      type: 'cross-reference',
      targetId: 'diglit-misinformation-tactics',
      description: 'Online misinformation reuses classic propaganda: cherry-picking, emotional manipulation and bot-driven bandwagon effects that make fringe claims look mainstream.',
    },
    {
      type: 'cross-reference',
      targetId: 'psych-conformity-influence',
      description: 'Bandwagon appeals work because people tend to conform to a perceived majority, the social influence that conformity research measures.',
    },
  ],
  // Position: applied fallacy recognition, slightly more concrete than the critical-thinking framework
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.55,
    magnitude: Math.sqrt(0.5 ** 2 + 0.55 ** 2),
    angle: Math.atan2(0.55, 0.5),
  },
};
