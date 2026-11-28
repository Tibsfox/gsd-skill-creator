/**
 * Crowbar Latchup Protection -- electronics concept (August-2026 arXiv scan, power wing).
 *
 * Source: arXiv:2608.27772 (2026).
 *
 * @module departments/electronics/concepts/power/crowbar-latchup-protection
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 96 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const crowbarLatchupProtection: RosettaConcept = {
  id: "elec-crowbar-latchup-protection",
  name: "Crowbar Latchup Protection",
  domain: 'electronics',
  description:
    "A crowbar protects by latching, not regulating: once a fault threshold is crossed it removes power and keeps it off until reset. The classic form is an SCR across the rail, fired when the voltage exceeds a Zener threshold; it shorts the supply, which then current-limits or blows a fuse. Latchup calls for the same action triggered by current instead of voltage. CMOS contains a parasitic pnpn path from supply to ground, a pnp and an npn transistor each driving the other's base; a particle strike or an input driven beyond the rails can turn it on, and it stays on until its current falls below the holding current. Only removing power resets it, and because the damage is thermal, what counts is the energy delivered first, roughly V*I*t over the response time t. One custom crowbar quickly removes power when a programmable current threshold is exceeded, protecting devices from permanent damage during single event latchup/burnout tests (arXiv 2608.27772, 2026). Distinct from power supply design, which covers regulation, efficiency and thermal limits, this concept adds threshold-triggered power removal and the latchup fault it answers. Crowbars guard logic rails against regulator failure, and current-triggered power removal guards radiation-exposed electronics against latchup.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "elec-power-supply-design",
      description: "A crowbar sits between regulator and load and leans on the regulator's current limit or a fuse to absorb the fault, extending supply design from regulation and thermal limits into fault response.",
    },
    {
      type: "dependency",
      targetId: "elc-1.63-low-side-current-shunt-telemetry",
      description: "Overcurrent detection is commonly built from the same chain of shunt resistor, differential amplifier and threshold comparator, with the comparator output cutting the rail instead of setting a telemetry bit.",
    },
    {
      type: "dependency",
      targetId: "elec-transistor-amplifiers",
      description: "The parasitic latch is a pnp and an npn transistor cross-coupled, and it regenerates once the product of their current gains, each defined by I_C = beta*I_B, reaches one.",
    },
    {
      type: "cross-reference",
      targetId: "elec-triple-modular-redundancy-granularity",
      description: "Voting masks upsets and transients that corrupt logic values but cannot mask a latchup that loads the supply, so radiation-tolerant systems pair redundancy with supply-level protection.",
    },
    {
      type: "analogy",
      targetId: "elec-desaturation-short-circuit-protection",
      description: "A crowbar answering latchup is judged by the energy delivered over its response time before power is removed, much as desaturation short-circuit protection must end its detection within the switch's short-circuit withstand time without tripping on coupled noise.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
