import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const nitrogenCycle: RosettaConcept = {
  id: 'envr-nitrogen-cycle',
  name: 'The Nitrogen Cycle',
  domain: 'environmental',
  description: 'The nitrogen cycle moves nitrogen, which every protein and nucleic acid needs, between the atmosphere, soils, water and living things. ' +
    'The reservoir: N₂ makes up about 78% of the atmosphere, but its triple bond makes it unreactive, so it must be fixed before plants can use it. ' +
    'Fixation: bacteria with the enzyme nitrogenase reduce N₂ to ammonia -- free-living soil bacteria, cyanobacteria, and Rhizobium in the root nodules of legumes; lightning fixes a smaller amount. ' +
    'Industrial fixation: the Haber-Bosch process (N₂ + 3H₂ → 2NH₃ at high temperature and pressure over an iron catalyst) makes synthetic fertilizer and now rivals all natural fixation on land. ' +
    'Assimilation and ammonification: plants take up ammonium and nitrate to build amino acids, animals get nitrogen by eating, and decomposers return organic nitrogen to the soil as ammonium. ' +
    'Nitrification: aerobic microbes oxidize ammonium to nitrite (bacteria such as Nitrosomonas, and ammonia-oxidizing archaea) and nitrite to nitrate (bacteria such as Nitrobacter); nitrate dissolves readily and leaches into water. ' +
    'Denitrification: in waterlogged, oxygen-poor soils and sediments, bacteria reduce nitrate to N₂ and some nitrous oxide (N₂O), returning nitrogen to the air. ' +
    'Human disruption: fertilizer runoff drives eutrophication and coastal dead zones such as the one in the Gulf of Mexico, nitrate contaminates groundwater, and N₂O is a potent greenhouse gas and today\'s largest ozone-depleting emission.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'envr-ecosystem-structure',
      description: 'Ecosystem structure introduces nutrient cycling and the producers and decomposers that carry out the biological steps of the nitrogen cycle',
    },
    {
      type: 'cross-reference',
      targetId: 'chem-oxidation-reduction',
      description: 'Nitrification is a chain of oxidations and denitrification a chain of reductions -- the cycle is redox chemistry run by microbes',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-pollution',
      description: 'Fertilizer nitrogen lost as runoff is the nutrient pollution behind algal blooms and hypoxic zones',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-carbon-cycle',
      description: 'Like the carbon cycle, the nitrogen cycle links air, life and soil, and human activity has greatly enlarged its flows',
    },
  ],
  // Position: concrete biogeochemical process at the level of the carbon cycle; microbial steps add some complexity
  complexPlanePosition: {
    real: 0.65,
    imaginary: 0.5,
    magnitude: Math.sqrt(0.65 ** 2 + 0.5 ** 2),
    angle: Math.atan2(0.5, 0.65),
  },
};
