import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const forming: RosettaConcept = {
  id: 'mfab-forming',
  name: 'Forming Processes',
  domain: 'materials',
  description:
    'Forming shapes metal by plastic deformation: forces push the material past its yield strength so it flows into a new shape without melting, and bulk forming loses little material as scrap. ' +
    'Hot working, above the recrystallization temperature, needs lower forces and allows large deformations because new grains form as the metal deforms, but oxide scale and cooling shrinkage give rougher surfaces and looser tolerances. ' +
    'Cold working at room temperature strain-hardens the metal, raising strength and hardness while lowering ductility, and gives better finish and accuracy; annealing restores ductility between stages. ' +
    'Rolling squeezes stock between rotating rolls to make plate, sheet, bar, rail and structural sections. ' +
    'Forging compresses a billet, usually hot, with a hammer or press in open dies or shaped closed dies; the grain flow follows the outline of the part, giving the fatigue and impact resistance needed in crankshafts, connecting rods and hand tools. ' +
    'Extrusion forces a billet through a die to make long products of constant cross-section, such as aluminium window frames and tubing, while drawing pulls wire or rod through a die. ' +
    'Sheet-metal operations shear (blanking, punching), bend, deep-draw and stamp thin sheet into panels, cans and enclosures; bends are over-bent to allow for elastic springback. ' +
    'Dies are costly, so forming pays off at high production volumes.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'mfab-mechanical-properties',
      description: 'Forming works between yield and fracture, so a metal\'s ductility sets how far it can be rolled, forged or drawn before it cracks.',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-microstructure',
      description: 'Cold work and recrystallization change the grain structure, which is why forming alters strength and why annealing between passes restores ductility.',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-machining',
      description: 'Forming makes near-net shapes with little scrap; machining then adds the precise features and tight tolerances that forming cannot hold.',
    },
  ],
  // Position: concrete shop-floor processes, level with casting and machining
  complexPlanePosition: {
    real: 0.75,
    imaginary: 0.4,
    magnitude: Math.sqrt(0.75 ** 2 + 0.4 ** 2),
    angle: Math.atan2(0.4, 0.75),
  },
};
