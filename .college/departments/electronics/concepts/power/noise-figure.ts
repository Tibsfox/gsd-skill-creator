import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const noiseFigure: RosettaConcept = {
  id: 'elec-noise-figure',
  name: 'Noise Figure, Noise Bandwidth & the Friis Cascade',
  domain: 'electronics',
  description: 'A resistor at absolute temperature T can deliver thermal (Johnson-Nyquist) noise power kTB to a matched load, where k is Boltzmann\'s constant; at T_0 = 290 K this is -174 dBm per hertz. ' +
    'B is the noise-equivalent bandwidth: the width of an ideal rectangular filter with the same peak gain that passes the same noise power, the integral of |H(f)|^2 over positive frequencies divided by |H_max|^2. ' +
    'It exceeds the -3 dB bandwidth by a shape-dependent factor, pi/2 for a single RC pole and less for cascades of tuned stages, and the noise bandwidth of a closed loop such as a phase-locked loop is found the same way. ' +
    'Noise factor F is the input signal-to-noise ratio divided by the output one with the source at T_0; noise figure is 10*log10(F) dB, and the equivalent noise temperature is T_e = (F - 1)*T_0. ' +
    'For stages in cascade the Friis formula F_total = F1 + (F2 - 1)/G1 + (F3 - 1)/(G1*G2) + ..., or in temperature form T_e = T1 + T2/G1 + T3/(G1*G2) + ..., shows that a high-gain, low-noise first stage dominates. ' +
    'A lossy first element, such as a cable or a passive mixer with loss L, has F = L at T_0 and multiplies the noise factor of everything after it by L.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'elec-signal-ac-analysis',
      description: 'Noise-equivalent bandwidth integrates the squared magnitude of a frequency response, so it builds on the gain-versus-frequency picture of AC analysis.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-haus-adler-noise-measure',
      description: 'The Haus-Adler noise measure refines the Friis cascade into a rule for which of two amplifier stages should come first.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-friis-transmission',
      description: 'The receiver noise power k*T_sys*B that a link budget compares with the received signal comes from the system noise temperature found here.',
    },
  ],
  // Position: abstract system-level noise accounting across a receiver chain
  complexPlanePosition: {
    real: 0.48,
    imaginary: 0.54,
    magnitude: Math.sqrt(0.48 ** 2 + 0.54 ** 2),
    angle: Math.atan2(0.54, 0.48),
  },
};
