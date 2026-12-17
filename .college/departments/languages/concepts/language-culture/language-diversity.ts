import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const languageDiversity: RosettaConcept = {
  id: 'lang-language-diversity',
  name: 'Language Diversity and Endangerment',
  domain: 'languages',
  description: 'About 7,000 languages are spoken today, very unevenly: roughly half of humanity speaks one of about two dozen large languages as a first language, while most of the others have small speaker communities, and Papua New Guinea alone has more than 800. ' +
    'Roughly 40% of the world\'s languages are considered endangered. ' +
    'A language becomes endangered when parents stop passing it to children, usually as a community shifts to a language with more economic or political power; UNESCO grades vitality from safe through vulnerable, definitely, severely and critically endangered to extinct. ' +
    'When a language dies, knowledge of local ecology, history and ways of structuring meaning can be lost with it. ' +
    'Power shapes the picture: colonial and national policies made one standard language the route to schooling and jobs, and boarding and residential schools in several countries punished children for speaking Indigenous languages. ' +
    'Language rights answer this history: the UN Declaration on the Rights of Indigenous Peoples (2007) affirms the right to revitalize, use, develop and transmit Indigenous languages, and the UN proclaimed 2022-2032 the International Decade of Indigenous Languages. ' +
    'Revitalization works best by restoring transmission to children, as in Māori and Hawaiian language-nest preschools and Welsh-medium schooling.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'lang-language-change',
      description: 'Endangerment and death are the extreme of language change; families, borrowing and shift must be understood before counting what is being lost.',
    },
    {
      type: 'cross-reference',
      targetId: 'lang-linguistic-relativity',
      description: 'If language shapes habitual thought, each lost language removes one way of dividing up colour, space or time, which raises the stakes of diversity.',
    },
    {
      type: 'cross-reference',
      targetId: 'lang-bilingualism-multilingualism',
      description: 'Shift usually passes through a bilingual generation that stops handing on its heritage language; stable bilingualism is what revitalization tries to restore.',
    },
  ],
  // Position: sociolinguistic and political scope, abstract like its wing siblings
  complexPlanePosition: {
    real: 0.4,
    imaginary: 0.7,
    magnitude: Math.sqrt(0.4 ** 2 + 0.7 ** 2),
    angle: Math.atan2(0.7, 0.4),
  },
};
