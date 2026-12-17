import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const embodiedEnergy: RosettaConcept = {
  id: 'mfab-embodied-energy',
  name: 'Embodied Energy',
  domain: 'materials',
  description:
    'Embodied energy is the total primary energy used to make a material or product: extracting ore or feedstock, refining, processing, transport and manufacture, usually given in megajoules per kilogram (MJ/kg). ' +
    'The boundary must be stated: cradle-to-gate counts energy up to the factory gate, while cradle-to-grave adds use and disposal. ' +
    'Embodied carbon, in kilograms of CO2-equivalent per kilogram, follows embodied energy closely but also depends on the fuel mix and on process emissions, such as the CO2 released chemically when limestone is calcined to make cement. ' +
    'Values differ by orders of magnitude: inventories such as the University of Bath Inventory of Carbon and Energy put concrete near 1 MJ/kg, steel in the tens and primary aluminium near 200, because aluminium is smelted electrolytically from alumina. ' +
    'Recycled metal needs only remelting, so recycled aluminium takes roughly 5-12% of the energy of primary metal. ' +
    'Comparisons must be made per unit of function, since a low-energy material used in large mass can embody more in total. ' +
    'For products that use energy, such as cars, embodied energy is often small next to operation; as buildings and devices become more efficient in use, embodied energy becomes a larger share of their lifetime total.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'tech-energy-conversion',
      description: 'Embodied energy adds up the energy converted, with losses, at every extraction and processing step a material passes through.',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-lca-lifecycle',
      description: 'Embodied energy is one indicator reported in a life cycle assessment, covering the production stages that a cradle-to-gate study counts.',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-recycling-end-of-life',
      description: 'Recycling skips most of primary production, which is why recycled metal embodies far less energy than virgin metal.',
    },
  ],
  // Position: quantitative accounting concept that feeds life cycle assessment
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.55 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.55),
  },
};
