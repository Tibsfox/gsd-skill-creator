/**
 * Mixer-First Receiver Frequency Translation -- electronics concept (August-2026 arXiv scan, frequency-response wing).
 *
 * Source: arXiv:2608.22647 (2026).
 *
 * @module departments/electronics/concepts/frequency-response/mixer-first-receiver-frequency-translation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 93 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const mixerFirstReceiverFrequencyTranslation: RosettaConcept = {
  id: "elec-mixer-first-receiver-frequency-translation",
  name: "Mixer-First Receiver Frequency Translation",
  domain: 'electronics',
  description:
    "A mixer-first receiver connects the antenna directly to a passive switching mixer, with no low-noise amplifier ahead, and relies on that mixer being transparent in both directions. The switches, clocked in multiple phases at the local-oscillator frequency f_LO, convert RF current to baseband and present the baseband impedance at the RF port around f_LO: to first order Z_in(f_LO + df) = R_sw + k*Z_BB(df), with switch resistance R_sw and constant k. A baseband capacitor appears at RF as a band-pass response whose center follows the clock, and a blocker far from f_LO sees little more than R_sw. The cost is noise: no gain precedes the switches. A design paper for Frequency Range 3 (7.125-24.25 GHz) gives as a central insight that this frequency-translational property allows selectivity, linearization, and noise cancellation to be implemented partly at baseband and translated to RF, shifting the dominant design constraints to mixer parasitics, baseband circuit robustness, and multi-phase clock generation (arXiv 2608.22647, 2026). Distinct from the superheterodyne receiver concept, which puts a low-noise amplifier first and gets selectivity from a fixed IF strip, this concept translates a baseband response to RF for tunable selectivity. The same property underlies N-path filters and tunable front ends.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "elc-1.16-doppler-microwave-receiver",
      description: "The superheterodyne there puts a low-noise parametric amplifier first and sets its noise bandwidth at the IF, while the mixer-first receiver omits the amplifier and obtains tunable selectivity by translating a baseband impedance to RF.",
    },
    {
      type: "analogy",
      targetId: "elec-chopper-stabilization-offset-flicker-noise",
      description: "Both use switches to move a response between frequency bands: chopping translates the signal away from amplifier offset and 1/f noise, while the mixer-first front end translates a baseband filter response up to the RF port.",
    },
    {
      type: "cross-reference",
      targetId: "elec-haus-adler-noise-measure",
      description: "The Friis cascade formula discussed there explains the main cost of omitting the low-noise amplifier: with no gain ahead of them, the mixer switches and baseband stages contribute their noise undivided.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
