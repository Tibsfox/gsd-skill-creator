/**
 * Modulo Sampling Folding ADC -- electronics concept (December-2026 arXiv, data-conversion wing).
 *
 * Source: arXiv:2612.07593 (2026).
 *
 * @module departments/electronics/concepts/data-conversion/modulo-sampling-folding-adc
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 116 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const moduloSamplingFoldingAdc: RosettaConcept = {
  id: "elec-modulo-sampling-folding-adc",
  name: "Modulo Sampling Folding ADC",
  domain: 'electronics',
  description:
    "A modulo (folding) ADC wraps the input into the converter's range instead of clipping it: y = x - 2*lambda*k, with the integer k chosen so y lies in [-lambda, lambda). Oversampling recovers the lost integers. Bernstein's inequality bounds a bandlimited signal's slope by its bandwidth times its peak, so when sampled fast enough successive samples differ by less than lambda; folding the difference of folded samples then returns the true difference, and summing differences rebuilds x up to a constant multiple of 2*lambda. Liang and Wahls (arXiv 2612.07593, 2026) aim to lower the sampling rate with a lightweight neural estimator whose coarse residue estimates need only fall within the success region of a Projected Difference-Domain Correction (PDDC) based on a Bernstein-type inequality, followed by least-squares anti-differencing; they derive sufficient conditions and report superior reconstruction accuracy over the evaluated baselines, particularly at low oversampling factors, and robust recovery across noise levels, signal models, signal lengths and folding rates from one network of about 9.8K parameters without retraining. Distinct from predictive quantization, which digitizes a prediction residual and clips any excursion beyond range, modulo sampling wraps the input deliberately, so overrange is recovered by unfolding. Folding trades sample rate for range when a signal's peak far exceeds full scale but its per-sample change does not.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "elec-predictive-quantization-residual-saturation",
      description: "Predictive quantization also digitizes a reduced-range quantity derived from the signal, but an excursion beyond range is clipped and lost, whereas modulo sampling wraps it reversibly and recovers it by unfolding.",
    },
    {
      type: "dependency",
      targetId: "elec-data-conversion-dsp",
      description: "Modulo sampling builds on the sampling and quantization basics there, folding input that would otherwise exceed the converter's range and spending extra sample rate above the Nyquist rate to undo the fold.",
    },
    {
      type: "analogy",
      targetId: "elec-integrate-and-fire-time-encoding",
      description: "Both use a threshold-triggered reset to keep an internal state within a fixed range: integrate-and-fire resets its integrator when the running integral of the biased input reaches threshold and encodes the reset times, while a modulo ADC resets on the input amplitude itself, keeps the wrapped amplitude and infers the resets.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
