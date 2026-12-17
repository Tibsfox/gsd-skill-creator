import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const lifecycleAnalysis: RosettaConcept = {
  id: 'envr-lifecycle-analysis',
  name: 'Life Cycle Assessment',
  domain: 'environmental',
  description: 'Life cycle assessment (LCA) measures the environmental impact of a product or service over its whole life -- raw material extraction, manufacturing, transport, use, and disposal or recycling. ' +
    'Scope: cradle-to-grave covers the full life, cradle-to-gate stops at the factory gate, and cradle-to-cradle loops materials back into new products. ' +
    'Four phases (ISO 14040 and 14044): goal and scope definition, inventory analysis, impact assessment, and interpretation. ' +
    'Goal and scope: fixes the functional unit -- the service being compared, such as one liter of drink delivered rather than one bottle -- and the system boundary. ' +
    'Life cycle inventory (LCI): tallies the inputs (energy, materials, water, land) and outputs (emissions, waste) of every process in the system. ' +
    'Impact assessment (LCIA): converts inventory flows into impact categories using characterization factors -- global warming potential in kg CO₂-equivalent, acidification, eutrophication, water use, toxicity. ' +
    'Interpretation: finds hotspots, tests sensitivity to assumptions, and checks completeness. ' +
    'Lessons: impact often sits where intuition misses it -- for a gasoline car most energy is used while driving, and a reusable bag beats a disposable one only after enough reuses. ' +
    'Pitfalls: allocating impacts among co-products, data gaps and boundary choices can swing results; comparisons hold only with the same functional unit and boundaries, and ISO 14044 requires a critical review by a panel of interested parties for comparative claims disclosed to the public.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'envr-circular-economy',
      description: 'LCA quantifies the life-cycle thinking behind the circular economy, testing whether reuse, repair or recycling really lowers impact',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-lca-lifecycle',
      description: 'The materials department applies the same method to material and manufacturing choices; this concept covers the standard\'s phases and pitfalls',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-embodied-energy',
      description: 'Embodied energy is one inventory result of an LCA -- the energy used to extract, process and make a material',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-renewable-energy',
      description: 'LCOE compares energy sources by cost; LCA compares them by life-cycle emissions, including those from building panels and turbines',
    },
  ],
  // Position: formal quantitative method with standardized phases; more advanced than the circular economy it measures
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.7,
    magnitude: Math.sqrt(0.5 ** 2 + 0.7 ** 2),
    angle: Math.atan2(0.7, 0.5),
  },
};
