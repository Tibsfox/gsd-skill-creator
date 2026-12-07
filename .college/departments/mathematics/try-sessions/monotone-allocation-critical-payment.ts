/**
 * Monotone Allocation Critical Payment try-session (Q4-2026 arXiv picks scan).
 *
 * @module departments/mathematics/try-sessions/monotone-allocation-critical-payment
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const monotoneAllocationCriticalPaymentSession: TrySessionDefinition = {
  id: "math-monotone-allocation-critical-payment-first-steps",
  title: "Monotone Rules and Critical Payments: Making Truth the Best Report",
  description:
    "Price a handful of tiny allocation rules by hand, see which ones reward lying and why, and build up to the monotone-plus-critical-payment criterion that a learned neural rule can satisfy by construction.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A rule accepts an agent exactly when its reported value is at least 5, with all other inputs fixed. Accepted agents pay the critical value, rejected agents pay 0. The agent's true value is 8. Compute its utility (true value minus payment if accepted, else 0) when it reports 8, 4 and 20.",
      expectedOutcome:
        "Report 8: accepted, pays 5, utility 3. Report 4: rejected, utility 0. Report 20: accepted, pays 5, utility 3. No report beats the truthful utility of 3.",
      hint: "The critical value here is 5 whatever the agent reports, so the report only decides which side of 5 it lands on.",
      conceptsExplored: ["math-monotone-allocation-critical-payment"],
    },
    {
      instruction:
        "Keep the same accept-at-least-5 rule but make accepted agents pay their own reported value instead. The true value is still 8. Compute the utility of reporting 8 and of reporting 5.",
      expectedOutcome:
        "Report 8: pays 8, utility 0. Report 5: still accepted, pays 5, utility 3. Shading the report pays off, so pay-your-bid is not strategyproof: the payment must not move with the agent's own report once it clears the threshold.",
      hint: "Ask which part of the payment the agent controls.",
      conceptsExplored: ["math-monotone-allocation-critical-payment"],
    },
    {
      instruction:
        "Now break monotonicity: accept exactly when the reported value lies between 5 and 10 inclusive, and charge accepted agents 5, the lowest accepted value. An agent's true value is 12. Compute its utility when it reports 12 and when it reports 7.",
      expectedOutcome:
        "Report 12: rejected, utility 0. Report 7: accepted, pays 5, utility 7. Raising the report past 10 turns acceptance into rejection, and that non-monotonicity hands the agent a profitable lie.",
      hint: "A monotone rule never rejects a higher report after accepting a lower one.",
      conceptsExplored: ["math-monotone-allocation-critical-payment"],
    },
    {
      instruction:
        "Read a single-item auction through the same lens. The other bids are 3, 6 and 4, and the highest bid wins. Find the critical value of an agent that bids 9, its utility if its true value is 9, and its utility if its true value is 5 but it bids 7.",
      expectedOutcome:
        "The critical value is 6, the highest competing bid (ties aside), so the second-price auction is this criterion in disguise. True value 9: wins, pays 6, utility 3. True value 5 bidding 7: wins, pays 6, utility -1, worse than the 0 from truthful losing.",
      hint: "Hold the other bids fixed and lower the agent's bid until it stops winning.",
      conceptsExplored: ["math-monotone-allocation-critical-payment"],
    },
    {
      instruction:
        "Add a second report, a resource demand d. With capacity 4, accept exactly when d is at most 4 and the value v is at least 2d. Assume an agent that understates its demand receives too little resource and gets value 0, so only overstatement is a possible lie. The true type is v = 9, d = 2. Compute the critical value and utility when the agent reports d = 2, d = 3 and d = 4 (always v = 9).",
      expectedOutcome:
        "d = 2: critical value 4, utility 5. d = 3: critical value 6, utility 3. d = 4: critical value 8, utility 1. The rule is monotone in both directions (higher value never hurts acceptance, larger demand never helps), so overstating demand only raises the price.",
      hint: "For fixed d the critical value is 2d.",
      conceptsExplored: ["math-monotone-allocation-critical-payment"],
    },
    {
      instruction:
        "Check Myerson's payment identity on the d = 2 case: with allocation x(z) = 1 when z is at least 4 and 0 otherwise, compute v x(v) minus the integral of x(z) from 0 to v, for v = 9.",
      expectedOutcome:
        "9 x 1 minus the area of the step from 4 to 9, which is 5, gives 4: exactly the critical value. For an accept-or-reject rule the area formula and the critical payment agree.",
      hint: "The integral of a 0/1 step function is the length of the interval where it equals 1.",
      conceptsExplored: ["math-monotone-allocation-critical-payment","math-tail-integral-moment-representation"],
    },
    {
      instruction:
        "Build a tiny monotone network: h = relu(2v - 3d - 1), accept when h is at least 1. Explain why it is monotone by construction, then find the critical value for d = 2 and d = 3. Finally compare with what the cited paper's abstract reports for its monotonic neural rule.",
      expectedOutcome:
        "The weight on v is positive, the weight on d is negative and relu is nondecreasing, so acceptance can only rise with v and fall with d. Accept means 2v - 3d - 1 is at least 1, so the critical value is (3d + 2)/2: 4 for d = 2 and 5.5 for d = 3. The paper pairs such a rule with a generalised critical payment and reports, on a four-resource stream with two partner pairs that a linear difference cannot represent, 97.8% of an offline welfare upper bound, against 93.8% for a linear learner and 89.0% for first-come, first-served; imitation training reaches 97.5% in only 261 seconds, about 89 times faster than RL.",
      hint: "relu(a) is at least 1 exactly when a is at least 1.",
      conceptsExplored: ["math-monotone-allocation-critical-payment"],
    },
  ],
};
