import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const saturatingCoreMagnetics: RosettaConcept = {
  id: 'elec-saturating-core-magnetics',
  name: 'Magnetic Cores, Saturation & Transformers',
  domain: 'electronics',
  description:
    'A ferromagnetic core concentrates magnetic flux, multiplying a winding\'s inductance by its relative permeability: L = mu*N^2*A/l for core area A and magnetic path length l. ' +
    'Its B-H curve shows hysteresis, a loop whose area is the energy lost per cycle, and saturation: above the saturation flux density B_sat the permeability collapses toward that of air, the inductance falls sharply and the winding current rises steeply. ' +
    'By Faraday\'s law V = N*dPhi/dt, the core flux is set by the applied volt-seconds rather than by the current, so a winding driven at voltage V saturates the core once V*t exceeds N*A*deltaB, where deltaB is the available flux swing. ' +
    'This is how the Royer self-oscillating inverter switches: when the core saturates the base drive collapses and the transistors swap. ' +
    'It is also why a transformer winding must keep volt-second balance, equal and opposite volt-seconds each cycle, or the core walks into saturation. ' +
    'An ideal transformer scales voltage by its turns ratio N2/N1 and current by the inverse; a real one adds magnetizing inductance, core loss from hysteresis and eddy currents, and leakage inductance from flux that links only one winding. ' +
    'In switching circuits the leakage inductance rings with stray capacitance at each transition, producing voltage spikes and electromagnetic interference that snubbers and shielding must contain.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'phys-electromagnetic-induction',
      description: 'Faraday\'s law ties winding voltage to the rate of change of core flux, which makes volt-seconds the quantity that drives a core into saturation.',
    },
    {
      type: 'dependency',
      targetId: 'phys-magnetic-fields',
      description: 'Hysteresis and saturation describe how a ferromagnet\'s domains respond to the field produced by the winding current.',
    },
    {
      type: 'dependency',
      targetId: 'elec-passive-component-behavior',
      description: 'Starts from the ideal inductor, V = L*di/dt, and shows how a core raises L until saturation makes it collapse.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-oscillators',
      description: 'A saturable-core inverter is a relaxation oscillator whose half-period ends when the core saturates, unlike a linear oscillator held at the Barkhausen condition.',
    },
  ],
  // Position: concrete component physics applied to switching circuits, intermediate level
  complexPlanePosition: {
    real: 0.62,
    imaginary: 0.42,
    magnitude: Math.sqrt(0.62 ** 2 + 0.42 ** 2),
    angle: Math.atan2(0.42, 0.62),
  },
};
