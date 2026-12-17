import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const environmentalImpactTech: RosettaConcept = {
  id: 'tech-environmental-impact-tech',
  name: 'Environmental Impact of Digital Technology',
  domain: 'technology',
  description:
    'Digital technology looks weightless but has a physical footprint across its life cycle. ' +
    'Making devices requires mining metals such as copper, gold, cobalt, tantalum and rare earths, energy-intensive chip fabrication and large volumes of water; for a typical smartphone, most of the lifetime carbon footprint comes from manufacturing rather than charging. ' +
    'In use, devices, networks and data centres draw electricity; International Energy Agency estimates put data centres at around 1-2% of global electricity use, with demand rising as artificial-intelligence workloads grow. ' +
    'Data centres report efficiency as power usage effectiveness (PUE), total facility energy divided by the energy delivered to IT equipment, where 1.0 is the ideal. ' +
    'Efficiency gains can be offset by the rebound effect, or Jevons paradox: cheaper computing invites more use. ' +
    'At end of life, electronic waste is one of the fastest-growing waste streams; the Global E-waste Monitor 2024 counted about 62 million tonnes generated in 2022, of which less than a quarter was documented as properly collected and recycled. ' +
    'Informal recycling exposes workers to lead, mercury and fumes from burning plastics. ' +
    'Responses include longer device lifetimes, repairable designs and right-to-repair laws, refurbishment, take-back schemes and renewable power for data centres.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'tech-networks-internet',
      description: 'Networks and the data centres behind internet services are where much of digital technology\'s operating energy is used.',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-lca-lifecycle',
      description: 'Life cycle assessment is the method that shows most of a device\'s footprint often lies in manufacturing rather than use.',
    },
    {
      type: 'cross-reference',
      targetId: 'mfab-recycling-end-of-life',
      description: 'Recovering e-waste depends on how well the metals and plastics in electronics can be separated and recycled.',
    },
  ],
  // Position: societal consequences of digital hardware, alongside digital citizenship and AI
  complexPlanePosition: {
    real: 0.45,
    imaginary: 0.7,
    magnitude: Math.sqrt(0.45 ** 2 + 0.7 ** 2),
    angle: Math.atan2(0.7, 0.45),
  },
};
