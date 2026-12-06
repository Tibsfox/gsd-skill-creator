/**
 * CIC Decimator Passband Droop -- electronics concept (November-2026 arXiv, data-conversion wing).
 *
 * Source: arXiv:2611.38618 (2026).
 *
 * @module departments/electronics/concepts/data-conversion/cic-decimator-passband-droop
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 115 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const cicDecimatorPassbandDroop: RosettaConcept = {
  id: "elec-cic-decimator-passband-droop",
  name: "CIC Decimator Passband Droop",
  domain: 'electronics',
  description:
    "A cascaded integrator-comb (CIC) decimator lowers the sample rate by a factor M with adders and delays only: N integrators 1/(1-z^-1) at the input rate fs, a rate cut by M, then N combs (1-z^-1) at the output rate. Overall, H(z) = ((1-z^-M)/(1-z^-1))^N, N moving averages of length M whose nulls at multiples of fs/M sit on the bands that alias onto DC. The price is a pass band that droops, more for larger N and with a shape that depends on M, so the decimator is paired with a compensating FIR at the output rate. A three-tap integrator-section filter that removes the M dependency to first order is shown to approximate an exact one, whose coefficients are the Eulerian numbers of order N-1; with it the comb's impulse response equals the B-spline of degree N-1 sampled at M points per knot, the group delay is exactly N/2 low-rate samples for every M, and the residual rate dependency of the pass band decays as M^(-N) or M^(-(N+1)), though the aim is rate invariance, not a flatter pass band (arXiv 2611.38618, 2026). Distinct from data conversion and DSP, which covers filters at one sample rate; this adds sample-rate reduction and its droop. CIC stages are the usual first decimator after a sigma-delta modulator.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "elec-data-conversion-dsp",
      description: "Builds on sampling, aliasing and FIR filtering from that concept: the comb decimator is the filter that brings an oversampled sigma-delta bit stream down to the output rate while suppressing the bands that would alias.",
    },
    {
      type: "analogy",
      targetId: "elec-time-interleaved-adc-timing-skew",
      description: "Both are multirate structures indexed by a rate factor M that buy a rate change and pay with a characteristic error needing correction: images from an unknown timing skew between channels there, a pass-band droop fixed by N and M here.",
    },
    {
      type: "cross-reference",
      targetId: "elec-analog-filter-discretization",
      description: "Discretization designs H(z) at one fixed sample rate, whereas the comb decimator's response is fixed by its structure and the rate change, leaving only the low-rate compensator to be designed.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
