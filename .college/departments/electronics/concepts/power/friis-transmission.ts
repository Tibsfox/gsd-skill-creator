import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const friisTransmission: RosettaConcept = {
  id: 'elec-friis-transmission',
  name: 'Link Budgets: Friis Transmission & Radar Equations',
  domain: 'electronics',
  description: 'The Friis transmission equation, published by Harald Friis in 1946, gives the power received over a free-space link between antennas a distance R apart: P_r = P_t*G_t*G_r*(lambda/(4*pi*R))^2, where G_t and G_r are the antenna gains and lambda the wavelength. ' +
    'The factor (4*pi*R/lambda)^2 is the free-space path loss, which grows by 6 dB for every doubling of distance. ' +
    'A link budget writes the equation in decibels, adding transmit power and antenna gains and subtracting path loss and the losses of cables, pointing, polarization and atmosphere. ' +
    'The result is compared with the receiver noise power k*T_sys*B, set by the system noise temperature and the noise bandwidth, to give the signal-to-noise ratio, and the excess over the SNR the demodulator needs is the link margin. ' +
    'A monostatic radar suffers the spreading loss twice, out to the target and back, and the target re-radiates in proportion to its radar cross-section sigma, so P_r = P_t*G^2*lambda^2*sigma/((4*pi)^3*R^4); halving the range raises the received power by 12 dB. ' +
    'Coherently integrating N pulses, or dwelling longer on a continuous-wave return, narrows the effective noise bandwidth and raises SNR in proportion to the integration time; this processing gain trades measurement time for range or sensitivity.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'phys-electromagnetic-spectrum',
      description: 'Free-space path loss depends on the wavelength lambda = c/f, so a link budget builds on how frequency and wavelength relate across the spectrum.',
    },
    {
      type: 'dependency',
      targetId: 'elec-signal-ac-analysis',
      description: 'Link budgets are kept in decibels, the logarithmic power ratios first used for gain and attenuation in AC analysis.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-noise-figure',
      description: 'The noise floor k*T_sys*B against which received power is compared comes from the antenna noise temperature plus the receiver\'s cascaded noise temperature.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-modulation-energy-crossover-distance',
      description: 'Radio energy per bit grows with the same free-space path loss, which rises with both distance and carrier frequency.',
    },
  ],
  // Position: system-level radio and radar budgeting resting on wave physics
  complexPlanePosition: {
    real: 0.52,
    imaginary: 0.56,
    magnitude: Math.sqrt(0.52 ** 2 + 0.56 ** 2),
    angle: Math.atan2(0.56, 0.52),
  },
};
