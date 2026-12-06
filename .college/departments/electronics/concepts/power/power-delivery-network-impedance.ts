/**
 * Power Delivery Network Impedance -- electronics concept (November-2026 arXiv, power wing).
 *
 * Source: arXiv:2611.21982 (2026).
 *
 * @module departments/electronics/concepts/power/power-delivery-network-impedance
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 114 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const powerDeliveryNetworkImpedance: RosettaConcept = {
  id: "elec-power-delivery-network-impedance",
  name: "Power Delivery Network Impedance",
  domain: 'electronics',
  description:
    "A power delivery network (PDN) is judged by the impedance the load sees across frequency, not by the regulator alone. A load-current step delta_I disturbs the rail by about delta_I*Z, so Z is held below Z_target = (allowed voltage deviation)/(transient current). The regulator does that only inside its loop bandwidth; above it, bulk capacitors, smaller capacitors nearer the load, then the power and ground planes take over. Each capacitor works up to its series resonance f = 1/(2*pi*sqrt(L*C)), L being its loop inductance, and is inductive above; where an inductive stage meets the next, still capacitive, they form an anti-resonant impedance peak. Power integrity simulations in a review of AI data center power delivery show that moving a voltage regulator module (VRM) from 50 mm away to directly below the die reduces the loop inductance by nearly half; in a complete PDN this lowers the low-frequency anti-resonant peak, whereas the mid- and high-frequency impedance depends on the decoupling stages and the position of the power and ground planes (arXiv 2611.21982, 2026). Distinct from interface impedance interaction, which tests the source-to-load impedance ratio for stability; this adds the passive distribution path as an impedance profile. Every bypassed supply pin is a small instance of this problem.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "elec-interface-impedance-interaction-stability",
      description: "Both describe a supply by the impedance at the load port; that concept tests the ratio of source to load impedance for loop stability, this one shapes the passive impedance magnitude across frequency.",
    },
    {
      type: "dependency",
      targetId: "elec-passive-component-behavior",
      description: "Each decoupling capacitor with its mounting inductance is a series LC that resonates, and an anti-resonant peak is the parallel resonance of one stage's inductance with the next stage's capacitance.",
    },
    {
      type: "dependency",
      targetId: "elec-power-supply-design",
      description: "The regulator covered there sets the impedance only at low frequency, within its loop bandwidth; the distribution network extends that low impedance from the regulator output up to the load's fastest current demand.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
