import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const oscillators: RosettaConcept = {
  id: 'elec-oscillators',
  name: 'Oscillators',
  domain: 'electronics',
  description: 'An oscillator is an amplifier whose output is fed back to its own input in phase. By the Barkhausen criterion it sustains a sine wave at the frequency where the loop gain A*beta has magnitude one and zero total phase shift. ' +
    'To start from noise the small-signal loop gain must exceed one, so a stage biased with too little gain stays silent; the amplitude then grows until a nonlinearity, such as transistor limiting or a lamp in a Wien bridge, pulls the loop gain back to exactly one. ' +
    'RC types include the Wien-bridge oscillator, at f = 1/(2*pi*R*C) with an amplifier gain of 3, and the phase-shift oscillator; LC types oscillate near f = 1/(2*pi*sqrt(L*C)), fed back through a capacitive divider (Colpitts) or a tapped inductor (Hartley). ' +
    'A quartz crystal is modeled by the Butterworth-Van Dyke circuit, a series motional R, L and C in parallel with the electrode capacitance C0; its Q of roughly 10^4 to 10^6 gives far better frequency stability, and in the Pierce oscillator it runs just above series resonance, where it looks inductive. ' +
    'Relaxation oscillators, such as the cross-coupled astable multivibrator, switch between two states as capacitors charge. ' +
    'Stability is described by long-term drift and short-term phase noise, and multiplying a frequency by N raises its phase noise by 20*log10(N) dB.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'elec-feedback-stability',
      description: 'The Barkhausen criterion is the instability condition of feedback analysis turned into a design goal: unity loop gain at zero total phase.',
    },
    {
      type: 'dependency',
      targetId: 'elec-passive-component-behavior',
      description: 'LC tanks and crystals set the frequency by resonance at omega_0 = 1/sqrt(LC), and the resonator Q sets how stable that frequency is.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-phase-locked-loop',
      description: 'A PLL locks a tunable oscillator to a stable reference, combining the tuning range of a VCO with the stability of a crystal.',
    },
  ],
  // Position: concrete circuits whose design applies feedback-stability theory
  complexPlanePosition: {
    real: 0.56,
    imaginary: 0.57,
    magnitude: Math.sqrt(0.56 ** 2 + 0.57 ** 2),
    angle: Math.atan2(0.57, 0.56),
  },
};
