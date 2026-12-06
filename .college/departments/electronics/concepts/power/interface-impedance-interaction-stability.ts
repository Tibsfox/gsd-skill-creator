/**
 * Interface Impedance Interaction Stability -- electronics concept (October-2026 arXiv, power wing).
 *
 * Source: arXiv:2610.32076, arXiv:2610.32095 (2026).
 *
 * @module departments/electronics/concepts/power/interface-impedance-interaction-stability
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 104 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const interfaceImpedanceInteractionStability: RosettaConcept = {
  id: "elec-interface-impedance-interaction-stability",
  name: "Interface Impedance Interaction Stability",
  domain: 'electronics',
  description:
    "Two individually stable subsystems can become unstable when joined at a port, because the connection closes a loop neither design contains. With source output impedance Zo and load input impedance Zin, the bus voltage carries the factor 1/(1 + Zo/Zin), so Zo/Zin acts as a loop gain, tested with the Nyquist criterion; keeping |Zo| well below |Zin| at every frequency is sufficient (Middlebrook's criterion). A regulated load draws constant power at low frequencies, so its incremental resistance is negative, dv/di = -V^2/P, which undamps the source's output filter. For a source-side model-free control (MFC) method that reshapes the source output impedance, impedance analysis of a buck-converter case study predicts that the proposed MFC increases the maximum stable load power by approximately 50% (arXiv 2610.32076, 2026). For a grid-connected inverter with reduced output admittance, generalised Nyquist analysis predicts small-signal stability for all sampled grid-impedance cases with MFC, compared with 90.0% without MFC (arXiv 2610.32095, 2026). Distinct from power supply design, which treats one regulator, and feedback stability, which judges a single loop by its own margins, this concept judges two connected subsystems by the impedances at their shared port. Check it whenever an input filter, a point-of-load converter or a grid tie is added.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "elec-power-supply-design",
      description: "Each regulator designed there becomes one block of a cascade, and this concept adds the port-level check that its output impedance and the next stage's input impedance do not destabilize the shared bus.",
    },
    {
      type: "dependency",
      targetId: "elec-feedback-stability",
      description: "The ratio of source output impedance to load input impedance acts as a loop gain, so the loop-gain and margin reasoning taught for one loop is reapplied at the interface between subsystems.",
    },
    {
      type: "cross-reference",
      targetId: "elec-disturbance-observer-based-control",
      description: "Output impedance is the response of the regulated variable to a disturbance at the port, so estimating and cancelling that disturbance lowers the impedance within the observer bandwidth while leaving reference tracking nominal.",
    },
    {
      type: "cross-reference",
      targetId: "elec-power-delivery-network-impedance",
      description: "Interface impedance interaction stability treats keeping source output impedance well below load input impedance at every frequency as sufficient for stability, whereas power delivery network impedance holds the impedance the load sees below a target set by allowed voltage deviation and transient current.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
