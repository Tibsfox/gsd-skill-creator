/**
 * Displacement Damage NIEL -- electronics concept (September-2026 arXiv, radiation-hardening wing).
 *
 * Source: arXiv:2609.25093 (2026).
 *
 * @module departments/electronics/concepts/radiation-hardening/displacement-damage-niel
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 103 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const displacementDamageNiel: RosettaConcept = {
  id: "elec-displacement-damage-niel",
  name: "Displacement Damage NIEL",
  domain: 'electronics',
  description:
    "Displacement damage is the non-ionizing channel of radiation damage. Part of a particle's energy loss in a semiconductor ionizes it, which the total-ionizing-dose (TID) budget tracks; the rest, the non-ionizing energy loss (NIEL), knocks atoms off lattice sites. The defects add bandgap energy levels that act as generation centres, so the leakage (dark) current of a depleted volume rises. To first order the damage scales with displacement dose, D_d = NIEL*Phi for fluence Phi. It is budgeted apart from TID: in fluence instead of rad, and tested with a particle beam, because Co-60 gamma rays deposit almost purely ionizing dose. A recent silicon-photomultiplier campaign (arXiv 2609.25093, 2026) ran TID tests at a Co-60 facility up to 20 krad in silicon and evaluated displacement damage using 100 MeV protons with a fluence up to 1.12x10^11 p/cm^2; most functional parameters showed remarkable stability, while dark current increases were significantly more pronounced under proton irradiation due to displacement damage; both FBK and Hamamatsu devices are confirmed suitable for the Low Earth Orbit environment. Distinct from the cumulative TID dose budget, which integrates ionizing dose in rad and tracks the bias-point drift it drives, this concept adds the lattice-damage channel counted in fluence. A displacement-damage budget is standard for photodiodes, imagers, solar cells and optocouplers that fly.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "elc-1.5-cumulative-tid-dose-budget",
      description: "Both are cumulative budgets integrated over the mission, but the ionizing-dose budget counts energy lost to ionization in rad, while displacement damage counts energy lost to the lattice through particle fluence.",
    },
    {
      type: "dependency",
      targetId: "elec-semiconductor-physics",
      description: "Displacement damage is explained with the crystal-lattice and carrier picture: atoms knocked from lattice sites create bandgap levels that generate carriers thermally and so raise leakage current.",
    },
    {
      type: "cross-reference",
      targetId: "elc-1.10-radiation-hardening-germanium",
      description: "That concept treats total ionizing dose and single-event upsets; displacement damage is the third standard radiation effect, a cumulative lattice-defect mechanism that neither of those two covers.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
