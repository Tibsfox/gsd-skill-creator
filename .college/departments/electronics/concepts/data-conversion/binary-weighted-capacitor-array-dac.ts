import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const binaryWeightedCapacitorArrayDac: RosettaConcept = {
  id: 'elec-binary-weighted-capacitor-array-dac',
  name: 'Capacitor-Array DACs & Sample-and-Hold',
  domain: 'electronics',
  description:
    'A sample-and-hold (S/H) circuit tracks its input and then, on command, holds the value on a capacitor while a converter digitizes it; a high-impedance buffer such as a JFET or MOSFET source follower reads the capacitor without draining it. ' +
    'In hold, leakage current discharges the capacitor at a droop rate dV/dt = I_leak/C_hold, which must stay well under one LSB over the conversion time. ' +
    'Acquisition time (to settle to the input within the error band), pedestal error (charge injected by the switch as it opens) and aperture uncertainty (jitter in the sampling instant) also limit accuracy, and a larger C_hold trades slower acquisition for less droop and pedestal. ' +
    'A binary-weighted capacitor array, C, 2C, 4C ... 2^(N-1)*C plus a terminating C, forms a charge-redistribution DAC: switching a bit\'s capacitor between the reference and ground moves charge in proportion to its share of the total capacitance. ' +
    'It is the core of the successive-approximation (SAR) ADC, which decides one bit per clock cycle, and the array often doubles as the sampling capacitor. ' +
    'Capacitor mismatch sets the differential and integral nonlinearity (DNL, INL), worst at the major-carry transition where the MSB turns on and all lower bits turn off. ' +
    'Every code is a fraction of V_REF, so the conversion can be no more accurate than its reference voltage.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'elec-data-conversion-dsp',
      description: 'Implements the SAR architecture listed there and offers a capacitive alternative to the R-2R ladder DAC.',
    },
    {
      type: 'dependency',
      targetId: 'elec-passive-component-behavior',
      description: 'Charge redistribution follows Q = CV, and hold-capacitor droop is a capacitor discharging at I/C.',
    },
    {
      type: 'dependency',
      targetId: 'elec-transistor-amplifiers',
      description: 'The hold buffer is a follower stage whose very high FET input impedance keeps leakage, and so droop, small.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-bandgap-voltage-reference',
      description: 'Every output code is a fraction of V_REF, and a bandgap reference is the usual way to keep that reference stable over temperature.',
    },
  ],
  // Position: concrete converter circuitry, intermediate in the data-conversion sequence
  complexPlanePosition: {
    real: 0.56,
    imaginary: 0.54,
    magnitude: Math.sqrt(0.56 ** 2 + 0.54 ** 2),
    angle: Math.atan2(0.54, 0.56),
  },
};
