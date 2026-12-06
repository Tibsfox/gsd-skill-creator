/**
 * Isolator Common-Mode Transient Immunity -- electronics concept (November-2026 arXiv, emi-emc wing).
 *
 * Source: arXiv:2611.22520 (2026).
 *
 * @module departments/electronics/concepts/emi-emc/isolator-common-mode-transient-immunity
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 113 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const isolatorCommonModeTransientImmunity: RosettaConcept = {
  id: "elec-isolator-common-mode-transient-immunity",
  name: "Isolator Common-Mode Transient Immunity",
  domain: 'electronics',
  description:
    "A galvanic isolation barrier blocks conduction current but not displacement current. Every real barrier has stray capacitance C across it, so when one ground moves against the other at a rate dV/dt, a current i = C*dV/dt crosses it. In a half bridge the high-side driver rides on the switch node, which slews across the bus voltage at every transition; if the injected current disturbs the receiver as much as the signal does, the output glitches, and a false turn-on can short the bridge. Common-mode transient immunity (CMTI) is the slew rate, in kV/us, that an isolator tolerates without corrupting its output. An electrostatic shield between the transformer windings gives that current a path around the receiving winding while the magnetic signal still couples. A discrete digital isolator using a shielded planar coreless PCB signal transformer, verified in a prototype half bridge with SiC power transistors, demonstrates common-mode transient immunity greater than 15 kV/us with very low implementation complexity (arXiv 2611.22520, 2026). Distinct from biopotential shielding, which covers common-mode rejection in a differential front end; this adds the dV/dt current across an isolation barrier and its kV/us rating. CMTI is a datasheet line for every digital isolator and isolated gate driver.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "elc-1.23-biopotential-shielding-booster-rf",
      description: "Both use a shield to keep a common-mode voltage from becoming a signal error through stray capacitance: there a guard-driven cable shield collapses the capacitance mismatch and the measure is a differential front end's rejection, here a shield between the windings diverts the barrier current and the measure is a kV/us slew rating.",
    },
    {
      type: "dependency",
      targetId: "elec-passive-component-behavior",
      description: "The disturbance is the capacitor law i = C*dV/dt applied to the stray capacitance across the barrier, so immunity improves as that capacitance to the receiving winding is reduced or shielded.",
    },
    {
      type: "cross-reference",
      targetId: "elec-wide-bandgap-power-devices",
      description: "SiC and GaN switches make faster voltage edges at the switch node, which raises the common-mode dV/dt an isolated gate driver must tolerate and so the CMTI rating it needs.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
