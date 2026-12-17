import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const flavorPairing: RosettaConcept = {
  id: 'cook-flavor-pairing',
  name: 'Flavor Pairing and Balance',
  domain: 'culinary-arts',
  description: 'Flavor is a combined perception with two main channels. ' +
    'Taste is sensed by receptors on the tongue and registers five basic qualities: sweet, salty, sour, bitter and umami, the savoury taste of glutamate. ' +
    'Aroma is sensed by smell, largely retronasally as volatile compounds rise from the mouth to the back of the nose, and it supplies most of what distinguishes one food from another, which is why food seems bland with a blocked nose. ' +
    'Texture, temperature and chemical pungency, such as chili heat or mustard, complete the picture. ' +
    'Cooks balance a dish by setting tastes against each other: salt suppresses bitterness and lifts other flavors, acid cuts richness and brightens heavy food, sweetness softens bitterness and sourness, and umami adds depth. ' +
    'Pairing works on aroma as well: ingredients can be matched because they share aroma compounds, or contrasted so that one supplies what the other lacks, as in rich with acidic or sweet with salty. ' +
    'Cooking itself creates aroma, since the Maillard reaction and caramelization generate hundreds of volatile compounds. ' +
    'Classic pairings and regional flavor profiles record long practice; the food-pairing hypothesis that shared compounds predict good matches fits many Western European and North American recipes but not many East Asian ones, so it explains some pairings and not others.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'cook-maillard-reaction',
      description: 'Much of a cooked ingredient\'s aroma comes from Maillard browning, so pairing cooked foods builds on the compounds that reaction creates.',
    },
    {
      type: 'cross-reference',
      targetId: 'cook-fermentation',
      description: 'Fermentation supplies sour, savoury and aromatic ingredients such as yogurt, vinegar and kimchi that cooks use to balance richer foods.',
    },
    {
      type: 'cross-reference',
      targetId: 'math-complex-numbers',
      description: 'Taste and aroma are two separate dimensions to balance, the reading behind mapping taste to the real axis and aroma to the imaginary axis.',
    },
  ],
  // Position: sensory practice that synthesises several food-science reactions
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.4,
    magnitude: Math.sqrt(0.55 ** 2 + 0.4 ** 2),
    angle: Math.atan2(0.4, 0.55),
  },
};
