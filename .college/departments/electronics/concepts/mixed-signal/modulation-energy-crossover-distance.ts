/**
 * Modulation Energy Crossover Distance -- electronics concept (arXiv 18-month scan 3 2025-2026, mixed-signal wing).
 *
 * Source: arXiv:2604.19391 (2026).
 *
 * @module departments/electronics/concepts/mixed-signal/modulation-energy-crossover-distance
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 120 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const modulationEnergyCrossoverDistance: RosettaConcept = {
  id: "elec-modulation-energy-crossover-distance",
  name: "Modulation Energy Crossover Distance",
  domain: 'electronics',
  description:
    "A radio's energy per bit has a fixed circuit part and a radiated part that must deliver the required SNR: E_bit = (P_circuit + P_tx/eta_PA)/R_b, where the transmit power P_tx scales as required SNR times path loss. Free-space loss between fixed-gain antennas scales as (4*pi*d*f/c)^2, growing with distance and carrier frequency, and every 10 dB of added required SNR multiplies P_tx by ten. A scheme that removes circuitry but needs more SNR wins at short range, where circuit power dominates, and loses at long range; the totals cross at a distance. A benchmark of Noise Modulation, which encodes data in the variance of a noise-like signal with no coherent carrier, against BPSK and NC-FSK finds a catastrophic error floor for non-coherent NoiseMod in fading environments and, with an ADC-aware energy model, shows that its oversampling imposes an 8 dB SNR penalty compared to NC-FSK for a 10^-3 BER in AWGN, setting a critical energy crossover distance, which decreases with frequency, beyond which coherent schemes like BPSK are vastly superior (arXiv 2604.19391, 2026). Distinct from the race-to-sleep budget, which trades active power against awake time for a fixed task, this splits energy per bit into fixed circuit and distance-dependent radiated parts. Crossover analysis belongs in every short-range battery or harvester-powered radio design.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "elec-race-to-sleep-energy-budget",
      description: "Both show that the lowest-power choice is not the lowest-energy one: race-to-sleep weighs active power against awake time, while the crossover weighs saved circuit power against extra radiated power over distance.",
    },
    {
      type: "cross-reference",
      targetId: "elc-1.38-video-telemetry-bandwidth-budget",
      description: "Both pick a modulation by its link-budget consequence: the video link trades FM index against bandwidth and noise figure, while the crossover weighs an SNR penalty against circuit power saved.",
    },
    {
      type: "analogy",
      targetId: "elec-cycle-averaged-conversion-efficiency",
      description: "Both split loss into a fixed overhead and an operating-point-dependent part whose balance shifts with the operating point: converter fixed loss dominates at light load and I^2*R conduction loss at heavy load, as circuit power dominates at short range and radiated power at long range.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
