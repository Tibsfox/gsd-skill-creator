import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const millerEffect: RosettaConcept = {
  id: 'elec-miller-effect',
  name: 'Amplifier Frequency Response & the Miller Effect',
  domain: 'electronics',
  description:
    'At high frequency a transistor amplifier\'s gain falls because device and stray capacitances must be charged through the circuit\'s resistances, each RC product setting a pole. ' +
    'In a common-emitter stage the collector-base capacitance C_mu links the input to an output that swings A_v times as far in the opposite direction, so by Miller\'s theorem the input sees it multiplied: C_in = C_pi + C_mu*(1 + |A_v|). ' +
    'This Miller capacitance, with the source resistance, often sets the dominant pole, so more gain buys less bandwidth. ' +
    'A cascode suppresses it by loading the gain transistor with the low input impedance (about 1/g_m) of a common-base stage: the gain transistor\'s own voltage gain falls to about one, its Miller capacitance to about 2*C_mu, and the full gain appears at the common-base collector. ' +
    'Common-base and emitter-follower stages avoid the effect because no inverting gain spans the capacitance, and broadband topologies such as the Cherry-Hooper amplifier, a transconductance stage driving a shunt-feedback transimpedance stage, extend bandwidth with local feedback that lowers node impedances. ' +
    'In a multistage amplifier the overall gain is the product of the stage gains, while bandwidth shrinks as stages are added: n identical single-pole stages have bandwidth f_1*sqrt(2^(1/n) - 1). ' +
    'Op-amps use Miller multiplication on purpose, letting a small capacitor set the dominant compensation pole.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'elec-transistor-amplifiers',
      description: 'Starts from the common-emitter gain A_v = -g_m*R_C, whose magnitude multiplies the collector-base capacitance seen at the input.',
    },
    {
      type: 'dependency',
      targetId: 'elec-signal-ac-analysis',
      description: 'Each capacitance forms an RC pole read on a Bode plot as a -3 dB corner, and the Miller capacitance usually sets the lowest one.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-feedback-stability',
      description: 'Dominant-pole compensation uses Miller multiplication on purpose, so a small capacitor sets the low-frequency pole that secures phase margin.',
    },
  ],
  // Position: a concrete circuit effect that extends transistor amplifiers into the frequency domain
  complexPlanePosition: {
    real: 0.66,
    imaginary: 0.40,
    magnitude: Math.sqrt(0.66 ** 2 + 0.40 ** 2),
    angle: Math.atan2(0.40, 0.66),
  },
};
