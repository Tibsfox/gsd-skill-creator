import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const costBenefitAnalysis: RosettaConcept = {
  id: 'bus-cost-benefit-analysis',
  name: 'Cost-Benefit Analysis',
  domain: 'business',
  description: 'Cost-benefit analysis (CBA) is a systematic way to decide whether an action is worth taking: list everything it costs and everything it gains, express both in money and compare. ' +
    'Steps: define the options, including doing nothing as the baseline; identify the costs and benefits of each relative to that baseline; value them in money; discount future amounts to present value; and compare. ' +
    'Decision rules: go ahead when the net benefit (benefits minus costs) is positive, or equivalently when the benefit-cost ratio is greater than 1; among several options, prefer the largest net benefit. ' +
    'Costs are opportunity costs -- what the money, time and staff could have achieved elsewhere -- while sunk costs, already spent whatever is decided, are left out. ' +
    'Example: a $20,000 machine that saves $6,000 a year in labor for five years brings $30,000 of benefits, a ratio of 1.5 before discounting. ' +
    'Intangibles such as morale, reputation or safety are hard to price; analysts estimate them from what people are willing to pay or list them beside the numbers. ' +
    'Social cost-benefit analysis, used by governments to appraise regulations and public projects, also counts externalities. ' +
    'Sensitivity analysis checks whether the decision changes when uncertain estimates change, and a positive total can still hide who gains and who loses.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'econ-opportunity-cost',
      description: 'Every cost in the analysis is an opportunity cost -- the value the same resources would have produced in their best alternative use',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-investment-appraisal',
      description: 'Discounting future costs and benefits uses the same present-value arithmetic that investment appraisal applies in net present value',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-market-failures',
      description: 'Social cost-benefit analysis adds externalities -- costs and benefits that fall on third parties outside the transaction',
    },
  ],
  // Position: a concrete decision procedure resting on opportunity cost, fairly basic
  complexPlanePosition: {
    real: 0.65,
    imaginary: 0.3,
    magnitude: Math.sqrt(0.65 ** 2 + 0.3 ** 2),
    angle: Math.atan2(0.3, 0.65),
  },
};
