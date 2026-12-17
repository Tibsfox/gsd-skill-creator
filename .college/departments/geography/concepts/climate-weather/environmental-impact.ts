import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const environmentalImpact: RosettaConcept = {
  id: 'geo-environmental-impact',
  name: 'Human Modification of Landscapes',
  domain: 'geography',
  description:
    'People have reshaped much of Earth\'s land surface, a theme geographers have studied since George Perkins Marsh\'s Man and Nature (1864). ' +
    'Deforestation clears forest for farmland, pasture, plantations, logging, mining and roads; it removes habitat, exposes soil to erosion, releases stored carbon and reduces the rainfall recycled through transpiration. ' +
    'Desertification is land degradation in arid, semi-arid and dry sub-humid areas caused by climatic variation and human activity, such as overgrazing, overcultivation, cutting woodland for fuel and poorly drained irrigation that leaves salt in the soil. ' +
    'Habitat loss and fragmentation, as wild land is converted and divided by fields, roads and settlements, is the leading driver of biodiversity loss. ' +
    'Other modifications include draining wetlands, damming and straightening rivers, terracing hillsides, open-pit mining and the spread of built-up urban surfaces. ' +
    'Some changes are deliberate and lasting, such as terraces and reclaimed polders; others are unintended, such as the shrinking of the Aral Sea after its feeder rivers were diverted for irrigation, or the Dust Bowl of the 1930s, when drought struck ploughed-up grassland. ' +
    'Geographers relate such impacts to population, affluence and technology through the IPAT relation of Ehrlich and Holdren (impact = population x affluence x technology) and study land management that restores soils and vegetation.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'geo-biomes',
      description: 'Each human change is measured against the biome it alters, whether forest cleared, grassland ploughed or dryland overgrazed.',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-deforestation-land-use',
      description: 'The environmental view of deforestation adds global loss rates, carbon emissions and tipping points to this landscape-level account.',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-habitat-destruction',
      description: 'Habitat destruction and fragmentation caused by landscape change are examined there for their effects on species and ecosystems.',
    },
    {
      type: 'cross-reference',
      targetId: 'geo-landforms-erosion',
      description: 'Clearing and overgrazing speed up natural erosion, so human impact often shows as accelerated soil loss, gullying and silted rivers.',
    },
  ],
  // Position: integrative human-environment topic near climate change (0.75), above biomes (0.45)
  complexPlanePosition: {
    real: 0.45,
    imaginary: 0.7,
    magnitude: Math.sqrt(0.45 ** 2 + 0.7 ** 2),
    angle: Math.atan2(0.7, 0.45),
  },
};
