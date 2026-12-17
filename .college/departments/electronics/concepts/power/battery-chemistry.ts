import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const batteryChemistry: RosettaConcept = {
  id: 'elec-battery-chemistry',
  name: 'Electrochemical Cells: Batteries & Fuel Cells',
  domain: 'electronics',
  description:
    'An electrochemical cell turns the free energy of a redox reaction into electrical work: oxidation at the anode releases electrons that flow through the external circuit to the cathode, where reduction takes them up, while ions carry the charge through the electrolyte. ' +
    'The open-circuit EMF follows from the reaction\'s free-energy change, E = -deltaG/(nF), so the chemistry fixes the cell voltage, usually quoted as a nominal working value a little below the open-circuit EMF: about 2.0 V for lead-acid, 1.2 V for nickel-cadmium, 1.5 V for silver-zinc, 3.6-3.7 V for lithium-ion, and 1.23 V in theory for a hydrogen-oxygen fuel cell, which is fed its reactants continuously instead of storing them. ' +
    'The chemistry also sets energy density, pulse-current capability (high for silver-zinc) and cycle life. ' +
    'Electrically a cell is an EMF E in series with an internal resistance R_int, so the terminal voltage V = E - I*R_int sags under load, and a series stack adds both the EMFs and the resistances. ' +
    'Capacity in ampere-hours, together with the allowed depth of discharge, sets how long a battery can carry or buffer a load; deeper discharge shortens cycle life. ' +
    'A polarization curve of terminal voltage against current shows three losses: activation loss, rising logarithmically with current (the Tafel relation) at low current; ohmic loss, linear through the middle region; and mass-transport (concentration) loss, which pulls the voltage down steeply near the limiting current.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'chem-oxidation-reduction',
      description: 'The cell EMF comes from a redox couple, with oxidation at the anode and reduction at the cathode kept apart so the electrons must pass through the load.',
    },
    {
      type: 'dependency',
      targetId: 'elec-ohms-law-fundamentals',
      description: 'The internal-resistance model is Ohm\'s law in series with the EMF, giving the terminal voltage V = E - I*R_int and the I^2*R_int heating.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-solar-cell-iv-curve',
      description: 'On a solar-powered bus the battery carries the load through darkness and recharges from the array, with blocking diodes stopping discharge through dark cells.',
    },
  ],
  // Position: a concrete power source, foundational for the power-chain concepts in this folder
  complexPlanePosition: {
    real: 0.64,
    imaginary: 0.38,
    magnitude: Math.sqrt(0.64 ** 2 + 0.38 ** 2),
    angle: Math.atan2(0.38, 0.64),
  },
};
