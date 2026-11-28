/**
 * Nonsinusoidal Reactive Power Readouts -- electronics concept (September-2026 arXiv, power wing).
 *
 * Source: arXiv:2609.25329 (2026).
 *
 * @module departments/electronics/concepts/power/nonsinusoidal-reactive-power-readouts
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 99 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const nonsinusoidalReactivePowerReadouts: RosettaConcept = {
  id: "elec-nonsinusoidal-reactive-power-readouts",
  name: "Nonsinusoidal Reactive Power Readouts",
  domain: 'electronics',
  description:
    "Reactive power is unambiguous only for sinusoidal voltage and current: Q = V*I*sin(phi). Under harmonics, active power remains the time average of v*i, but common reactive-power readouts, calibrated alike at the fundamental, weight each harmonic's V_h*I_h*sin(phi_h) differently: a differentiating meter weights harmonic h by h, an integrating one by 1/h, and Budeanu's sum weights all orders equally, so they agree on a sinusoid and can disagree once voltage and current share a harmonic. A recent analysis requires bilinearity, alternation and invariance to the measurement time origin, then shows that vanishing for all smooth, strictly monotone, time-invariant memoryless resistors forces harmonic weights proportional to harmonic order, which with consistency across harmonic cutoffs and fundamental-frequency calibration uniquely yields the classical derivative, or Iliovici-type, scalar within the stated class; for known nonzero voltage, active power and a finite set of skew scalar readouts still leave an affine family of compatible currents (arXiv 2609.25329, 2026). Distinct from signal and AC analysis, which covers sinusoidal amplitude, phase and frequency response; this concept adds what one reactive-power number means, and loses, under distortion. It matters wherever rectifiers and switching converters distort line current and a var reading drives billing or compensation.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "elec-signal-ac-analysis",
      description: "Single-frequency amplitude and phase make Q = V*I*sin(phi) unambiguous, and the Fourier spectrum taught there supplies the per-harmonic amplitudes and phases whose reactive terms this concept must weight.",
    },
    {
      type: "cross-reference",
      targetId: "elec-diode-rectification",
      description: "A diode obeying the Shockley equation is a smooth, strictly monotone memoryless resistor that draws harmonic current from a sinusoidal source, the kind of load on which the selected readout must vanish.",
    },
    {
      type: "cross-reference",
      targetId: "elec-power-supply-design",
      description: "Rectifier-input and switching supplies draw distorted line current, the everyday case in which a reactive-power figure taken from the sinusoidal formula stops having one meaning.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
