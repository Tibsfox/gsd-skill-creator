/**
 * Landauer Erasure Bound -- electronics concept (arXiv 18-month scan 3 2025-2026, digital-logic wing).
 *
 * Source: arXiv:2506.10876 (2025).
 *
 * @module departments/electronics/concepts/digital-logic/landauer-erasure-bound
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 124 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const landauerErasureBound: RosettaConcept = {
  id: "elec-landauer-erasure-bound",
  name: "Landauer Erasure Bound",
  domain: 'electronics',
  description:
    "Erasing information has a thermodynamic floor: resetting a bit equally likely to be 0 or 1 to a known state removes k_B*ln 2 of entropy, the second law requires at least that much to reach the environment, and so erasure releases at least Q = k_B*T*ln 2 of heat per bit, about 2.9e-21 J at 300 K. Only logical irreversibility carries this cost: an operation mapping distinct inputs to one output pays in proportion to the information it discards, while a reversible operation has no floor and can in principle dissipate arbitrarily little if driven slowly. Real logic sits far above the bound: charging a 1 fF node to 1 V draws CV^2 = 1 fJ, over 10^5 times the bound. A review notes that practical erasure processes dissipate much more heat than the bound and covers experiments seeking to reach it, the bound in finite time and with finite-size heat baths in the quantum regime, and the thermodynamics of error correction (arXiv 2506.10876, 2025). Distinct from energy-recovery logic, which recovers CV^2 switching energy through adiabatic charging but never states the floor, this gives the minimum heat an irreversible step must dissipate. Every claim of ultra-low-energy logic or memory is judged against it.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "elec-energy-recovery-reversible-logic",
      description: "Energy-recovery logic returns node charge to the supply instead of dumping it to ground; the Landauer bound marks the floor left only for logically irreversible steps, which reversible logic avoids in principle.",
    },
    {
      type: "cross-reference",
      targetId: "elec-clock-gating-dynamic-power",
      description: "Clock gating cuts the alpha*C*V^2*f switching power that dominates real CMOS logic, which lies many orders of magnitude above the Landauer bound per bit, showing where practical savings remain.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-thermodynamic-lag-error-bound",
      description: "Both put thermodynamic limits on computation: the lag concept relates a driven network's lag error to its entropy production rate and memory time, while the Landauer bound sets the minimum heat of a logically irreversible step.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
