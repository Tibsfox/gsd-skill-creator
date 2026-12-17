import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const gdpGrowth: RosettaConcept = {
  id: 'econ-gdp-growth',
  name: 'GDP and Economic Growth',
  domain: 'economics',
  description: 'Gross domestic product (GDP) is the market value of all final goods and services produced within a country in a given period; intermediate goods, such as the flour in bread, are left out so that nothing is counted twice. ' +
    'Three approaches give the same total in principle: expenditure (GDP = C + I + G + NX: consumption, investment, government purchases and net exports), income (wages, profits, rents and interest) and production (value added at each stage). ' +
    'Nominal GDP uses current prices, so it rises with inflation alone; real GDP values output at base-year prices, and the GDP deflator (nominal / real × 100) links the two. ' +
    'Economic growth is the percentage change in real GDP; by the rule of 70, an economy growing 2% a year doubles its output in about 35 years. ' +
    'GDP per capita divides by population -- it is a mean, so like mean income it can rise while the median household gains little if growth goes mostly to the top. ' +
    'Limitations: GDP leaves out unpaid household work and leisure, measures the informal economy only through incomplete estimates, ignores environmental depletion and says nothing about distribution. ' +
    'Simon Kuznets, who built the first US national income accounts, warned that a nation\'s welfare can scarcely be inferred from national income: GDP measures output, not well-being.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'econ-money-functions',
      description: 'GDP adds output up at market prices with money as the unit of account, and real GDP needs a price index to undo changes in money\'s purchasing power',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-inequality-distribution',
      description: 'GDP per capita hides how output is shared; the Gini coefficient and Lorenz curve measure the distribution behind the average',
    },
    {
      type: 'cross-reference',
      targetId: 'data-measures-of-center',
      description: 'GDP per capita is a mean, so it shares the weakness of mean income -- a few very high values pull it above what the median household gets',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-inflation',
      description: 'Rising prices alone lift nominal GDP; the deflator that converts nominal into real GDP is a measure of inflation',
    },
  ],
  // Position: a measured aggregate built on prices and money, moderately advanced
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.55,
    magnitude: Math.sqrt(0.5 ** 2 + 0.55 ** 2),
    angle: Math.atan2(0.55, 0.5),
  },
};
