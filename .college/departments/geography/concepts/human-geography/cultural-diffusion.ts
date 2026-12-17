import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const culturalDiffusion: RosettaConcept = {
  id: 'geo-cultural-diffusion',
  name: 'Cultural Diffusion',
  domain: 'geography',
  description: 'Cultural diffusion is the spread of ideas, practices and innovations from their place of origin, the hearth, to other places and peoples. ' +
    'Diffusion works alongside acculturation in shaping cultural regions; geographers sort its types by how a trait travels. ' +
    'Relocation diffusion: people move and carry a trait with them, so it appears in a new place -- languages and religions spreading through migration and colonization. ' +
    'Expansion diffusion: the trait spreads while staying strong at its hearth, in three forms. Contagious diffusion passes from person to person outward through a population, like a disease. Hierarchical diffusion moves from larger or more influential places and people to smaller ones, as fashions pass from world cities to regional towns; reverse hierarchical diffusion runs upward. Stimulus diffusion spreads the underlying idea while the trait itself changes, as when Sequoyah, inspired by English writing, created a syllabary for Cherokee. ' +
    'Distance decay: adoption weakens with distance and time from the hearth, though transport and communication have shrunk effective distance. ' +
    'Barriers: mountains, oceans, language, religion and law can block a trait or let it through only in part. ' +
    'Models and outcomes: Torsten Hägerstrand modeled innovation diffusion as a spatial process of adoption spreading from early adopters to their neighbors; where cultures meet, traits are adopted, blended into syncretic forms or resisted.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'geo-culture-regions',
      description: 'Develops the cultural diffusion that culture and cultural regions names as a key process, separating its types and the barriers it meets.',
    },
    {
      type: 'cross-reference',
      targetId: 'hist-global-history',
      description: 'Exchange networks such as the Silk Road and the Columbian Exchange are historical cases of relocation and expansion diffusion across continents.',
    },
    {
      type: 'cross-reference',
      targetId: 'tech-innovation-invention',
      description: 'Innovation means getting a new thing adopted; diffusion geography traces where adoption spreads and how distance and hierarchy order the adopters.',
    },
    {
      type: 'cross-reference',
      targetId: 'geo-population-migration',
      description: 'Relocation diffusion travels with migrants, so migration streams show where transplanted languages, religions and foods appear.',
    },
  ],
  // Position: abstract spatial process, slightly above culture regions because it adds diffusion types and models
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.65,
    magnitude: Math.sqrt(0.5 ** 2 + 0.65 ** 2),
    angle: Math.atan2(0.65, 0.5),
  },
};
