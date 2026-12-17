import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const instrumentationAmplifier: RosettaConcept = {
  id: 'elec-instrumentation-amplifier',
  name: 'Instrumentation Amplifiers & Bridge and Shunt Sensing',
  domain: 'electronics',
  description:
    'An instrumentation amplifier (in-amp) amplifies the small difference between two inputs while rejecting the voltage they share, with very high input impedance and a high common-mode rejection ratio (CMRR). ' +
    'In the classic three-op-amp form, two non-inverting op-amps buffer the inputs and share one gain resistor R_G between their inverting inputs, so the differential gain is G = 1 + 2R/R_G while a common-mode voltage passes through at unity gain. ' +
    'A difference amplifier then subtracts the two outputs; its four resistors must match closely, because any mismatch turns common-mode voltage into a false differential output, so their matching sets the CMRR. ' +
    'Monolithic in-amps trim these resistors and set the gain with one external resistor, for example G = 1 + 49.4 kohm/R_G for the AD620. ' +
    'Input-referred offset and noise are multiplied by G along with the signal, so the noise budget is set at the input stage. ' +
    'It is the standard front end for a Wheatstone bridge, such as a strain-gauge bridge whose millivolt output sits on half the excitation voltage. ' +
    'For current sensing it reads the drop across a small shunt: a low-side shunt between load and ground keeps both sense nodes near ground and the common-mode demand small, while a high-side shunt sits near the supply and needs an amplifier whose common-mode range reaches that rail.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'elec-opamp-configurations',
      description: 'Builds on the non-inverting and difference-amplifier configurations, whose virtual-short analysis gives the in-amp gain G = 1 + 2R/R_G.',
    },
    {
      type: 'dependency',
      targetId: 'elec-sensor-actuator-systems',
      description: 'Its standard signal source is the Wheatstone bridge described there, whose small unbalance voltage rides on a large common-mode level.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-differential-pair',
      description: 'Each op-amp input is a differential pair, and the pair\'s matching and common-mode rejection are the transistor-level form of the in-amp\'s CMRR.',
    },
  ],
  // Position: a standard concrete analog circuit, intermediate in the power and sensing sequence
  complexPlanePosition: {
    real: 0.62,
    imaginary: 0.42,
    magnitude: Math.sqrt(0.62 ** 2 + 0.42 ** 2),
    angle: Math.atan2(0.42, 0.62),
  },
};
