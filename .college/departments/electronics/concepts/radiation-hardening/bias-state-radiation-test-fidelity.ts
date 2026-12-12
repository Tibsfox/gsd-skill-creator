/**
 * Bias State Radiation Test Fidelity -- electronics concept (arXiv 18-month scan 3 2025-2026, radiation-hardening wing).
 *
 * Source: arXiv:2509.20267 (2025).
 *
 * @module departments/electronics/concepts/radiation-hardening/bias-state-radiation-test-fidelity
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 123 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const biasStateRadiationTestFidelity: RosettaConcept = {
  id: "elec-bias-state-radiation-test-fidelity",
  name: "Bias State Radiation Test Fidelity",
  domain: 'electronics',
  description:
    "Total-ionizing-dose damage depends on the device's electrical state during exposure, not on dose alone. Radiation creates electron-hole pairs in oxides; the oxide field sets how many escape initial recombination and drives the slow holes toward an interface, where some are trapped as positive charge while interface traps build up. A part irradiated with its leads shorted can thus look harder than it will be in service, so qualification irradiates under operating or worst-case bias. Under standard bias conditions, silicon photonic Mach-Zehnder modulators exposed to 10-keV X-ray irradiation, which mimics cumulative ionization effects in space flight, exhibited significantly reduced bandwidth, a corresponding eye closure and baud rate dependent increases in the estimated error rate, attributed to hole trapping at the silicon/silicon dioxide waveguide interfaces and fast traps with energies near the conduction band edge; irradiated with all leads grounded, they showed no radiation sensitivity to the electro-optic response (arXiv 2509.20267, 2025). Distinct from the cumulative dose budget, which maps dose to parameter drift as a function of dose alone, this makes bias during exposure a test variable. Bias during irradiation belongs in the test specification of every oxide-bearing part bound for orbit or an accelerator.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "elc-1.5-cumulative-tid-dose-budget",
      description: "The dose budget maps accumulated dose to drift; the bias rule says that mapping must be measured under operating bias, because damage per unit dose depends on the field during exposure.",
    },
    {
      type: "cross-reference",
      targetId: "elc-1.10-radiation-hardening-germanium",
      description: "Both concern cumulative ionizing damage to flight electronics; the germanium primitive describes how dose degrades the circuit, and this concept describes how a ground test must be biased to see that degradation.",
    },
    {
      type: "cross-reference",
      targetId: "elec-displacement-damage-niel",
      description: "Displacement damage is the non-ionizing channel scaled by NIEL; this concept concerns the ionizing channel, where trapped oxide and interface charge depends on the electrical state during exposure.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
