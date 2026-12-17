import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const habitatDestruction: RosettaConcept = {
  id: 'envr-habitat-destruction',
  name: 'Habitat Destruction and Fragmentation',
  domain: 'environmental',
  description: 'Habitat destruction is the conversion or degradation of habitat until it can no longer support the species that lived there -- the leading driver of biodiversity loss on land. ' +
    'Fragmentation: clearing breaks continuous habitat into smaller, more isolated patches set in a matrix of farmland, roads and settlement. ' +
    'Area and isolation: the species-area relationship and island biogeography theory (MacArthur and Wilson, 1967) predict fewer species in smaller, more isolated patches, and isolation cuts dispersal and gene flow. ' +
    'Edge effects: at a patch boundary, light, wind and temperature rise and humidity falls, while edge species, invasive plants and nest predators move in -- songbird nests near North American forest edges suffer more predation and cowbird parasitism; smaller or more irregular patches are mostly edge. ' +
    'Minimum viable population (MVP): the smallest isolated population with a set chance of persisting for a set time, such as 99% over 1,000 years (Shaffer, 1981); small populations are exposed to demographic and environmental chance, catastrophes, inbreeding and genetic drift, which can feed an extinction vortex. ' +
    'Extinction debt: species can linger for decades after their habitat becomes too small or fragmented to sustain them (Tilman and colleagues, 1994), so today\'s species counts overstate long-term survival -- and restoring habitat can still repay part of the debt.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'envr-biodiversity-loss',
      description: 'Biodiversity loss names habitat destruction and fragmentation as drivers; this concept explains how patch size, edges and isolation cause the losses',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-conservation-strategies',
      description: 'Reserve design, corridors and restoration are the responses to the fragmentation, edge effects and extinction debt described here',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-deforestation-land-use',
      description: 'Deforestation and land-use change cover the drivers and rates of clearing; this concept covers what clearing does to the habitat left behind',
    },
  ],
  // Position: applied human impact; MVP and extinction debt are population-level ideas beyond biodiversity loss
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.55 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.55),
  },
};
