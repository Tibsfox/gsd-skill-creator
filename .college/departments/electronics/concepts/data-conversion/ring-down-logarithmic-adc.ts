/**
 * Ring-Down Logarithmic ADC -- electronics concept (August-2026 arXiv scan, data-conversion wing).
 *
 * Source: arXiv:2609.22116 (2026).
 *
 * @module departments/electronics/concepts/data-conversion/ring-down-logarithmic-adc
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 95 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const ringDownLogarithmicAdc: RosettaConcept = {
  id: "elec-ring-down-logarithmic-adc",
  name: "Ring-Down Logarithmic ADC",
  domain: 'electronics',
  description:
    "An exponential decay timed against a threshold is a logarithmic converter. A lightly damped LC tank struck by a pulse rings at omega_0 = 1/sqrt(LC) while its envelope falls as A0*exp(-omega_0*t/(2Q)), so each cycle shrinks by the same ratio, exp(-pi/Q). A comparator counting the cycles above a threshold Vth stops after N = (Q/pi)*ln(A0/Vth) counts, linear in the logarithm of the starting amplitude. Each count is a fixed percentage of the input, not a fixed voltage, so relative resolution is constant; Q sets the scale and Vth its lower end, and both must stay stable. In one such converter an input charge pulse excites a tuned LC resonator, a multi-stage high-speed amplifier chain buffers the decaying waveform, and a fast comparator counts the cycles exceeding a programmable threshold, yielding logarithmic compression over a wide dynamic range without explicit logarithmic circuitry (arXiv 2609.22116, 2026). Distinct from the electrometer log compander, which takes its logarithm in the amplitude domain from a diode's exponential current-voltage law, this concept takes it in the time domain from a resonator's decay. Decay counting suits pulse-height instruments that need wide dynamic range from compact, low-power hardware.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "elc-1.44-pioneer-6-electrometer-log-compander",
      description: "Both compress a wide dynamic range of input into a short code through an exponential law; the compander uses the diode relation V = -V_T*ln(I/I_S) in amplitude, the ring-down uses envelope decay in time.",
    },
    {
      type: "dependency",
      targetId: "elec-passive-component-behavior",
      description: "The converter is an RLC transient: resonance at omega_0 = 1/sqrt(LC) supplies the counting clock, and the fraction of stored energy lost per cycle, expressed as Q, fixes the logarithmic scale factor.",
    },
    {
      type: "dependency",
      targetId: "elec-data-conversion-dsp",
      description: "It is a quantizer whose steps are equal ratios instead of equal voltages, so the uniform Delta^2/12 quantization-noise model is replaced by a constant relative error per count.",
    },
    {
      type: "cross-reference",
      targetId: "elc-1.13-bolometer-ppm-telemetry",
      description: "Both move the measurement out of amplitude and into time; the bolometer encoder's pulse period is linear in the signal, whereas the ring-down cycle count is logarithmic in it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
