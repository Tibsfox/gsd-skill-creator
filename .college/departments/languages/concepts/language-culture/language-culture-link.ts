import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const languageCultureLink: RosettaConcept = {
  id: 'lang-language-culture-link',
  name: 'How Language Encodes Culture',
  domain: 'languages',
  description: 'Cultural Schemas shows that comprehension depends on shared background knowledge and allusions; this concept traces how vocabulary, grammar and conventions of use encode a community\'s values. ' +
    'Vocabulary: languages name finely what speakers need to distinguish, so Mandarin and Hindi have separate words for maternal and paternal grandparents, and key words such as Japanese amae (presuming on another\'s indulgence) resist one-word translation. ' +
    'Grammar: the T-V distinction (French tu and vous, German du and Sie), which Brown and Gilman (1960) analysed as pronouns of power and solidarity, makes speakers mark distance or intimacy in every address, and evidential markers in Turkish or Quechua mark whether a claim was witnessed or reported. ' +
    'Pragmatics: communities differ in how directly they request, refuse and criticize, and in how much meaning they leave to context, which Edward T. Hall called high- and low-context communication. ' +
    'Figurative language carries values too: Lakoff and Johnson\'s Metaphors We Live By (1980) showed conceptual metaphors such as TIME IS MONEY organizing everyday talk ("spend time", "waste time"), and symbols differ, as white is worn at Western weddings but signals mourning in much of East Asia. ' +
    'Reading another culture\'s literature requires knowing these encodings. ' +
    'The link is a correlation, not a determinism: forms can outlive the values that shaped them, and usage shifts as values change.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'lang-cultural-schemas',
      description: 'Cultural schemas supply the shared background knowledge; this concept finds where that knowledge is fixed in a language\'s words, grammar and conventions of use.',
    },
    {
      type: 'cross-reference',
      targetId: 'lang-register-style',
      description: 'Honorifics and the T-V distinction turn register from a choice of words into grammar that obliges speakers to mark status or intimacy.',
    },
    {
      type: 'cross-reference',
      targetId: 'lang-conversation-pragmatics',
      description: 'Politeness strategies and indirect speech acts are the pragmatic layer whose cross-cultural differences show what each community treats as respectful.',
    },
    {
      type: 'cross-reference',
      targetId: 'lang-linguistic-relativity',
      description: 'Relativity asks whether language shapes thought; this concept traces the other direction, from a community\'s values into its vocabulary and grammar.',
    },
  ],
  // Position: abstract synthesis across vocabulary, grammar and pragmatics; upper end of the wing
  complexPlanePosition: {
    real: 0.35,
    imaginary: 0.8,
    magnitude: Math.sqrt(0.35 ** 2 + 0.8 ** 2),
    angle: Math.atan2(0.8, 0.35),
  },
};
