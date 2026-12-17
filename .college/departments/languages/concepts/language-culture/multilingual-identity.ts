import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const multilingualIdentity: RosettaConcept = {
  id: 'lang-multilingual-identity',
  name: 'Multilingual Identity and Language Choice',
  domain: 'languages',
  description: 'Bilingualism and Multilingualism establishes that code-switching is a skill rather than a deficit; this concept asks what the choice of language does socially and how it expresses who a speaker is. ' +
    'Switching is rule-governed: Shana Poplack\'s (1980) study of Puerto Rican bilinguals in New York found switches at points where the two grammars align, and the most fluent bilinguals switched most often within sentences. ' +
    'It also carries meaning: Jan-Petter Blom and John Gumperz distinguished situational switching, prompted by a change in the social situation such as its setting or participants, from metaphorical switching, in which speakers switch within an unchanged situation, often with a change of topic, to add a second layer of social meaning, and Gumperz described a minority "we-code" of intimacy beside a majority "they-code" of formality. ' +
    'Joshua Fishman showed that choice is patterned by domain (home, religion, school, work), and Carol Myers-Scotton\'s markedness model reads each switch as a claim about the relationship between speakers. ' +
    'Choosing a language can signal belonging, solidarity or distance; translanguaging describes multilinguals drawing on their whole repertoire as one resource. ' +
    'Heritage languages bind identity to family and history, yet in many immigrant families they fade within three generations, and heritage speakers may feel judged as not fully native in either language. ' +
    'The same social skill appears in monolinguals as style-shifting between registers and in writers as command of voice.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'lang-bilingualism-multilingualism',
      description: 'Types of bilingualism, heritage speakers and code-switching as a skill are the base this concept builds on to ask what a choice of language signals.',
    },
    {
      type: 'cross-reference',
      targetId: 'lang-language-diversity',
      description: 'Language shift happens through family choices: a heritage language that fades within three generations is how endangerment begins at home.',
    },
    {
      type: 'cross-reference',
      targetId: 'lang-register-style',
      description: 'Style-shifting between registers within one language is the monolingual counterpart of switching languages to signal stance and relationship.',
    },
    {
      type: 'cross-reference',
      targetId: 'lang-language-culture-link',
      description: 'Since each language carries its community\'s values, choosing one language over another also chooses which cultural identity to bring forward.',
    },
  ],
  // Position: social and identity analysis of language use; mid-to-upper wing
  complexPlanePosition: {
    real: 0.45,
    imaginary: 0.7,
    magnitude: Math.sqrt(0.45 ** 2 + 0.7 ** 2),
    angle: Math.atan2(0.7, 0.45),
  },
};
