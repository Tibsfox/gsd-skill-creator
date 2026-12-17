import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const cognatesWordFamilies: RosettaConcept = {
  id: 'lang-cognates-word-families',
  name: 'Cognates and Word Families',
  domain: 'languages',
  description: 'Cognates are words in different languages that descend from a common ancestor and so share form and meaning: English night, German Nacht, Spanish noche and French nuit all go back to one Proto-Indo-European word. ' +
    'English shares thousands of cognates with the Romance languages through Latin and Norman French (nation, nación, nation; family, familia, famille) and many everyday ones with German and Dutch (water, Wasser, water; house, Haus, huis). ' +
    'Regular correspondences let learners predict cognates: English -tion often matches Spanish -ción, -ty matches -dad (liberty, libertad) and -ly matches -mente (rapidly, rápidamente). ' +
    'False friends look alike but differ in meaning: Spanish embarazada means pregnant, not embarrassed, and German Gift means poison. Some look-alikes are not related at all (English much and Spanish mucho), so a guess from form should be checked against context. ' +
    'A word family is a base word with its inflected and derived forms -- act, acts, acted, action, active, actor, react -- and vocabulary size is usually counted in families, because knowing the base and the common affixes unlocks the rest. ' +
    'Families cross languages too: recognizing Spanish nación as a cognate brings nacional and nacionalidad with it. ' +
    'Explicit attention to cognates speeds vocabulary growth, most of all for learners whose languages are closely related.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'lang-lexical-acquisition',
      description: 'Cognate and word-family strategies extend morpheme analysis and frequency-based learning, the core vocabulary strategies, across language boundaries.',
    },
    {
      type: 'cross-reference',
      targetId: 'lang-language-change',
      description: 'The cognates a learner exploits are the same evidence the comparative method uses to group languages into families and reconstruct proto-languages.',
    },
    {
      type: 'cross-reference',
      targetId: 'lang-morphology',
      description: 'Word families are built by inflectional and derivational morphology, so recognizing affixes is what lets one known base unlock its relatives.',
    },
    {
      type: 'cross-reference',
      targetId: 'lang-bilingualism-multilingualism',
      description: 'Cognates are a main channel of positive transfer, one reason each additional related language is easier to learn.',
    },
  ],
  // Position: practical vocabulary strategy, a little below the wing's core concepts
  complexPlanePosition: {
    real: 0.7,
    imaginary: 0.35,
    magnitude: Math.sqrt(0.7 ** 2 + 0.35 ** 2),
    angle: Math.atan2(0.35, 0.7),
  },
};
