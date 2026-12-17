import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const breakEvenAnalysis: RosettaConcept = {
  id: 'bus-break-even-analysis',
  name: 'Break-Even Analysis',
  domain: 'business',
  description: 'Break-even analysis finds the output level at which total revenue equals total costs, so the business makes neither a profit nor a loss. ' +
    'It splits costs into fixed costs, which do not change with output (rent, insurance, salaries), and variable costs, which rise with each unit made (materials, packaging). ' +
    'Each unit sold earns a contribution margin: price minus variable cost per unit, the amount left to cover fixed costs and then to produce profit. ' +
    'Break-even quantity = fixed costs / (price - variable cost per unit). ' +
    'Example: with fixed costs of $12,000 a month, a price of $25 and a variable cost of $10, each unit contributes $15, so the break-even point is 800 units, or $20,000 of sales. ' +
    'To reach a target profit, add it to the fixed costs: a $3,000 monthly profit needs (12,000 + 3,000) / 15 = 1,000 units. ' +
    'On a break-even chart the total revenue and total cost lines cross at the break-even point, with losses below that volume and profits above it. ' +
    'The margin of safety is how far actual sales exceed break-even sales. ' +
    'The model assumes a constant price and unit cost, a single product or fixed sales mix, and that everything made is sold, so it is a planning estimate rather than a forecast.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'stat-income-statement',
      description: 'Break-even analysis regroups the costs on an income statement into fixed and variable to find the sales at which net income is zero',
    },
    {
      type: 'cross-reference',
      targetId: 'math-functions',
      description: 'Total revenue and total cost are linear functions of output; the break-even point is where their graphs intersect',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-business-planning',
      description: 'A business plan\'s financial projections report the break-even point to show how soon a venture can cover its costs',
    },
  ],
  // Position: concrete arithmetic on fixed and variable costs, an entry-level tool
  complexPlanePosition: {
    real: 0.65,
    imaginary: 0.2,
    magnitude: Math.sqrt(0.65 ** 2 + 0.2 ** 2),
    angle: Math.atan2(0.2, 0.65),
  },
};
