import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const lcaLifecycle: RosettaConcept = {
  id: 'mfab-lca-lifecycle',
  name: 'Life Cycle Assessment',
  domain: 'materials',
  description:
    'Life cycle assessment (LCA) quantifies the environmental impacts of a product from cradle to grave: ' +
    'raw material extraction → processing → manufacturing → distribution → use → end-of-life. ' +
    'Impact categories include global warming potential, energy consumption, water use, and toxicity. ' +
    'LCA reveals where in the lifecycle the greatest impacts occur, enabling targeted improvements. ' +
    'For materials choice it compares candidates per functional unit, so a lighter material with higher embodied energy can still win when it saves enough energy in use, as with aluminium in vehicle bodies over a long driving life. ' +
    'It is increasingly required for environmental product declarations and sustainable procurement decisions.',
  panels: new Map(),
  relationships: [
    {
      type: 'cross-reference',
      targetId: 'mfab-circular-economy',
      description: 'Circular-economy design targets the end-of-life stage that a life cycle assessment measures',
    },
    {
      type: 'cross-reference',
      targetId: 'engr-environmental-impact',
      description: 'Life cycle assessment is the quantitative method behind an environmental-impact assessment',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-lifecycle-analysis',
      description: 'The LCA method in full (ISO 14040 and 14044 phases, functional unit, inventory, impact assessment) is taught in environmental science; this concept applies it to materials.',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-embodied-energy',
      description: 'Embodied energy is the energy indicator an LCA reports for each material, alongside its other impact categories.',
    },
  ],
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.65,
    magnitude: Math.sqrt(0.3025 + 0.4225),
    angle: Math.atan2(0.65, 0.55),
  },
};
