/**
 * Breakdown Voltage Cutoff Frequency Limit -- electronics concept (July-2026 arXiv, active-devices wing).
 *
 * Source: arXiv:2607.27625 (2026).
 *
 * @module departments/electronics/concepts/active-devices/breakdown-voltage-cutoff-frequency-limit
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 90 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const breakdownVoltageCutoffFrequencyLimit: RosettaConcept = {
  id: "elec-breakdown-voltage-cutoff-frequency-limit",
  name: "Breakdown Voltage Cutoff Frequency Limit",
  domain: 'electronics',
  description:
    "In a given semiconductor, breakdown voltage and cutoff frequency trade against each other: their product is capped by a material constant. A carrier crossing a control region of length L at saturation velocity v_sat takes L/v_sat, so cutoff frequency is at most f_T = v_sat/(2*pi*L). The same region supports at most V_br = E_c*L before the field reaches the critical value E_c and avalanche begins. Multiplying cancels the geometry: V_br*f_T = E_c*v_sat/(2*pi), the Johnson limit of device textbooks. Shrinking a transistor for speed therefore gives up voltage swing in proportion; only a material with a larger E_c*v_sat escapes the trade. A first-principles GaN analysis (arXiv 2607.27625, 2026) sets the breakdown field (3.3 MV/cm) and saturation velocity (2.5 x 10^7 cm/s), combines them into this geometry-free limit, maps it onto the low-noise amplifier, power amplifier, and switch/phase-shifter functions of a transmit/receive front end, and quantifies it with a MATLAB device-physics model comparing GaN, GaAs, and Si up to 90 GHz. Distinct from the wide-bandgap power-device concept, whose Baliga figure of merit limits on-resistance against blocking voltage in power switches, this concept is the voltage-versus-speed limit governing RF transistors. It is the first screen when choosing a transistor technology for an RF power amplifier.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "elec-wide-bandgap-power-devices",
      description: "The Baliga figure of merit there is the power-switch sibling of this limit: both are geometry-free consequences of the critical field, one trading on-resistance against blocking voltage, the other speed against voltage.",
    },
    {
      type: "dependency",
      targetId: "elec-semiconductor-physics",
      description: "Avalanche breakdown by impact ionization, introduced there for the p-n junction, is what fixes the critical field that caps the voltage a transistor of given length can hold.",
    },
    {
      type: "cross-reference",
      targetId: "elec-doherty-power-amplifier",
      description: "Doherty amplifiers are typically built in GaN HEMT technology for power density at microwave frequencies, and the voltage-speed limit is a device-level reason that material is chosen.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
