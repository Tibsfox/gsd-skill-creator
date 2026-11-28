/**
 * Vernier Time-to-Digital Converter -- electronics concept (September-2026 arXiv, data-conversion wing).
 *
 * Source: arXiv:2609.36083 (2026).
 *
 * @module departments/electronics/concepts/data-conversion/vernier-time-to-digital-converter
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 101 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const vernierTimeToDigitalConverter: RosettaConcept = {
  id: "elec-vernier-time-to-digital-converter",
  name: "Vernier Time-to-Digital Converter",
  domain: 'electronics',
  description:
    "A Vernier time-to-digital converter (TDC) measures a time interval with two delay lines whose unit delays differ slightly. The start edge runs down a slow line (stage delay tau_s) and the later stop edge down a fast line (tau_f), so the stop edge gains tau_s - tau_f per stage. A latch per stage records which edge arrived first, and the stage n where the stop edge catches up is the code: T = n*(tau_s - tau_f). Resolution is the difference of two delays, finer than either alone. Small drift in either delay is a large fraction of that difference, so feedback must hold the delays. A recent design (arXiv 2609.36083, 2026) presents a 2D Vernier TDC with voltage-controlled delay buffers, NAND-based SR latches and a calibration loop using a phase-frequency detector and charge pump; simulations show a resolution of 16.9 ps for tt corner and DNL and INL below 0.5 LSB under all tested PVT conditions. Distinct from the pulse-position bolometer encoder, which converts a voltage into a pulse period and only names time-to-digital converters as a descendant, this concept digitizes the interval itself and resolves it below one gate delay. Vernier TDCs serve all-digital phase-locked loops and time-of-flight ranging.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "elc-1.13-bolometer-ppm-telemetry",
      description: "The pulse-position encoder turns a voltage into a millisecond-scale pulse period; a time-to-digital converter is the complementary stage that digitizes an interval, and the Vernier form resolves short intervals more finely than one gate delay.",
    },
    {
      type: "dependency",
      targetId: "elec-data-conversion-dsp",
      description: "A time-to-digital converter quantizes an interval the way an ADC quantizes a voltage, so the quantization step and the linearity errors measured in LSB carry over directly to the time axis.",
    },
    {
      type: "analogy",
      targetId: "elc-1.58-radio-occultation-frequency-response",
      description: "The Vernier calibration loop has the shape of a phase-locked loop, with a phase detector's error steering a control voltage, except that the voltage tunes a buffer delay instead of an oscillator frequency.",
    },
    {
      type: "analogy",
      targetId: "elec-ring-down-logarithmic-adc",
      description: "Both convert by timing an event, but the ring-down converter counts whole oscillation cycles until a threshold is crossed, whereas the Vernier resolves a fraction of one gate delay.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
