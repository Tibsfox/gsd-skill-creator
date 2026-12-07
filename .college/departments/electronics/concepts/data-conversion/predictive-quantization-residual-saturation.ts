/**
 * Predictive Quantization Residual Saturation -- electronics concept (August-2026 arXiv scan, data-conversion wing).
 *
 * Source: arXiv:2608.00992 (2026).
 *
 * @module departments/electronics/concepts/data-conversion/predictive-quantization-residual-saturation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 92 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const predictiveQuantizationResidualSaturation: RosettaConcept = {
  id: "elec-predictive-quantization-residual-saturation",
  name: "Predictive Quantization Residual Saturation",
  domain: 'electronics',
  description:
    "Predictive quantization converts only what cannot be predicted. A predictor estimates the next sample x as x_hat from past samples, the converter digitizes only the residual e = x - x_hat, and the output is x_hat plus the quantized residual. For a slowly varying signal the residual spans far fewer codes than the signal, so Br residual bits replace a B-bit conversion and the top bits are not resolved again each sample. The scheme fails by residual saturation: a prediction error beyond the residual range is clipped irreversibly, as in delta-modulation slope overload, so residual width and predictor quality must be chosen together. In an open-loop benchmark of four predictors under a common 10-bit, saturation-aware model, on a 5,317-sample excerpt from MIT-BIH Arrhythmia Database Record 101, the Kalman predictor performed best at Br=6, with 30.88 dB SNR and 2.16% saturation rate against 28.39 dB and 2.69% for Taylor extrapolation (arXiv 2608.00992, 2026). Distinct from the SAR converter concepts, which cover full-word binary search, reference brownout and calibration drift, this concept adds converting only the prediction residual and the clipping it brings. The scheme suits slowly varying signals such as biopotentials, whose fast edges set the residual width.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "elc-1.31-sar-adc-bus-brownout",
      description: "The SAR converter described there resolves an N-bit word by successive approximation on every sample; predictive quantization keeps that converter but runs it only over the narrower residual range.",
    },
    {
      type: "dependency",
      targetId: "elec-data-conversion-dsp",
      description: "Sampling and quantization as taught there set the baseline for a full-word conversion, and predictive quantization trades some of those bits for a predictor while adding residual clipping as a new error source.",
    },
    {
      type: "cross-reference",
      targetId: "elec-lqr-kalman-duality",
      description: "The Kalman filter appears there as the optimal state estimator; here a Kalman filter can serve as the one-step-ahead predictor whose prediction error decides how often the residual converter saturates.",
    },
    {
      type: "cross-reference",
      targetId: "elec-modulo-sampling-folding-adc",
      description: "Predictive quantization must choose its residual width together with its predictor to limit irreversible clipping, while a modulo sampling folding ADC trades extra sample rate for range, suiting signals whose peak far exceeds full scale but whose per-sample change does not.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
