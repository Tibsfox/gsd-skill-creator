import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const safetyRisk: RosettaConcept = {
  id: 'engr-safety-risk',
  name: 'Safety & Risk',
  domain: 'engineering',
  description:
    'A hazard is anything that can cause harm; risk combines how likely the harm is with how severe it would be, written as risk = likelihood × severity. ' +
    'Risk assessment lists the hazards, rates each on a likelihood scale and a severity scale, and places it on a risk matrix that marks it low, medium or high; FMEA refines this with a risk priority number, severity × occurrence × detection. ' +
    'Risks are reduced in the order of the hierarchy of controls: eliminate the hazard, substitute something safer, add engineering controls such as guards and interlocks, then administrative controls, with personal protective equipment last. ' +
    'For structures and parts, the factor of safety is the failure load divided by the largest expected working load, covering uncertainty in loads, material strength, analysis and manufacture. ' +
    'It is kept low where weight is critical and loads are well known, such as 1.5 for aircraft structures, and set higher for pressure vessels and lifting equipment. ' +
    'Fail-safe design makes a failure leave the system in a safe state, and redundancy keeps it working when one element fails. ' +
    'Engineers must hold public safety paramount: in the 1981 Hyatt Regency walkway collapse in Kansas City, an unchecked design change doubled the load on a hanger connection, killing 114 people, and the engineers of record lost their licences.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'engr-material-properties',
      description: 'A factor of safety compares a material strength, such as yield or ultimate strength, with the working stress, so it starts from those properties.',
    },
    {
      type: 'cross-reference',
      targetId: 'engr-failure-modes',
      description: 'FMEA identifies how a design can fail; risk assessment then ranks each failure by likelihood and severity to decide which to control first.',
    },
    {
      type: 'cross-reference',
      targetId: 'engr-engineering-ethics',
      description: 'Risk assessment is how the ethical duty to hold public safety paramount is carried out in everyday design decisions.',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-design-for-reliability',
      description: 'Designing against fatigue, corrosion and wear lowers the likelihood of failure, one of the two factors in a risk rating.',
    },
  ],
  // Position: applied risk judgement; less abstract than the ethics codes it serves
  complexPlanePosition: {
    real: 0.4,
    imaginary: 0.7,
    magnitude: Math.sqrt(0.4 ** 2 + 0.7 ** 2),
    angle: Math.atan2(0.7, 0.4),
  },
};
