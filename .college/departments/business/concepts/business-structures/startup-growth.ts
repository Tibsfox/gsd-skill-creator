import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const startupGrowth: RosettaConcept = {
  id: 'bus-startup-growth',
  name: 'Startup Funding and Growth',
  domain: 'business',
  description: 'Where lean-startup practice tests an idea with minimum viable products and pivot-or-persevere decisions, the growth view follows the company through its lifecycle, each stage needing different money and meeting different problems. ' +
    'At the idea or pre-seed stage founders pay their own way, from savings, early revenue (bootstrapping) or friends and family. ' +
    'At seed stage, angels, accelerators, grants or crowdfunding pay for building the product and finding product-market fit, often through a cash-negative stretch called the valley of death. ' +
    'Once fit is found, venture capital rounds (Series A, B, C and later) fund expansion; each round sells equity at a valuation, diluting the founders, and venture investors count on a few very large successes to pay for many failures. ' +
    'Debt avoids dilution but needs cash flow or collateral young firms rarely have. ' +
    'Scaling brings its own problems: hiring fast while keeping the culture, replacing founder improvisation with processes and managers, keeping unit economics positive as customers get dearer to acquire, and building operations for far larger volume. ' +
    'Pivots -- a change of customer segment, problem, product or business model that keeps what was learned -- are cheapest early and harder once there are customers and staff. ' +
    'The lifecycle ends in maturity or an exit: acquisition, an initial public offering, or closure, the fate of most startups.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'bus-startups-entrepreneurship',
      description: 'Growth stages extend the lean-startup loop: product-market fit, runway and pivot-or-persevere decisions set when each new round of funding is raised',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-business-finance',
      description: 'Choosing between equity rounds and venture debt is the debt-versus-equity capital structure decision, made under a young firm\'s high risk',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-organizational-structure',
      description: 'Scaling past the founding team forces a startup to add managers and replace its flat structure with functional or divisional units',
    },
  ],
  // Position: staged funding and scaling decisions under uncertainty, more advanced than lean-startup basics
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.8,
    magnitude: Math.sqrt(0.5 ** 2 + 0.8 ** 2),
    angle: Math.atan2(0.8, 0.5),
  },
};
