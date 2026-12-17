import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const unemployment: RosettaConcept = {
  id: 'econ-unemployment',
  name: 'Unemployment',
  domain: 'economics',
  description: 'A person is unemployed when they have no job, are available for work and have actively looked for one recently; the labor force is the employed plus the unemployed. ' +
    'Unemployment rate = unemployed / labor force × 100. ' +
    'People not looking -- retirees, full-time students, carers and discouraged workers who have given up -- are outside the labor force, so the headline rate can fall without anyone finding work; broader measures add discouraged and involuntary part-time workers. ' +
    'Frictional unemployment is the short spell of search as people change jobs or enter the labor market. ' +
    'Structural unemployment comes from a mismatch between workers\' skills or location and the jobs available, as when technology or trade closes an industry. ' +
    'Cyclical unemployment rises in recessions, when spending falls short of the economy\'s capacity. ' +
    'The natural rate of unemployment is frictional plus structural unemployment, the rate when the economy is at potential output, so full employment never means zero unemployment. ' +
    'Milton Friedman and Edmund Phelps argued that holding unemployment below the natural rate only accelerates inflation, which is why the long-run Phillips curve is drawn vertical. ' +
    'Okun\'s law links unemployment to output: when real GDP grows more slowly than its trend, the unemployment rate rises. ' +
    'Long spells erode skills and income and cost output that is never recovered.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'econ-supply-demand',
      description: 'Labor is traded in a market like any other; a wage held above the market-clearing level leaves a surplus of workers looking for jobs',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-gdp-growth',
      description: 'Okun\'s law ties the two: real GDP growth below trend comes with rising unemployment',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-fiscal-monetary-policy',
      description: 'Stabilization policy targets cyclical unemployment, and the Phillips curve frames its short-run trade-off with inflation',
    },
  ],
  // Position: labor-market measurement and macro theory, moderately abstract
  complexPlanePosition: {
    real: 0.45,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.45 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.45),
  },
};
