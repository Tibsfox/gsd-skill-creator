import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const foodProcessing: RosettaConcept = {
  id: 'nutr-food-processing',
  name: 'Food Processing: Effects on Nutrients and Safety',
  domain: 'nutrition',
  description: 'Food processing is any deliberate change to food between harvest and eating; each method trades nutrient losses and gains against safety and shelf life. ' +
    'Mechanical: milling white flour strips the bran and germ with most of the fiber, B vitamins, iron and magnesium (enrichment restores some B vitamins and iron, not fiber); juicing discards fiber; grinding spreads surface bacteria through meat. ' +
    'Thermal: blanching inactivates enzymes before freezing, pasteurization (milk at 72°C for 15 seconds) kills pathogens such as Listeria and Salmonella with little nutrient loss, and pressure canning of low-acid foods destroys Clostridium botulinum spores. ' +
    'Heat effects: vitamin C, thiamin and folate degrade and leach into cooking water, but heat frees lycopene and beta-carotene from plant cells, makes proteins more digestible and destroys toxins such as raw kidney bean lectins; frying or baking starchy foods above about 120°C forms acrylamide. ' +
    'Cold: chilling slows microbes and freezing keeps nutrients well -- frozen vegetables often match fresh. ' +
    'Chemical: salt and sugar lower water activity, acidity below pH 4.6 blocks botulinum growth, nitrite in cured meat prevents botulism but can form nitrosamines, and fortification adds nutrients such as iodine to salt and folic acid to flour. ' +
    'Hurdle principle: combining several mild barriers -- heat, pH, water activity, preservatives -- keeps food safe with less loss of nutrients and flavor.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'nutr-micronutrients',
      description: 'Processing changes vitamin and mineral content, so it builds on knowing which micronutrients are heat-sensitive, water-soluble or added back',
    },
    {
      type: 'cross-reference',
      targetId: 'nutr-whole-foods-processing',
      description: 'The NOVA classification grades how processed a food is; this concept explains what individual methods do to nutrients and safety',
    },
    {
      type: 'cross-reference',
      targetId: 'cook-preservation-techniques',
      description: 'Home canning, freezing, drying and fermenting apply the same thermal and chemical principles as industrial processing',
    },
    {
      type: 'cross-reference',
      targetId: 'cook-preparation-nutrition',
      description: 'Home cooking methods cause the same vitamin losses and bioavailability gains that thermal processing does',
    },
  ],
  // Position: concrete methods and their trade-offs; at the level of the NOVA concept it complements
  complexPlanePosition: {
    real: 0.65,
    imaginary: 0.5,
    magnitude: Math.sqrt(0.65 ** 2 + 0.5 ** 2),
    angle: Math.atan2(0.5, 0.65),
  },
};
