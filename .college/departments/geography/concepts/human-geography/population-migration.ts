import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const populationMigration: RosettaConcept = {
  id: 'geo-population-migration',
  name: 'Population Change and Migration',
  domain: 'geography',
  description: 'Population geography explains how many people live where, and how that pattern changes through births, deaths and migration. ' +
    'Distribution: the largest clusters are in East Asia, South Asia, Southeast Asia and Europe, and density is measured per land area (arithmetic) or per unit of arable land (physiological). ' +
    'Change: the rate of natural increase is the crude birth rate minus the crude death rate; a total fertility rate of about 2.1 children per woman is replacement level, and age-sex pyramids record the result. ' +
    'Demographic transition model: in stage 1 high birth and death rates keep growth slow; in stage 2 death rates fall with better food, sanitation and medicine and population soars; in stage 3 birth rates fall with urbanization, schooling and contraception; in stage 4 both are low. Some versions add a fifth stage of decline, and the model generalizes from European experience. ' +
    'Migration: Ravenstein\'s laws observed that most migrants move short distances, often in steps, and that long-distance migrants head for large cities; Lee\'s model places intervening obstacles such as distance, cost and borders between push factors at the origin and pull factors at the destination. ' +
    'Types: internal or international, voluntary or forced (refugees fleeing persecution, people displaced by disaster), with chain migration following family. ' +
    'Effects: remittances, brain drain and labor for aging societies.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'geo-population-settlement',
      description: 'Develops the demographic transition and push-pull migration that population and settlement names, explaining how population patterns change.',
    },
    {
      type: 'cross-reference',
      targetId: 'geo-urbanization',
      description: 'Rural-to-urban migration is the main stream feeding urbanization, and the falling birth rates of transition stage 3 accompany the move to cities.',
    },
    {
      type: 'cross-reference',
      targetId: 'geo-cultural-diffusion',
      description: 'Migrants carry language, religion and food with them, which is the relocation form of cultural diffusion.',
    },
  ],
  // Position: human-geography process concept, above population and settlement because it adds models of change
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.55 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.55),
  },
};
