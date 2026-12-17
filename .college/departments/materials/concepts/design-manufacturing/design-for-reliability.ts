import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const designForReliability: RosettaConcept = {
  id: 'mfab-design-for-reliability',
  name: 'Design for Reliability',
  domain: 'materials',
  description:
    'Reliability is the probability that a part performs its function for a stated time under stated conditions; designing for it means designing against the mechanisms that make parts fail in service. ' +
    'Fatigue: stresses cycled well below the yield strength start cracks at stress concentrations and grow them until fracture. ' +
    'The S-N (Wöhler) curve plots life against stress amplitude; many steels show an endurance limit below which life is effectively unlimited, while aluminium alloys have none and are designed for a finite life. ' +
    'Countermeasures are generous fillet radii, smooth surfaces and compressive surface stress from shot peening. ' +
    'Corrosion is electrochemical: dissimilar metals joined through an electrolyte form a galvanic cell that attacks the less noble one, and pitting and stress-corrosion cracking attack locally; designers choose resistant alloys, insulate dissimilar metals, drain water traps, apply coatings or fit sacrificial zinc anodes. ' +
    'Wear from sliding or abrasive particles is reduced by harder surfaces, surface treatments and lubrication. ' +
    'Thermal cycling strains joints between materials with different expansion coefficients, a leading cause of cracked solder joints in electronics. ' +
    'Reliability engineering adds the bathtub curve (early failures, a constant random failure rate, then wear-out), derating, redundancy and accelerated life testing.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'mfab-mechanical-properties',
      description: 'Fatigue and wear are judged against strength and hardness, so designing against them starts from the mechanical properties of the material.',
    },
    {
      type: 'cross-reference',
      targetId: 'chem-oxidation-reduction',
      description: 'Corrosion is a redox reaction: the more active metal is oxidized and loses electrons, which is why a sacrificial zinc anode protects steel.',
    },
    {
      type: 'cross-reference',
      targetId: 'engr-failure-modes',
      description: 'FMEA lists how a design can fail; design for reliability then removes or slows each listed mechanism through material, geometry and protection.',
    },
  ],
  // Position: integrates several failure mechanisms; between DFM and quality control in complexity
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.65,
    magnitude: Math.sqrt(0.5 ** 2 + 0.65 ** 2),
    angle: Math.atan2(0.65, 0.5),
  },
};
