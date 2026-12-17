import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const schmittTriggerHysteresis: RosettaConcept = {
  id: 'elec-schmitt-trigger-hysteresis',
  name: 'Comparators & Schmitt-Trigger Hysteresis',
  domain: 'electronics',
  description: 'A comparator is a high-gain differential stage run without negative feedback, so its output saturates at one logic level when V+ > V- and at the other when V+ < V-. ' +
    'With a fixed reference it serves as a level detector, as a zero-crossing detector when the reference is ground, or as a pulse-height discriminator that counts only pulses whose peak exceeds the threshold. ' +
    'Its resolution is limited by input offset voltage, which comes mostly from mismatch in the input differential pair and drifts with temperature, so a converter needs offset below one LSB across its temperature range; by the overdrive needed to switch quickly; and by propagation delay, which grows as overdrive shrinks. ' +
    'A slow, noisy input near the threshold makes a plain comparator chatter. The Schmitt trigger cures this with positive feedback: a resistor divider from the output to the non-inverting input shifts the threshold with the output state, giving an upper threshold V_TH and a lower threshold V_TL. ' +
    'For an inverting Schmitt trigger whose output swings between +V_sat and -V_sat with feedback fraction beta = R1/(R1 + R2), the thresholds are +beta*V_sat and -beta*V_sat, a hysteresis width of 2*beta*V_sat. ' +
    'Noise smaller than this band cannot cause repeated transitions; the price is that a signal must cross both thresholds to switch the output.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'elec-opamp-configurations',
      description: 'A comparator is an op-amp-like stage run open-loop, and the Schmitt trigger closes the loop with positive rather than negative feedback.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-differential-pair',
      description: 'The comparator input stage is a differential pair, so device mismatch there sets the input offset voltage and its temperature drift.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-data-conversion-dsp',
      description: 'A successive-approximation ADC decides every bit with one comparator, so comparator offset shifts every code and the overdrive it can resolve in each bit time limits the converter resolution.',
    },
  ],
  // Position: concrete switching circuit built on op-amp configurations
  complexPlanePosition: {
    real: 0.62,
    imaginary: 0.47,
    magnitude: Math.sqrt(0.62 ** 2 + 0.47 ** 2),
    angle: Math.atan2(0.47, 0.62),
  },
};
