import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const nutrientInteractions: RosettaConcept = {
  id: 'nutr-nutrient-interactions',
  name: 'Nutrient Interactions',
  domain: 'nutrition',
  description: 'Nutrients eaten together cooperate, compete or interfere during absorption, transport and use, so the amount in a food is not the amount the body gets. ' +
    'Familiar pairings -- vitamin C with iron, vitamin D with calcium, fat with fat-soluble vitamins -- are examples of broader kinds of interaction. ' +
    'Enhancers: vitamin C reduces ferric to ferrous iron and holds it in a soluble complex, raising non-heme iron uptake from the same meal; meat, fish and poultry also enhance non-heme iron (the "meat factor"). ' +
    'Co-dependence: vitamins A, D, E and K and carotenoids travel in bile-salt micelles formed with dietary fat, so a fat-free meal or fat malabsorption limits them; calcitriol, the active form of vitamin D, switches on the transport proteins intestinal cells need for active calcium absorption, and vitamin K activates bone proteins that bind calcium. ' +
    'Inhibitors: phytates, polyphenols in tea and coffee, and calcium itself reduce iron absorption when eaten at the same meal. ' +
    'Competition: minerals that share transport pathways interfere at high doses -- large zinc supplements can cause copper deficiency, and high-dose iron can lower zinc uptake. ' +
    'Masking: high folic acid intake corrects the anemia of vitamin B12 deficiency while nerve damage progresses unseen. ' +
    'Practice: interactions matter most with supplements and marginal diets -- take iron apart from calcium and tea, with vitamin C foods.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'nutr-micronutrients',
      description: 'Builds on the vitamins and minerals in micronutrients, which state the vitamin C, vitamin D and dietary fat effects that are sorted here into interactions.',
    },
    {
      type: 'cross-reference',
      targetId: 'nutr-nutrient-absorption',
      description: 'Interactions act on the transport routes that nutrient absorption describes: micelles for fat-soluble vitamins and regulated carriers for iron and calcium.',
    },
    {
      type: 'cross-reference',
      targetId: 'cook-micronutrient-bioavailability',
      description: 'Cooking applies these interactions on the plate: oil with carrots, lemon with spinach, and tea kept away from iron-rich meals.',
    },
  ],
  // Position: concrete dietary practice, a step beyond micronutrients because it combines several nutrients
  complexPlanePosition: {
    real: 0.7,
    imaginary: 0.5,
    magnitude: Math.sqrt(0.7 ** 2 + 0.5 ** 2),
    angle: Math.atan2(0.5, 0.7),
  },
};
