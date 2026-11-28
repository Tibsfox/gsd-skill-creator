/**
 * Desaturation Short-Circuit Protection -- electronics concept (September-2026 arXiv, power wing).
 *
 * Source: arXiv:2609.23000 (2026).
 *
 * @module departments/electronics/concepts/power/desaturation-short-circuit-protection
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 102 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const desaturationShortCircuitProtection: RosettaConcept = {
  id: "elec-desaturation-short-circuit-protection",
  name: "Desaturation Short-Circuit Protection",
  domain: 'electronics',
  description:
    "Desaturation (DESAT) protection uses the power switch as its own short-circuit sensor. A fully-on switch carries load current at a low on-state voltage; in a short circuit that voltage stays high or rises toward the bus. The gate driver senses it through a blocking diode: a current I_chg charges a sense-node capacitor C_blk, which the diode clamps while the on-state voltage is low; if the node reaches a threshold V_th, the driver turns the switch off. The detection time, roughly t = C_blk*V_th/I_chg, is squeezed from both sides: it must end within the short-circuit withstand time, yet be slow enough that coupled dv/dt noise does not trip it. A recent analysis (arXiv 2609.23000, 2026) for SiC devices, whose short-circuit withstand time is typically less than 3μs, gives design guidelines for three architectural variants of DESAT circuits, evaluates the noise induced during turn-off dv/dt switching transients, derives a safe operating boundary for each configuration, and presents experimental results to validate the analysis. Distinct from the crowbar, which removes the supply rail when a rail threshold is crossed, DESAT lives in the gate driver, needs no shunt and turns off only the faulted switch. DESAT detection is standard in isolated gate drivers for motor drives and traction inverters.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "elec-crowbar-latchup-protection",
      description: "Both act on a crossed fault threshold, but the crowbar removes and latches off a supply rail, while DESAT sits in the gate driver and turns off one switch using its own on-state voltage.",
    },
    {
      type: "dependency",
      targetId: "elec-wide-bandgap-power-devices",
      description: "The SiC MOSFETs of that concept switch faster and withstand a short circuit for less time than the silicon IGBTs DESAT was designed for, which tightens the detection-time budget from both sides.",
    },
    {
      type: "cross-reference",
      targetId: "elc-1.63-low-side-current-shunt-telemetry",
      description: "That concept measures load current directly, with a low-side shunt and a differential amplifier, for telemetry; DESAT avoids the shunt by reading the fault from the voltage across the conducting switch itself.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
