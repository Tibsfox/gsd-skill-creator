import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const priceMechanism: RosettaConcept = {
  id: 'econ-price-mechanism',
  name: 'The Price Mechanism',
  domain: 'economics',
  description: 'The price mechanism is how changing prices coordinate the plans of millions of people whom no one directs. ' +
    'Supply and demand shows where a price settles and that a rising price tells producers to make more and consumers to use less; the price mechanism asks why this works without a planner. ' +
    'Prices do three jobs at once: they inform (a higher price reports that something is scarcer without saying why), they motivate (it pays to produce more and use less) and they ration (the good goes to those willing and able to pay most). ' +
    'Friedrich Hayek\'s 1945 essay The Use of Knowledge in Society argued that economic knowledge is dispersed -- local knowledge of the particular circumstances of time and place -- so no central authority could gather it, while a price condenses it into one number anyone can act on. ' +
    'His example: when tin becomes scarcer, because a new use appears or a source fails, users economize on tin without needing to know which happened. ' +
    'This was Hayek\'s contribution to the socialist calculation debate opened by Ludwig von Mises in 1920 over whether a planned economy without market prices could allocate resources rationally. ' +
    'Prices coordinate only as well as they can move freely and include every cost: price controls, market power and externalities send false signals.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'econ-supply-demand',
      description: 'The price mechanism explains why the equilibrium price of supply and demand coordinates buyers and sellers who never consult each other',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-capitalism-market-economy',
      description: 'Market economies rely on price signals instead of a central plan, the coordination Adam Smith described as an invisible hand',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-market-failures',
      description: 'Externalities, public goods and information asymmetry are cases where prices leave out costs or knowledge, so the signal misleads',
    },
  ],
  // Position: an abstract account of decentralized coordination built on the supply-demand model
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.5 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.5),
  },
};
