import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const recyclingEndOfLife: RosettaConcept = {
  id: 'mfab-recycling-end-of-life',
  name: 'Recycling & End of Life',
  domain: 'materials',
  description:
    'At the end of its service a product can be reused, remanufactured, recycled, burned for energy recovery or sent to landfill, and how well recycling works depends on the material. ' +
    'Metals can be remelted again and again with little loss of properties: steel is separated magnetically and aluminium by eddy-current separators, but alloying elements and contaminants, such as copper in steel scrap, build up and are hard to remove. ' +
    'Glass remelts indefinitely if sorted by colour; paper fibres shorten with each pass, so paper can be recycled only a limited number of times. ' +
    'Thermoplastics can be remelted, but their chains break with each heat cycle and different polymers do not mix, so sorting by resin type matters; thermosets and fibre composites cannot be remelted; most are landfilled or burned, and recycling usually grinds them into filler. ' +
    'Downcycling turns material into a lower-grade product, such as mixed plastics into park benches or alloyed scrap into castings, while upcycling raises its value. ' +
    'Biodegradation is breakdown by microorganisms into carbon dioxide, water and biomass; compostable plastics such as PLA break down in industrial composting but only slowly in soil or the sea. ' +
    'Design for disassembly helps every route: screws or snap fits instead of adhesives, single-material parts, marked polymers and no hazardous additives.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'mfab-polymers',
      description: 'Whether a plastic can be recycled starts with its class: thermoplastics remelt and can be reprocessed, while thermosets cure irreversibly and cannot.',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-circular-economy',
      description: 'Recycling is one circular-economy strategy; this concept looks at how well each material survives it and what happens when it cannot.',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-pollution',
      description: 'Material that escapes collection becomes pollution, and plastics that fragment instead of biodegrading become microplastics.',
    },
  ],
  // Position: material-by-material judgement building on circular-economy strategy
  complexPlanePosition: {
    real: 0.45,
    imaginary: 0.7,
    magnitude: Math.sqrt(0.45 ** 2 + 0.7 ** 2),
    angle: Math.atan2(0.7, 0.45),
  },
};
