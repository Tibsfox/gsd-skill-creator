/**
 * Integrate-and-Fire Time Encoding -- electronics concept (November-2026 arXiv, data-conversion wing).
 *
 * Source: arXiv:2611.38969 (2026).
 *
 * @module departments/electronics/concepts/data-conversion/integrate-and-fire-time-encoding
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 112 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const integrateAndFireTimeEncoding: RosettaConcept = {
  id: "elec-integrate-and-fire-time-encoding",
  name: "Integrate-and-Fire Time Encoding",
  domain: 'electronics',
  description:
    "A time-encoding machine samples a signal by recording when events occur, not how large it is at clock ticks. In the integrate-and-fire form, a bias b larger than the peak input c is added to x(t); the sum is integrated with gain 1/kappa until the integral reaches a threshold delta, when the circuit fires at t_k and resets to zero. Each interval fixes one integral: integral of x from t_k to t_(k+1) = kappa*delta - b*(t_(k+1) - t_k). The gaps lie between kappa*delta/(b + c) and kappa*delta/(b - c), so bias, gain and threshold set the event density, and exact recovery needs enough density for the signal bandwidth or degrees of freedom. One paper (arXiv 2611.38969, 2026) recovers shift-invariant signals from integrate-and-fire firing times at a rate set by the degrees of freedom, and gives exact recovery and stability conditions in the encoder bias, gain and threshold. Simulations show, for a band-pass generator under timing error, 25 dB lower coefficient error than direct shift-invariant inversion at equal event counts. Distinct from the bolometer pulse-position telemetry encoder, which maps a bridge-unbalance voltage onto pulse timing, this concept treats firing instants as samples to be inverted and adds a recovery condition tying event density to bandwidth. Time encoding suits clockless, low-power sensor front ends.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "elc-1.13-bolometer-ppm-telemetry",
      description: "Both carry a measurement in pulse timing instead of amplitude; the bolometer encoder sends a bridge voltage as pulse position for telemetry, while the time-encoding machine inverts its firing instants back to the waveform.",
    },
    {
      type: "dependency",
      targetId: "elec-data-conversion-dsp",
      description: "Time encoding replaces the clocked sampler behind the Nyquist theorem with signal-driven firings, and its event-density condition plays the role that the 2*f_max rate plays for uniform sampling.",
    },
    {
      type: "cross-reference",
      targetId: "elec-vernier-time-to-digital-converter",
      description: "The firing intervals of a time-encoding machine must themselves be digitized, and a time-to-digital converter such as the Vernier TDC sets the interval quantization step that limits reconstruction accuracy.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
