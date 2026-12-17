import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const materialCost: RosettaConcept = {
  id: 'mfab-material-cost',
  name: 'Material Cost & Manufacturing Economics',
  domain: 'materials',
  description:
    'The cost of a manufactured part is the sum of material, processing (machine time, labour and energy), tooling spread over the production run, and overhead. ' +
    'Material cost is not the price per kilogram times the finished mass: it is the price of all the stock bought, including the share that leaves as chips, sprues and runners, trim and rejected parts. ' +
    'Material utilization, finished mass divided by purchased mass, measures that waste; aerospace calls its inverse the buy-to-fly ratio, and parts machined from solid billet can reach ratios of 10 or more. ' +
    'Near-net-shape processes such as casting, forging and additive manufacturing raise utilization, and selling sorted scrap back recovers part of the cost. ' +
    'Choosing a material means comparing cost per unit of function, not per kilogram: Ashby\'s material indices, such as cost per unit of stiffness or strength, often favour a dearer material that does the job with less mass. ' +
    'Process choice depends on volume: a mould or die has a large fixed cost but a low cost per part, while machining needs little tooling but costs more per part, so a break-even quantity separates them. ' +
    'Material prices also move with commodity markets, and scrap rates and stock held in inventory add hidden costs.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'mfab-machining',
      description: 'Machining shows material waste most plainly: every chip is bought stock that leaves as low-value scrap, which limits the utilization a part can reach.',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-dfm',
      description: 'Design for manufacturability turns these cost drivers into design rules: fewer parts, looser tolerances and processes matched to volume.',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-break-even-analysis',
      description: 'Choosing between a high-tooling and a low-tooling process is a break-even calculation of fixed cost against cost per unit.',
    },
  ],
  // Position: applied cost reasoning, just below DFM in the design-manufacturing wing
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.5,
    magnitude: Math.sqrt(0.6 ** 2 + 0.5 ** 2),
    angle: Math.atan2(0.5, 0.6),
  },
};
