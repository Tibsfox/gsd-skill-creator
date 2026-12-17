import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const shuntRegulatorTopology: RosettaConcept = {
  id: 'elec-shunt-regulator-topology',
  name: 'Shunt Regulators, Zener References & Supply Rejection',
  domain: 'electronics',
  description: 'A shunt regulator holds a node voltage by diverting surplus current through an element in parallel with the load (a Zener diode, or a transistor driven by an error amplifier), whereas a series regulator drops the surplus voltage across a pass element in line with it. ' +
    'In the simplest form a Zener diode is fed through a series resistor R, sized to keep the Zener above its knee current I_ZK at minimum input and maximum load: R = (V_in,min - V_Z)/(I_L,max + I_ZK). ' +
    'Above the knee the Zener acts as a source V_Z in series with its dynamic resistance r_z, so V_out = V_Z + r_z*(I_Z - I_ZT) around the test current I_ZT, and line regulation is r_z/(R + r_z), about r_z/R. ' +
    'Zener (tunneling) breakdown has a negative temperature coefficient and avalanche breakdown a positive one, so diodes near 5-6 V drift least. ' +
    'Power-supply rejection generalizes line regulation to any regulated, reference or bias node: the fraction of a supply change that reaches the node, usually stated as a rejection ratio (PSRR) in decibels. ' +
    'A shunt regulator draws nearly constant input current, so it wastes power at light load, but a shunt element that fails open lets the output rise toward the source voltage, while a series pass element that fails open cuts the load off.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'elec-diode-rectification',
      description: 'The regulator relies on Zener reverse breakdown, where the diode holds V_Z nearly constant while its current changes over a wide range.',
    },
    {
      type: 'dependency',
      targetId: 'elec-power-supply-design',
      description: 'It adds the shunt topology beside the series linear and switching regulators of supply design, with its own efficiency and failure-mode trade-offs.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-bandgap-voltage-reference',
      description: 'A bandgap reference is the integrated alternative to a Zener reference, cancelling opposite junction drifts to give a low temperature coefficient near 1.2 V.',
    },
  ],
  // Position: concrete regulator circuit, slightly beyond basic power-supply design
  complexPlanePosition: {
    real: 0.64,
    imaginary: 0.44,
    magnitude: Math.sqrt(0.64 ** 2 + 0.44 ** 2),
    angle: Math.atan2(0.44, 0.64),
  },
};
