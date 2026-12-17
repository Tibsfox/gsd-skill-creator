import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const languageDevelopment: RosettaConcept = {
  id: 'psych-language-development',
  name: 'Language Development',
  domain: 'psychology',
  description: 'Children acquire language in a predictable sequence and at a speed no explicit teaching could explain. ' +
    'Perception first: young infants can discriminate speech-sound contrasts from any language, but by about 10-12 months they lose most contrasts their own language does not use (perceptual narrowing, Werker and Tees). ' +
    'Production: cooing at around 2 months, babbling of repeated syllables ("bababa") from about 6 months, first words near 12 months, then a vocabulary spurt in the second year. ' +
    'Two-word stage: from about 18-24 months, telegraphic utterances such as "more juice" already follow the word order of the language. ' +
    'Grammar: errors such as "goed" and "mouses" (overregularization) show children applying rules, not imitating. ' +
    'Theories: Skinner stressed reinforcement; Chomsky argued that rapid learning from limited input points to an innate language faculty (universal grammar); interactionist and statistical-learning accounts stress child-directed speech and pattern tracking -- 8-month-olds segment words from syllable statistics (Saffran, Aslin and Newport, 1996). ' +
    'Critical period: Lenneberg proposed that language is learned most easily before puberty; cases of early deprivation and the decline of second-language grammar with age of arrival (Johnson and Newport) support a sensitive period. ' +
    'Bilingualism: children raised with two languages from birth reach milestones on a similar schedule, and mixing languages is normal, not confusion.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'psych-developmental-stages',
      description: 'Language milestones sit on the developmental timeline -- the stage frameworks place babbling, first words and grammar within infancy and early childhood.',
    },
    {
      type: 'cross-reference',
      targetId: 'lang-phoneme-inventory',
      description: 'Perceptual narrowing explains the phoneme blind spots described there -- infants tune to their own language\'s phoneme inventory within the first year.',
    },
    {
      type: 'cross-reference',
      targetId: 'lang-bilingualism-multilingualism',
      description: 'Simultaneous bilingual acquisition follows the same milestones; code-mixing in young children develops into the skilled code-switching of adult bilinguals.',
    },
  ],
  // Position: observable milestones combined with competing theories of acquisition
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.5,
    magnitude: Math.sqrt(0.6 ** 2 + 0.5 ** 2),
    angle: Math.atan2(0.5, 0.6),
  },
};
