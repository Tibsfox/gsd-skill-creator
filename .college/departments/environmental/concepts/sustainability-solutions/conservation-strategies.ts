import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const conservationStrategies: RosettaConcept = {
  id: 'envr-conservation-strategies',
  name: 'Conservation Strategies',
  domain: 'environmental',
  description: 'Conservation strategies protect species and ecosystems against the drivers of biodiversity loss -- habitat loss, overexploitation, invasive species, pollution and climate change. ' +
    'Protected areas: parks and reserves on land and at sea. The 2022 Kunming-Montreal Global Biodiversity Framework set a target to conserve 30% of land and of ocean by 2030 ("30x30"). ' +
    'Reserve design: island biogeography predicts that larger, better-connected reserves hold more species; the "single large or several small" (SLOSS) debate weighs one big reserve against many small ones. ' +
    'Corridors and connectivity: strips of habitat, wildlife crossings and stepping-stone patches let populations move, exchange genes and shift their ranges as the climate changes. ' +
    'Species-focused work: recovery plans, protection from hunting and trade (CITES regulates international wildlife trade), and captive breeding -- the California condor fell to 27 birds in 1987, all taken into captivity, and has since been returned to the wild. ' +
    'Ex situ backups: seed banks such as the Svalbard Global Seed Vault store crop diversity away from where it grows. ' +
    'Restoration and rewilding: restoring degraded habitat and natural processes, sometimes by reintroducing missing species. ' +
    'People in conservation: community- and Indigenous-managed lands and payments for ecosystem services often succeed where fences alone fail.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'envr-biodiversity-loss',
      description: 'Conservation responds to the drivers of biodiversity loss -- the strategy follows from what is causing the decline',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-deforestation-land-use',
      description: 'Protected areas and corridors are the main tools against habitat loss from land-use change',
    },
    {
      type: 'cross-reference',
      targetId: 'envr-invasive-species',
      description: 'Preventing and removing invasive species is a core conservation task, especially on islands',
    },
  ],
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.3025 + 0.36),
    angle: Math.atan2(0.6, 0.55),
  },
};
