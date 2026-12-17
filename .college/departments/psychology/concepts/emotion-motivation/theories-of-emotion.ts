import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const theoriesOfEmotion: RosettaConcept = {
  id: 'psych-theories-of-emotion',
  name: 'Theories of Emotion',
  domain: 'psychology',
  description: 'Theories of emotion disagree about order: does the bodily reaction come first, the feeling, or the interpretation? ' +
    'James-Lange theory (William James, Carl Lange, 1880s): a stimulus triggers bodily changes, and the emotion is the perception of those changes -- in James\'s phrase, we feel sorry because we cry. ' +
    'Cannon-Bard theory (Walter Cannon, Philip Bard): the thalamus signals the cortex and the body at once, so feeling and arousal arise together; Cannon objected that visceral changes are too slow and too uniform to distinguish emotions. ' +
    'Schachter-Singer two-factor theory (1962): emotion is arousal plus a cognitive label taken from the situation; participants given adrenaline without being told its effects tended to take on a confederate\'s euphoria or anger. ' +
    'Misattribution of arousal: men interviewed on a high, swaying suspension bridge were likelier to call the female interviewer afterwards than men on a low, stable bridge (Dutton and Aron, 1974). ' +
    'Cognitive appraisal (Richard Lazarus): emotion follows from how a person evaluates an event\'s meaning for their goals; Zajonc countered that some affective reactions come before any thought. ' +
    'LeDoux traced a fast thalamus-amygdala low road that starts fear responses before the slower cortical high road identifies the threat. ' +
    'Most current accounts combine elements -- bodily feedback, appraisal and context all contribute.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'psych-basic-emotions',
      description: 'The theories explain how the emotions described there, with their valence, arousal and expressions, come to be experienced.',
    },
    {
      type: 'cross-reference',
      targetId: 'psych-stress-coping',
      description: 'Cannon also described the fight-or-flight response, and Lazarus\'s primary and secondary appraisal governs stress as well as emotion.',
    },
    {
      type: 'cross-reference',
      targetId: 'psych-emotional-regulation',
      description: 'Appraisal theory explains why reappraisal works -- changing the interpretation of an event changes the emotion it produces.',
    },
  ],
  // Position: compares classic theories through concrete experiments; mid-level abstraction
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.5,
    magnitude: Math.sqrt(0.55 ** 2 + 0.5 ** 2),
    angle: Math.atan2(0.5, 0.55),
  },
};
