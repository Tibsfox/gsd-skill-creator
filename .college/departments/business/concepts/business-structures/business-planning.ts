import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const businessPlanning: RosettaConcept = {
  id: 'bus-business-planning',
  name: 'Business Planning',
  domain: 'business',
  description: 'A business plan is the written case for a venture: what it will sell, to whom, how it will make money and what it needs to get there. ' +
    'Market analysis sizes the opportunity and the competition -- the industry, the target customers and their needs, and often the total addressable market narrowed to the share the venture can realistically serve. ' +
    'The value proposition states which customer problem the product solves and why it beats the alternatives, including doing nothing. ' +
    'The revenue model says how money comes in: one-off sales, subscriptions, advertising, licensing, transaction fees or freemium upgrades, each with its own pricing and cost structure. ' +
    'Financial projections, typically for three to five years, forecast the income statement, cash flow and balance sheet, show the break-even point and state how much funding is needed and how it will be used. ' +
    'A full plan also covers operations, the management team and the main risks. ' +
    'Projections are only as good as their assumptions, so a sound plan states them openly and tests them with best-, base- and worst-case scenarios. ' +
    'Lean alternatives such as Alexander Osterwalder\'s one-page Business Model Canvas sketch the same elements quickly, and either form should be revised as customers respond.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'bus-marketing-fundamentals',
      description: 'Market analysis and the value proposition apply segmentation and customer needs from marketing to say who will buy and why',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-startups-entrepreneurship',
      description: 'A new venture uses its plan to turn an opportunity into testable assumptions and to raise money from lenders and investors',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-strategic-management',
      description: 'A business plan launches one venture; strategic management keeps setting and revising long-range direction for a running firm',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-break-even-analysis',
      description: 'Financial projections include the break-even volume -- the sales at which the venture stops losing money',
    },
  ],
  // Position: a concrete document that combines marketing and financial reasoning
  complexPlanePosition: {
    real: 0.65,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.65 ** 2 + 0.6 ** 2),
    angle: Math.atan2(0.6, 0.65),
  },
};
