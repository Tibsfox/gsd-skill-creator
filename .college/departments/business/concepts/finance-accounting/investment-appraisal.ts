import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const investmentAppraisal: RosettaConcept = {
  id: 'bus-investment-appraisal',
  name: 'Investment Appraisal',
  domain: 'business',
  description: 'Investment appraisal (capital budgeting) decides whether a long-term project is worth its upfront cost. ' +
    'Payback period: the time until cumulative cash inflows repay the initial outlay; it is simple, but it ignores the time value of money and the cash flows after payback. ' +
    'Return on investment (ROI) = (total gain - cost) / cost; it is easy to compare but also ignores timing. ' +
    'Net present value (NPV) discounts each future cash flow with PV = CF / (1 + r)^t, sums them and subtracts the initial investment; a positive NPV means the project adds value after covering the cost of capital. ' +
    'Example: invest $1,000 to receive $600 at the end of each of the next two years, discounted at 10%. PV = $545.45 + $495.87 = $1,041.32, so NPV = +$41.32; payback is about 1.7 years and simple ROI is 20%. ' +
    'The internal rate of return (IRR) is the discount rate at which NPV equals zero -- about 13.1% here -- and a project passes when it exceeds the cost of capital. ' +
    'IRR can mislead when ranking mutually exclusive projects or when cash flows change sign more than once, so NPV decides when the methods disagree. ' +
    'The discount rate, or hurdle rate, reflects the cost of capital and the project\'s risk.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'stat-compound-interest',
      description: 'Discounting reverses compounding: dividing a future cash flow by (1 + r)^t converts it into its present value',
    },
    {
      type: 'cross-reference',
      targetId: 'bus-business-finance',
      description: 'Business finance names NPV and IRR as capital budgeting tools; this concept shows how each is computed and when they disagree',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-interest-rates',
      description: 'Market interest rates set the floor for the discount rate -- when rates rise, distant cash flows are worth less and fewer projects pass',
    },
  ],
  // Position: discounted cash-flow methods, more advanced than single-period finance tools
  complexPlanePosition: {
    real: 0.6,
    imaginary: 0.55,
    magnitude: Math.sqrt(0.6 ** 2 + 0.55 ** 2),
    angle: Math.atan2(0.55, 0.6),
  },
};
