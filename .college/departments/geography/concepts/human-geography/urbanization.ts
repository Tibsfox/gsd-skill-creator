import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const urbanization: RosettaConcept = {
  id: 'geo-urbanization',
  name: 'Urbanization and Urban Systems',
  domain: 'geography',
  description:
    'Urbanization is the growth in the share of a population living in towns and cities, driven by rural-to-urban migration (push factors such as farm mechanisation and rural poverty, pull factors such as jobs and services) and by natural increase within cities. ' +
    'More than half of the world\'s people have lived in urban areas since about 2007, and United Nations projections using national definitions of urban put about two-thirds urban by 2050; most current growth is in Asia and Africa, including megacities of more than 10 million people. ' +
    'Cities form urban systems: a hierarchy from small towns to metropolises in which larger places offer more specialised goods and services, as in Christaller\'s central place theory. ' +
    'In some countries city sizes fall off regularly with rank, the second city about half the size of the largest (the rank-size rule), while others are dominated by a primate city far larger than the next. ' +
    'Within cities, land use sorts by accessibility and bid rent, so commerce outbids other uses for the central business district while housing and industry lie further out; classic models describe concentric zones (Burgess), sectors along transport routes (Hoyt) and multiple nuclei (Harris and Ullman). ' +
    'Suburbanization and sprawl spread cities outward. ' +
    'Urban challenges include informal settlements, housing costs, congestion, air pollution, the urban heat island, segregation, gentrification and the cost of infrastructure.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'geo-population-settlement',
      description: 'Urbanization extends the study of settlement patterns, since migration and population density explain why and how fast cities grow.',
    },
    {
      type: 'cross-reference',
      targetId: 'geo-economic-geography',
      description: 'Agglomeration economies and transport costs explain why firms and jobs concentrate in cities, drawing migrants and shaping the urban hierarchy.',
    },
    {
      type: 'cross-reference',
      targetId: 'geo-environmental-impact',
      description: 'Urban expansion turns farmland, wetland and forest into built surface, one of the main ways people modify landscapes.',
    },
  ],
  // Position: human-geography system concept just above population and settlement (0.5)
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.55,
    magnitude: Math.sqrt(0.55 ** 2 + 0.55 ** 2),
    angle: Math.atan2(0.55, 0.55),
  },
};
