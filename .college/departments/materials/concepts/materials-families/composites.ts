import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const composites: RosettaConcept = {
  id: 'mfab-composites',
  name: 'Composite Materials',
  domain: 'materials',
  description: 'A composite combines a continuous matrix with a reinforcing phase to get properties neither has alone; beyond examples such as CFRP and concrete, the questions are how load passes between the phases and how their properties add up. ' +
    'Matrices may be polymer (epoxy, polyester), metal or ceramic; reinforcements may be particles, short fibers or continuous fibers of glass, carbon or aramid. ' +
    'The matrix binds and protects the fibers and transfers load into them by shear at the fiber-matrix interface. ' +
    'That interface must carry the shear, which is why fibers get sizings and coupling agents, yet a weaker interface can toughen a composite by deflecting cracks and letting fibers pull out. ' +
    'Because load builds up along a fiber from its ends, fibers shorter than a critical length never reach their full strength. ' +
    'For aligned continuous fibers loaded along their length, fiber and matrix stretch equally (isostrain) and the rule of mixtures gives E_c = V_f E_f + V_m E_m, where V is volume fraction. ' +
    'Loaded across the fibers, the phases carry equal stress (isostress) and the inverse rule 1/E_c = V_f/E_f + V_m/E_m gives a much lower modulus. ' +
    'These are the upper and lower bounds on stiffness; the gap between them makes aligned-fiber composites anisotropic, which is why laminates stack plies at several angles.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'mfab-ceramics-composites',
      description: 'Ceramics and composites introduces composites through CFRP and concrete; this concept explains load transfer and the rule of mixtures behind them',
    },
    {
      type: 'dependency',
      targetId: 'mfab-mechanical-properties',
      description: 'The rule of mixtures averages the elastic moduli of the phases and, approximately, their strengths, the mechanical properties measured in tensile tests',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-polymers',
      description: 'Most fiber composites use a polymer matrix such as epoxy, so polymer temperature limits and curing govern their use and processing',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-ceramics-glasses',
      description: 'Glass and ceramic fibers are common reinforcements, and ceramic-matrix composites use weak interfaces to make a brittle matrix tougher',
    },
  ],
  // Position: quantitative design rules for a material family, with anisotropic behavior
  complexPlanePosition: {
    real: 0.65,
    imaginary: 0.65,
    magnitude: Math.sqrt(0.65 ** 2 + 0.65 ** 2),
    angle: Math.atan2(0.65, 0.65),
  },
};
