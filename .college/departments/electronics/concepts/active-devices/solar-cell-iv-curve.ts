import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const solarCellIvCurve: RosettaConcept = {
  id: 'elec-solar-cell-iv-curve',
  name: 'Solar Cells: I-V Curve & Maximum Power Point',
  domain: 'electronics',
  description:
    'A solar cell is a large-area p-n junction in which absorbed photons with energy above the band gap create electron-hole pairs that the junction field separates, producing a photocurrent I_L. ' +
    'Electrically the cell is a current source shunted by a diode, I = I_L - I_0*(exp(V/(n*V_T)) - 1), with series and shunt resistances added in a fuller model. ' +
    'The I-V curve therefore stays near the short-circuit current I_SC over most of the voltage range, bends at a knee and falls to zero at the open-circuit voltage V_OC, about 0.6 V for silicon. ' +
    'Power P = V*I is zero at both ends and peaks at the maximum power point near the knee, typically around 75-80 % of V_OC for silicon; the fill factor FF = P_max/(V_OC*I_SC) measures how square the curve is. ' +
    'I_SC is proportional to illumination, while V_OC rises only logarithmically with it and falls with temperature, by about 2 mV per degree C for a silicon cell. ' +
    'Cells are wired in series strings to raise voltage and in parallel to raise current. ' +
    'A blocking diode in each string stops a battery or bus from discharging back through dark cells, and a bypass diode carries the string current around a shaded cell, which would otherwise be reverse biased and overheat as a hot spot.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'elec-diode-rectification',
      description: 'The dark cell is a diode obeying the Shockley equation; illumination adds a photocurrent that shifts the curve into the power-producing quadrant.',
    },
    {
      type: 'dependency',
      targetId: 'elec-semiconductor-physics',
      description: 'Photogeneration depends on the band gap and on the built-in field of the depletion region, which separates the electrons and holes.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-shunt-regulator-topology',
      description: 'Because an array is nearly a current source, a shunt regulator can hold the bus voltage by diverting whatever array current the load does not use.',
    },
  ],
  // Position: a concrete device characteristic, at the level of the diode and junction basics
  complexPlanePosition: {
    real: 0.76,
    imaginary: 0.34,
    magnitude: Math.sqrt(0.76 ** 2 + 0.34 ** 2),
    angle: Math.atan2(0.34, 0.76),
  },
};
