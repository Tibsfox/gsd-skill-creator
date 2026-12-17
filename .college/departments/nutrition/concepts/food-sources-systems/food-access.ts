import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const foodAccess: RosettaConcept = {
  id: 'nutr-food-access',
  name: 'Food Access and Food Security',
  domain: 'nutrition',
  description: 'Food security means reliable access to enough safe, nutritious food -- knowing about nutrients helps only if people can obtain the food. ' +
    'Definition: the 1996 World Food Summit defined food security as existing "when all people, at all times, have physical and economic access to sufficient, safe and nutritious food" for an active and healthy life. ' +
    'Four dimensions (FAO): availability (food is produced and supplied), access (people can afford and reach it), utilization (the body can use it -- clean water, sanitation, health), stability (all three hold over time and through shocks). ' +
    'Food deserts: the USDA maps low-income census tracts where many residents live more than 1 mile (urban) or 10 miles (rural) from a supermarket. ' +
    'Food swamps: areas where fast food and convenience stores far outnumber grocery outlets -- the problem is not only distance but what is nearby. ' +
    'Cost per calorie: energy-dense refined foods are usually cheaper per calorie than fruits, vegetables and fish, so tight budgets push diets toward them. ' +
    'Measuring it: the USDA grades household food security as high, marginal, low or very low; very low means eating patterns are disrupted and intake is reduced. ' +
    'Responses: nutrition assistance (in the US, SNAP, WIC and school meals), community food programs, transport to stores, and policy on where food retail is sited. ' +
    'Equity lens: food insecurity tracks income, housing costs and discrimination -- individual nutrition advice cannot fix a structural access problem.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'nutr-food-sources-systems',
      description: 'Access builds on how the food system produces and distributes food -- food has to be available before anyone can reach it',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-inequality-distribution',
      description: 'Food insecurity follows the income distribution -- poorer households spend a larger share of their income on food',
    },
    {
      type: 'cross-reference',
      targetId: 'nutr-diet-patterns',
      description: 'Recommended dietary patterns assume people can buy the foods they call for -- access decides whether the advice is usable',
    },
  ],
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.55,
    magnitude: Math.sqrt(0.3025 + 0.3025),
    angle: Math.atan2(0.55, 0.55),
  },
};
