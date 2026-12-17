import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const emotionalRegulation: RosettaConcept = {
  id: 'psych-emotional-regulation',
  name: 'Emotional Regulation',
  domain: 'psychology',
  description: 'Emotion regulation is how people influence which emotions they have, when they have them, and how they experience and express them. ' +
    'James Gross\'s process model sorts strategies by where they act: situation selection, situation modification, attentional deployment, cognitive change and response modulation. ' +
    'Antecedent-focused strategies act before an emotion is fully under way; response-focused strategies act on an emotion already running. ' +
    'Reappraisal (cognitive change): reinterpreting what a situation means -- an exam as a challenge rather than a threat. People who habitually reappraise report more positive and less negative emotion and higher well-being. ' +
    'Expressive suppression (response modulation): hiding the outward signs of a feeling. It reduces visible expression but not the felt negative emotion, raises sympathetic arousal, impairs memory for the episode and, when habitual, goes with poorer relationships. ' +
    'Thought suppression backfires: trying not to think of a white bear makes it return more often (Wegner). ' +
    'Acceptance: letting feelings be present without judging or fighting them, as in mindfulness-based therapies and acceptance and commitment therapy, reduces the extra distress of struggling against them. ' +
    'Rumination -- repetitively dwelling on distress -- prolongs low mood and predicts depression (Nolen-Hoeksema). ' +
    'No strategy is best everywhere: flexibly matching strategy to situation predicts long-term adjustment better than relying on any single one.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'psych-basic-emotions',
      description: 'Regulation acts on the emotions, valence and arousal described there -- you need to know what an emotion is made of before changing it.',
    },
    {
      type: 'cross-reference',
      targetId: 'psych-stress-coping',
      description: 'Emotion-focused coping in stress research overlaps with regulation strategies such as reappraisal, acceptance and distraction.',
    },
    {
      type: 'cross-reference',
      targetId: 'psych-mental-health-models',
      description: 'CBT trains reappraisal as a skill, and rumination and habitual suppression are risk factors for the anxiety and depression the biopsychosocial model covers.',
    },
  ],
  // Position: applied strategies whose long-term effects need research evidence to weigh
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.5 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.5),
  },
};
