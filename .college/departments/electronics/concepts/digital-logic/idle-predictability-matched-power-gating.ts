/**
 * Idle-Predictability-Matched Power Gating -- electronics concept (arXiv 18-month scan 2025-2026, digital-logic wing).
 *
 * Source: arXiv:2508.02536 (2025).
 *
 * @module departments/electronics/concepts/digital-logic/idle-predictability-matched-power-gating
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 117 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const idlePredictabilityMatchedPowerGating: RosettaConcept = {
  id: "elec-idle-predictability-matched-power-gating",
  name: "Idle-Predictability-Matched Power Gating",
  domain: 'electronics',
  description:
    "Power gating removes static power by disconnecting an idle block from its supply through a series sleep transistor, so the block stops leaking. Static power is roughly P_static = V_dd*I_leak. Gating is not free: switching the sleep transistor and recharging the internal rail cost energy and waking takes time, so it pays only when the idle interval exceeds a break-even time. ReGate (arXiv 2508.02536, 2025) reports that 30%-72% of the energy consumption of the NPU chips studied is static power dissipation and matches control to predictability: cycle-level gating of processing elements following the deterministic dataflow of systolic arrays, lightweight hardware idle detection for inter-chip interconnect and HBM controllers with long idle intervals, and ISA extensions that let compilers gate vector units and SRAM whose idle periods vary with workload. On a production-level NPU simulator it reduces energy consumption by up to 32.8% (15.5% on average) with negligible impact on AI workload performance and less than 3.3% hardware overhead. Distinct from clock gating, which stops idle clock edges to cut switching power but leaves the block powered and leaking; this adds cutting the supply and placing gate control by idle predictability. Power gating is standard in generic processors wherever leakage is a large share of chip energy.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "elec-clock-gating-dynamic-power",
      description: "Clock gating removes the alpha*C*V^2*f switching term of an idle block while it stays powered; power gating builds on the same idle detection to also remove the leakage that remains.",
    },
    {
      type: "cross-reference",
      targetId: "elec-race-to-sleep-energy-budget",
      description: "Race-to-sleep budgets E = P*t at the board level by finishing fast and sleeping; power gating is the on-chip mechanism that makes the sleep state cheap, subject to its own break-even time.",
    },
    {
      type: "cross-reference",
      targetId: "elec-power-delivery-network-impedance",
      description: "Waking a gated block draws an inrush current to recharge its internal rail, a load step that the power delivery network impedance turns into supply droop on neighbouring active blocks.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
