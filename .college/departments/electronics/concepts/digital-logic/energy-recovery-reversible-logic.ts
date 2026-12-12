/**
 * Energy-Recovery Reversible Logic -- electronics concept (July-2026 arXiv, digital-logic wing).
 *
 * Source: arXiv:2607.10046 (2026).
 *
 * @module departments/electronics/concepts/digital-logic/energy-recovery-reversible-logic
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 88 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const energyRecoveryReversibleLogic: RosettaConcept = {
  id: "elec-energy-recovery-reversible-logic",
  name: "Energy-Recovery Reversible Logic",
  domain: 'electronics',
  description:
    "Energy-recovery (adiabatic) logic cuts switching loss by returning node charge to the supply instead of dumping it to ground. Charging a capacitance C to V from a fixed supply dissipates (1/2)*C*V^2 in the switch whatever its resistance R, and discharge wastes the stored half. Ramping the supply over a time T much longer than R*C cuts the loss to about (R*C/T)*C*V^2, and ramping back down returns the charge. The ramps come from a multi-phase resonant supply whose inductors trade energy with the logic capacitance; reversible logic lets every node discharge back into it. Savings cost speed and are capped by inductor loss, since a resonator of quality factor Q loses 2*pi/Q of its energy per cycle. One framework (arXiv 2607.10046, 2026) with a four-phase 4LC energy-recycling power supply evaluates converting conventional CMOS designs into functionally equivalent reversible ones, identifies inductor loss as a fundamental limitation of conventional approaches, shows that high-energy-density kinetic inductors provide essential design margin for scaling reversible systems, and suggests that selected cryogenic CMOS qubit controller circuits could be converted using available or near-term technologies. Distinct from clock gating and bus encoding, which lower the activity factor in P = alpha*C*V^2*f yet dissipate full switching energy on every remaining transition, this concept recovers that energy. It remains a specialist technique.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "elec-clock-gating-dynamic-power",
      description: "Clock gating lowers the activity factor in P = alpha*C*V^2*f but leaves each remaining transition fully dissipative; energy recovery instead shrinks the energy lost per transition, so the two savings multiply.",
    },
    {
      type: "dependency",
      targetId: "elec-passive-component-behavior",
      description: "The energy-recycling supply is an LC resonance trading energy between inductor and node capacitance, and the time constant R*C sets how slow a ramp must be to charge with little loss.",
    },
    {
      type: "analogy",
      targetId: "elec-power-supply-design",
      description: "A switching regulator beats a linear one by moving energy through an inductor instead of burning a voltage drop as heat; adiabatic charging makes the same substitution at every logic node.",
    },
    {
      type: "cross-reference",
      targetId: "elec-landauer-erasure-bound",
      description: "Energy-recovery logic cuts switching loss to about (R*C/T)*C*V^2 by slow ramping, with savings capped by inductor loss; the Landauer erasure bound sets a floor of k_B*T*ln 2 of heat per erased bit, owed only by logically irreversible steps.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
