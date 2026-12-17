import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const componentReliability: RosettaConcept = {
  id: 'elec-component-reliability',
  name: 'Component Reliability & Failure Mechanisms',
  domain: 'electronics',
  description:
    'Reliability R(t) is the probability that a part still works after time t, and the failure rate lambda is the fraction of surviving parts that fail per unit time. ' +
    'Over the life of a population lambda traces the bathtub curve: a falling infant-mortality region caused by manufacturing defects, a long useful life with a roughly constant rate, and a rising wear-out region. ' +
    'In the constant-rate region R(t) = exp(-lambda*t) and the mean time to failure is MTTF = 1/lambda (often quoted as MTBF); rates are often quoted in FIT, failures per 10^9 device-hours. ' +
    'Burn-in operates parts at elevated temperature and voltage before use, so that weak parts fail in the factory instead of in service. ' +
    'Failure rates rise with temperature, which the Arrhenius model expresses as an acceleration factor exp((E_a/k)*(1/T_use - 1/T_stress)) with activation energy E_a, and with voltage, current and power stress, so derating each part well below its ratings extends life. ' +
    'Common physical mechanisms include dielectric breakdown in capacitors, notably solid tantalum types, and electrolyte dry-out in aluminium electrolytics; electrochemical migration, in which metal ions (silver especially) move between biased conductors in the presence of moisture and grow conductive dendrites that short them; connector-contact degradation by fretting corrosion and insulating oxide films that raise contact resistance; solder-joint fatigue under thermal cycling; and electromigration in conductors carrying high current density.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'engr-failure-modes',
      description: 'Applies failure-mode thinking to electronic parts, adding a failure rate that changes over life and the physical mechanisms by which parts fail.',
    },
    {
      type: 'dependency',
      targetId: 'math-exponential-decay',
      description: 'Survival at a constant failure rate, R(t) = exp(-lambda*t), is exponential decay with lambda as the rate constant.',
    },
    {
      type: 'dependency',
      targetId: 'elec-passive-component-behavior',
      description: 'Capacitor dielectric breakdown and leakage act on the charge-storing element described there, often turning a bypass capacitor into a short across its rail.',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-design-for-reliability',
      description: 'Designing against fatigue, corrosion and thermal cycling addresses the same mechanisms that crack solder joints and degrade connector contacts.',
    },
  ],
  // Position: concrete failure mechanisms with a modest statistical model, below the mission-level reliability studies
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.45,
    magnitude: Math.sqrt(0.55 ** 2 + 0.45 ** 2),
    angle: Math.atan2(0.45, 0.55),
  },
};
