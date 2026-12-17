import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const transimpedanceAmplifier: RosettaConcept = {
  id: 'elec-transimpedance-amplifier',
  name: 'Transimpedance, Electrometer & Logarithmic Amplifiers',
  domain: 'electronics',
  description: 'Photodiodes, photoconductors, vidicon targets and photomultiplier tubes act as current sources proportional to light; in a photomultiplier a chain of dynodes, each releasing several secondary electrons per incident electron, multiplies the cathode photocurrent, often by a million or more. ' +
    'Such a current can be read as the voltage across a load resistor, which trades gain against bandwidth because the resistor also charges the source capacitance, or with a transimpedance amplifier (TIA): an op-amp whose feedback resistor R_F carries the input current away from the virtual-ground summing node, giving V_out = -I_in*R_F. ' +
    'A capacitor C_F across R_F sets a pole at f = 1/(2*pi*R_F*C_F), above which the transimpedance falls as 1/(2*pi*f*C_F), and it restores the phase margin that the input capacitance takes from the loop. ' +
    'Electrometer amplifiers extend this to femtoampere currents with gigaohm feedback resistors and input bias currents below the signal, and surround the input with a guard ring driven by a buffer to the input potential, so no voltage appears across the insulation and no surface leakage flows. ' +
    'A diode or transistor junction in the feedback path instead gives a logarithmic amplifier, V_out = -V_T*ln(I_in/I_S), which compresses many decades of current into a small range at about 60 mV per decade at room temperature and drifts with temperature through V_T and I_S.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'elec-opamp-configurations',
      description: 'The TIA is the inverting op-amp configuration with the input resistor removed, so input current flowing into the virtual ground gives V_out = -I_in*R_F.',
    },
    {
      type: 'dependency',
      targetId: 'elec-diode-rectification',
      description: 'The logarithmic amplifier inverts the exponential Shockley diode law, turning a junction in the feedback path into a log converter.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-feedback-stability',
      description: 'Photodiode capacitance adds a pole inside the feedback loop; the capacitor across R_F restores phase margin in the same way as lead compensation.',
    },
  ],
  // Position: concrete sensor front-end built on op-amp configurations
  complexPlanePosition: {
    real: 0.58,
    imaginary: 0.50,
    magnitude: Math.sqrt(0.58 ** 2 + 0.50 ** 2),
    angle: Math.atan2(0.50, 0.58),
  },
};
