import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const biodiversityResilience: RosettaConcept = {
  id: 'envr-biodiversity-resilience',
  name: 'Biodiversity and Ecosystem Resilience',
  domain: 'environmental',
  description: 'Species richness acts as ecosystem insurance: the more species that can perform a function, the more likely that function survives a disturbance or a changing climate. ' +
    'Redundancy makes diverse ecosystems more resilient; the insurance hypothesis explains when and why. ' +
    'Functional redundancy: several species do the same job -- fix nitrogen, pollinate, graze algae -- so losing one need not halt the process. ' +
    'Response diversity: redundancy protects only if those species react differently to drought, heat, disease or harvest; species that fail together give no insurance. ' +
    'Portfolio effect: when species fluctuate independently, their ups and downs partly cancel (statistical averaging), and compensatory dynamics, where declines in some are offset by gains in others, strengthen the effect, so total biomass varies less relative to its mean than single populations do. ' +
    'Evidence: long-term grassland experiments at Cedar Creek, Minnesota, led by David Tilman, found that more diverse plots had more stable year-to-year biomass and held up better through drought. ' +
    'Resistance and resilience: resistance is how little a system changes under disturbance; resilience is how fast it recovers, or, in Holling\'s ecological sense, how large a shock it absorbs before shifting to a different state. ' +
    'Regime shifts: past a threshold, kelp forests can flip to urchin barrens and coral reefs to algae-dominated reefs; the rivet-popper hypothesis warns that losses may look harmless until function suddenly fails.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'envr-biodiversity-loss',
      description: 'Develops the claim in biodiversity loss that diverse ecosystems withstand disturbance, showing how redundancy and differing responses supply the insurance.',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-succession',
      description: 'Resilience is measured by recovery after disturbance, and succession describes that recovery as species recolonize from seed banks and nearby patches.',
    },
    {
      type: 'analogy',
      targetId: 'econ-investing-risk',
      description: 'The insurance effect is diversification: species that fluctuate out of step steady total ecosystem function as uncorrelated assets steady a portfolio.',
    },
  ],
  // Position: ecological theory one step past biodiversity loss; stability mechanisms add complexity
  complexPlanePosition: {
    real: 0.65,
    imaginary: 0.5,
    magnitude: Math.sqrt(0.65 ** 2 + 0.5 ** 2),
    angle: Math.atan2(0.5, 0.65),
  },
};
