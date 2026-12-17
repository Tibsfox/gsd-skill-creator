import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const ratesOfChange: RosettaConcept = {
  id: 'hist-rates-of-change',
  name: 'Rates of Historical Change',
  domain: 'history',
  description:
    'Change Over Time asks how fast a change was; this concept supplies the means to judge pace, distinguishing rapid transformation (a revolution, conquest or collapse that remakes institutions within years) from gradual evolution through small changes accumulated over generations. ' +
    'Fernand Braudel, in The Mediterranean (1949), separated three tempos: the almost motionless time of geography and environment, the slow rhythms of economies and societies, and the quick time of events; his 1958 essay named the slowest structures the longue durée. ' +
    'Layers of one society change at different speeds: the French Revolution ended the monarchy by 1792, while farming methods, regional languages and family life changed far more slowly. ' +
    'Labels can mislead: the Neolithic Revolution took thousands of years, and economic historians who revised British growth estimates downward recast the Industrial Revolution as a gradual acceleration more than a sudden take-off. ' +
    'Judging pace needs a quantity tracked over time, such as population, prices, literacy or urbanization, read for acceleration, for thresholds where slow pressure suddenly produces rapid change, and for lags, as when a law changes at once but social practice follows over decades. ' +
    'Whether a period shows rupture or continuity is often the historiographical debate itself, as over whether the Western Roman Empire fell or slowly transformed.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'hist-change-over-time',
      description: 'Change over time asks what changed and how fast; this concept supplies the tools for judging that pace and comparing tempos across layers of a society.',
    },
    {
      type: 'cross-reference',
      targetId: 'hist-long-term-change',
      description: 'Long-term change is the slow end of the scale; judging a rate means setting a development against the centuries-long trends around it.',
    },
    {
      type: 'cross-reference',
      targetId: 'hist-turning-points',
      description: 'A turning point is a fast change with lasting weight; comparing rates before and after an event tests whether it really redirected a trend.',
    },
    {
      type: 'cross-reference',
      targetId: 'hist-periodization',
      description: 'Period boundaries imply sudden breaks; because politics, economy and culture change at different rates, one boundary rarely fits all of them.',
    },
  ],
  // Position: an analytical refinement of change over time; mid-wing
  complexPlanePosition: {
    real: 0.55,
    imaginary: 0.55,
    magnitude: Math.sqrt(0.55 ** 2 + 0.55 ** 2),
    angle: Math.atan2(0.55, 0.55),
  },
};
