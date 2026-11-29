/**
 * Time-Interleaved ADC Timing Skew -- electronics concept (October-2026 arXiv, data-conversion wing).
 *
 * Source: arXiv:2610.25974 (2026).
 *
 * @module departments/electronics/concepts/data-conversion/time-interleaved-adc-timing-skew
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 108 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const timeInterleavedAdcTimingSkew: RosettaConcept = {
  id: "elec-time-interleaved-adc-timing-skew",
  name: "Time-Interleaved ADC Timing Skew",
  domain: 'electronics',
  description:
    "A time-interleaved ADC (TI-ADC) multiplies sample rate by rotating through M converter channels, each sampling at fs/M on a phase staggered by 1/fs, so the merged stream equals one converter at fs if the channels match. A channel sampling dt off its ideal instant errs by about dt times the input slope, which for a sine of amplitude A at f_in peaks at 2*pi*f_in*A*dt and so grows with input frequency; repeating every M samples, the error appears as images at k*fs/M +/- f_in. For a stationary input, correlation depends only on sample spacing, so skew shows up as unequal correlations between neighbouring channels. A recent article (arXiv 2610.25974, 2026) proposes a background estimation technique for two-channel TI-ADCs that overcomes the limitations of many existing correlation-based methods, whose resource-heavy derivative filters restrict input bandwidth: it derives closed-form timing-skew expressions using adjacent-channel cross-correlation combined with single-channel auto-correlation for sinusoidal inputs, and adjacent-channel cross-correlation for Wide-Sense Stationary (WSS) inputs, specifically bandpass-filtered wideband noise and OFDM signals; comprehensive simulations validate the analytical models. Distinct from SAR calibration drift, which corrects one converter's gain and offset from a reference strip inserted in the data stream, this concept covers sampling-instant mismatch between parallel channels, estimated from the signal's own statistics. Time-interleaved converters serve oscilloscopes, wireline receivers and direct-sampling radios.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "elc-1.55-sar-adc-multi-orbit-calibration-drift",
      description: "Both close a converter's drift budget with a calibration loop, not tighter parts; SAR calibration drift fits gain and offset from a periodic reference pickup, while skew calibration runs in the background on the unknown input.",
    },
    {
      type: "dependency",
      targetId: "elec-data-conversion-dsp",
      description: "Interleaving builds on sampling and the Nyquist criterion: each channel alone samples at only fs/M, and only correctly timed, matched channels recombine into an alias-free record at the full rate.",
    },
    {
      type: "analogy",
      targetId: "elec-chopper-stabilization-offset-flicker-noise",
      description: "Chopping deliberately moves an amplifier's static offset to the chopping frequency; rotating through mismatched ADC channels does the same unintentionally, moving static offset, gain and timing mismatch to spurs tied to fs/M.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
