import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const inflation: RosettaConcept = {
  id: 'econ-inflation',
  name: 'Inflation',
  domain: 'economics',
  description: 'Inflation is a sustained rise in the general price level, so each unit of money buys less; it is measured as the yearly percentage change in a price index. ' +
    'The consumer price index (CPI) prices a fixed basket of goods and services bought by typical urban households: CPI = basket cost this year / basket cost in the base year × 100, and the inflation rate is the percentage change in the CPI from one year to the next. ' +
    'The CPI tends to overstate the rise in living costs, because consumers switch away from goods that get dearer and quality improvements are hard to price. ' +
    'Real vs. nominal: a nominal value is in current money, and dividing it by the price index and multiplying by 100 gives the real value in base-year money; if a wage rises 4% while prices rise 3%, the real wage rises only about 1%. ' +
    'At 3% inflation, prices double in about 24 years (the rule of 72). ' +
    'Causes: demand-pull (spending outruns output), cost-push (input prices rise) and expectations that feed a wage-price spiral; in the long run the equation of exchange MV = PQ ties sustained inflation to money growing faster than output. ' +
    'Unexpected inflation shifts wealth from lenders to borrowers, and many central banks target about 2%.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'econ-money-functions',
      description: 'Inflation erodes money\'s store-of-value and unit-of-account functions, and the quantity theory introduced there explains it in the long run',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-interest-rates',
      description: 'Lenders build expected inflation into nominal rates, so the real interest rate is roughly the nominal rate minus inflation',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-fiscal-monetary-policy',
      description: 'Central banks raise policy rates to cool inflation, and the Phillips curve frames its short-run trade-off with unemployment',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-gdp-growth',
      description: 'The GDP deflator is a second price index -- it converts nominal GDP into real GDP',
    },
  ],
  // Position: price-index measurement and real vs. nominal values, mid-level
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.45,
    magnitude: Math.sqrt(0.6 ** 2 + 0.45 ** 2),
    angle: Math.atan2(0.45, 0.6),
  },
};
