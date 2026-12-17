import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const interestRates: RosettaConcept = {
  id: 'econ-interest-rates',
  name: 'Interest Rates',
  domain: 'economics',
  description: 'An interest rate is the price of using money over time: the percentage of a loan\'s principal that a borrower pays a lender each year, and the reward a saver earns for postponing spending. ' +
    'In the market for loanable funds, savers supply funds and borrowers demand them, and the rate moves toward the level at which the two are equal. ' +
    'Effects: a higher rate rewards saving and raises the cost of borrowing, so households buy fewer homes and cars on credit and firms drop projects whose return no longer clears the rate; a lower rate does the opposite and encourages spending. ' +
    'Bond prices move inversely: when rates rise, existing bonds paying the old, lower coupon fall in price. ' +
    'Nominal vs. real: the Fisher equation (Irving Fisher) gives the real rate as approximately the nominal rate minus expected inflation, so a 5% loan with 3% inflation costs about 2% in real terms, and when inflation exceeds the nominal rate, savers lose purchasing power. ' +
    'Rates differ by risk (riskier borrowers pay a premium) and by term (longer loans usually pay more, as the yield curve shows). ' +
    'Central banks set a short-term policy rate, such as the target range for the federal funds rate in the US, which feeds through to the rates banks charge and pay.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'econ-banking-credit',
      description: 'Banking defines interest as the price of credit set by loanable funds; this concept follows how that price changes saving, borrowing and investment',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-inflation',
      description: 'Expected inflation is built into nominal rates, and the real rate -- nominal minus inflation -- is what borrowing actually costs',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-fiscal-monetary-policy',
      description: 'Monetary policy works by moving short-term policy rates, which pass through to the rates households and firms face',
    },
  ],
  // Position: the price of credit applied to everyday saving and borrowing, fairly concrete
  complexPlanePosition: {
    real: 0.65,
    imaginary: 0.4,
    magnitude: Math.sqrt(0.65 ** 2 + 0.4 ** 2),
    angle: Math.atan2(0.4, 0.65),
  },
};
