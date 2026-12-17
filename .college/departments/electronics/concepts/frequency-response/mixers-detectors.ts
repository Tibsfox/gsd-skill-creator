import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const mixersDetectors: RosettaConcept = {
  id: 'elec-mixers-detectors',
  name: 'Mixers & Detectors',
  domain: 'electronics',
  description:
    'A mixer multiplies an input signal by a local-oscillator (LO) wave; since cos(a)*cos(b) = [cos(a - b) + cos(a + b)]/2, the product contains the sum and difference frequencies, and the superheterodyne receiver keeps the difference, a fixed intermediate frequency (IF) that is easier to filter and amplify. ' +
    'Any nonlinear device can mix: a diode or other square-law element driven by signal plus LO produces a term in (v_s + v_LO)^2, which contains the product 2*v_s*v_LO. ' +
    'A passive diode mixer has conversion loss, not gain; as a receiver\'s first stage that loss adds directly to the noise figure, multiplying the noise of the IF stages behind it. ' +
    'An envelope (peak) detector, a diode charging an RC filter whose time constant is long compared with the carrier period but short compared with the modulation, follows the amplitude envelope. ' +
    'A square-law detector, a diode at low signal level or a thermal sensor, gives an output proportional to input power, as in radiometers and RF power meters. ' +
    'A synchronous (phase-sensitive) detector multiplies the signal by a reference coherent with it and low-pass filters the product, keeping only the component at the reference frequency and phase; lock-in amplifiers and chopper-modulated measurements such as the Dicke radiometer use it to recover small signals buried in noise.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'elec-signal-ac-analysis',
      description: 'Sum and difference frequencies are read from the frequency-domain picture of sinusoids, and the IF and post-detection filters are ordinary frequency-response problems.',
    },
    {
      type: 'dependency',
      targetId: 'elec-diode-rectification',
      description: 'Diode mixers and envelope detectors rely on the diode\'s exponential I-V curve and its one-way conduction.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-noise-figure',
      description: 'A mixer\'s conversion loss enters the Friis cascade as a stage with gain below one, multiplying the noise contribution of every stage after it.',
    },
    {
      type: 'cross-reference',
      targetId: 'elec-phase-locked-loop',
      description: 'The phase detector of an analog phase-locked loop is often a mixer used as a synchronous detector, whose low-passed output measures the phase difference.',
    },
  ],
  // Position: standard receiver building blocks, intermediate in the frequency-domain sequence
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.46,
    magnitude: Math.sqrt(0.55 ** 2 + 0.46 ** 2),
    angle: Math.atan2(0.46, 0.55),
  },
};
