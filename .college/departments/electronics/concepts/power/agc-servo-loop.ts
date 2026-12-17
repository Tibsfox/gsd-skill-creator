import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const agcServoLoop: RosettaConcept = {
  id: 'elec-agc-servo-loop',
  name: 'Automatic Gain Control & Variable-Gain Amplifiers',
  domain: 'electronics',
  description: 'Automatic gain control (AGC) holds the envelope of a signal near a reference level while the input level changes over a wide range, as with a fading radio carrier or a camera viewing scenes of different brightness. ' +
    'The loop runs from a variable-gain amplifier (VGA) to an envelope or peak detector, then to an error amplifier that compares the detected level with the reference, then through a loop-filter integrator whose output is the control voltage that sets the VGA gain; the integrator drives the steady-state envelope error toward zero. ' +
    'Gain can be varied by steering the collector current of a bipolar stage, whose transconductance g_m = I_C/V_T, and with it the gain -g_m*R_C, follows the bias current, or with a voltage-controlled attenuator. ' +
    'A peak detector charges its hold capacitor quickly through a diode and discharges it slowly through a resistor, giving a short attack and a long release time constant. ' +
    'These and the loop time constant must be slower than the wanted modulation, which the AGC would otherwise strip off, yet faster than the fading or drift being corrected, and the loop\'s stability and settling follow ordinary feedback analysis. ' +
    'When amplitude carries no information, as in an FM IF strip, a limiting amplifier replaces AGC and clips the signal to a constant output amplitude.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'elec-feedback-stability',
      description: 'An AGC loop is a feedback loop around the gain-control path, so its loop gain, phase margin and settling follow ordinary feedback stability analysis.',
    },
    {
      type: 'dependency',
      targetId: 'elec-transistor-amplifiers',
      description: 'A bipolar stage\'s transconductance g_m = I_C/V_T makes its gain proportional to collector current, which is how many VGAs are controlled.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-mixers-detectors',
      description: 'The envelope or peak detector that measures the signal level is the same diode detector used to demodulate AM.',
    },
  ],
  // Position: a closed control loop, one step above basic feedback stability
  complexPlanePosition: {
    real: 0.50,
    imaginary: 0.58,
    magnitude: Math.sqrt(0.50 ** 2 + 0.58 ** 2),
    angle: Math.atan2(0.58, 0.50),
  },
};
