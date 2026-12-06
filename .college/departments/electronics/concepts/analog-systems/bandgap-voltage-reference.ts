/**
 * Bandgap Voltage Reference -- electronics concept (November-2026 arXiv, analog-systems wing).
 *
 * Source: arXiv:2611.38878 (2026).
 *
 * @module departments/electronics/concepts/analog-systems/bandgap-voltage-reference
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 110 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const bandgapVoltageReference: RosettaConcept = {
  id: "elec-bandgap-voltage-reference",
  name: "Bandgap Voltage Reference",
  domain: 'electronics',
  description:
    "A bandgap reference makes a nearly temperature-independent voltage by adding two junction voltages with opposite drifts. The base-emitter voltage of a bipolar transistor falls by roughly 2 mV/°C, complementary to absolute temperature (CTAT). The VBE difference of two transistors at equal currents and emitter-area ratio N rises instead: delta-VBE = (kT/q)*ln(N), proportional to absolute temperature (PTAT). An op-amp holds two branch nodes equal so delta-VBE appears across a resistor, and the output VREF = VBE + K*delta-VBE uses a resistor ratio K chosen so the slopes cancel, near 1.2 V in silicon; low-voltage variants scale the sum down. Zero current is also a stable state, so a start-up circuit is required. One design (arXiv 2611.38878, 2026) with a PTAT current generator (dual PNP BJTs, emitter-area ratio N = 8) achieves, in simulation, VREF = 0.9 V from a 1.8 V supply and 7.09 ppm/°C over a 400 °C range (-200 °C to +200 °C). Distinct from the Zener-knee bias reference, which takes its voltage from Zener breakdown, this concept builds a low-voltage reference from PTAT and CTAT junction terms and adds the feedback and start-up it needs. Bandgap cells set the voltage scale in most regulators and data converters.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "elc-1.0-naca-vco-bias-regulation",
      description: "Both anchor a bias point to a voltage reference; the Zener-knee reference takes it from a breakdown voltage, while the bandgap builds it at low voltage from opposing PTAT and CTAT junction terms.",
    },
    {
      type: "dependency",
      targetId: "elec-diode-rectification",
      description: "The PTAT term follows from the Shockley exponential law: two junctions at a current-density ratio N differ in forward voltage by V_T*ln(N), and V_T = kT/q rises linearly with absolute temperature.",
    },
    {
      type: "dependency",
      targetId: "elec-opamp-configurations",
      description: "The bandgap core relies on the op-amp golden rule V+ = V- under negative feedback to equalize two branch nodes, which is what places delta-VBE across the PTAT-setting resistor.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
