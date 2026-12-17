import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const ceramicsGlasses: RosettaConcept = {
  id: 'mfab-ceramics-glasses',
  name: 'Ceramics and Glasses',
  domain: 'materials',
  description: 'Ceramics are inorganic, nonmetallic compounds -- oxides such as alumina, carbides such as silicon carbide, nitrides and silicates -- held together by ionic and covalent bonds, often a mix of both. ' +
    'Those bonds explain the familiar profile of hard, brittle and thermally stable: they are strong and directional or charge-balanced, giving high melting points and stiffness, and they leave no free electrons, so most ceramics are electrical insulators. ' +
    'Brittleness comes from the bonding too: dislocations barely move, because sliding one plane of ions over another brings like charges together and directional covalent bonds resist bending, so a ceramic cannot yield to blunt a crack. ' +
    'Its strength is therefore set by its largest flaw, as Griffith\'s fracture theory predicts: ceramics are far stronger in compression than in tension, their strength scatters widely and is described by Weibull statistics, and sudden temperature changes can crack them by thermal shock. ' +
    'Glasses are ceramics without long-range crystalline order. ' +
    'On cooling, a glass-forming melt such as silica does not crystallize at a fixed melting point; it becomes steadily more viscous until, at the glass transition temperature Tg, it turns rigid, and Tg shifts with cooling rate. ' +
    'Soda-lime glass adds network modifiers to silica to lower its working temperature, and tempering puts the surface into compression so cracks are harder to open.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'mfab-ceramics-composites',
      description: 'Ceramics and composites lists ceramics as hard, brittle and thermally stable; this concept explains those traits from bonding and flaws',
    },
    {
      type: 'dependency',
      targetId: 'chem-ionic-bonding',
      description: 'Ionic bonding gives ceramics their high melting points and, because like charges repel when planes slip, their brittleness',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-polymers',
      description: 'Amorphous polymers also pass through a glass transition, turning rigid and glassy below their own Tg',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-composites',
      description: 'Glass and ceramic fibers reinforce many composites, and ceramic-matrix composites add fibers to make ceramics less brittle',
    },
  ],
  // Position: explains a material family's properties from bonding and structure
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.65,
    magnitude: Math.sqrt(0.6 ** 2 + 0.65 ** 2),
    angle: Math.atan2(0.65, 0.6),
  },
};
