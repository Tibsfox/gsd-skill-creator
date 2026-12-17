import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const invasiveSpecies: RosettaConcept = {
  id: 'envr-invasive-species',
  name: 'Invasive Species',
  domain: 'environmental',
  description: 'An invasive species is a non-native species that spreads and causes ecological or economic harm in its new range -- most introduced species never become invasive. ' +
    'Pathways: ship ballast water, the horticulture and pet trades, contaminated cargo and packing material, and deliberate introductions for pest control or hunting. ' +
    'Why some succeed: freed from the predators, parasites and diseases of their home range (enemy release), and often arriving in disturbed habitat, some species outcompete natives. ' +
    'Examples: zebra mussels reached the Great Lakes in ship ballast water in the 1980s and clog water intakes; cane toads, released in Australia in 1935 to control cane beetles, poison native predators; the brown tree snake eliminated most native forest birds on Guam. ' +
    'Impacts: competition, predation, disease and habitat change; islands and freshwater systems are especially vulnerable. The 2023 IPBES assessment found invasive alien species a major factor in about 60% of recorded global extinctions. ' +
    'Management: prevention (inspection, ballast-water treatment) is cheapest; then early detection and rapid response; eradication is mostly feasible on islands; elsewhere, long-term control. ' +
    'Biological control (introducing a natural enemy) can work but is risky -- the cane toad was itself a biological control introduction.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'envr-ecosystem-structure',
      description: 'The harm runs through ecosystem structure -- a newcomer changes food webs, competition and habitat',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-biodiversity-loss',
      description: 'Invasive species are one of the main direct drivers of biodiversity loss',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-globalization-trade',
      description: 'Global shipping and trade are the main pathways that move species between continents',
    },
  ],
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.5,
    magnitude: Math.sqrt(0.36 + 0.25),
    angle: Math.atan2(0.5, 0.6),
  },
};
