import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const supplyDemand: RosettaConcept = {
  id: 'bus-supply-demand',
  name: 'Supply & Demand',
  domain: 'business',
  description:
    'Supply and demand is the foundational model of market economics. ' +
    'Demand: as price rises, quantity demanded falls (law of demand). ' +
    'Supply: as price rises, quantity supplied rises (law of supply). ' +
    'Market equilibrium: where supply equals demand, determining price and quantity. ' +
    'Shifts in curves (not movements along them) occur when non-price factors change: income, preferences, input costs, technology.',
  panels: new Map(),
  relationships: [
    {
      type: 'cross-reference',
      targetId: 'econ-supply-demand',
      description: 'The economics department treats the same model in more depth, including curve shifts and elasticity',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-market-structures',
      description: 'Market structures describe how the number of sellers shapes the supply side of the model',
    },
  ],
  complexPlanePosition: {
    real: 0.85,
    imaginary: 0.15,
    magnitude: Math.sqrt(0.7225 + 0.0225),
    angle: Math.atan2(0.15, 0.85),
  },
};
