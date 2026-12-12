/**
 * Monotone Allocation Critical Payment -- mathematics concept (Q4-2026 arXiv picks scan, Algebra wing).
 *
 * Source: arXiv:2610.37504 (2026).
 *
 * @module departments/mathematics/concepts/monotone-allocation-critical-payment
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 78 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const monotoneAllocationCriticalPayment: RosettaConcept = {
  id: "math-monotone-allocation-critical-payment",
  name: "Monotone Allocation Critical Payment",
  domain: 'mathematics',
  description:
    "A mechanism collects private reports and applies an allocation rule (who is served) and a payment rule (what each pays). It is strategyproof when truthful reporting maximises every agent's utility (value minus payment) whatever the others report, and individually rational when a truthful agent never ends with negative utility. For an agent with one private value and an accept-or-reject outcome, the criterion is: the rule must be monotone, so raising the reported value can never turn acceptance into rejection, and an accepted agent pays its critical value, the lowest report at which it would still be accepted with every other input fixed, while a rejected agent pays nothing. A misreport then only keeps the outcome or worsens it. A study (arXiv 2610.37504, 2026) builds a strategyproof deep RL mechanism for online resource allocation whose rule is a monotonic neural network paired with a generalised critical payment, and reports, on a four-resource stream with two partner pairs that a linear difference cannot represent, 97.8% of an offline welfare upper bound against 93.8% for a linear learner. Distinct from the College's VCG-style bidding market for agent labour, this concept states the criterion that makes a single-valued accept-or-reject rule, learned ones included, truthful.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python an allocation rule is a function accept(bid, others) returning a bool, and the critical payment is a plain bisection loop on bid.value over [0, reported value] with every other input held fixed. A short numpy script then samples misreports for random true values and checks that utility, value minus payment when accepted and zero otherwise, never exceeds the truthful utility: an empirical strategyproofness audit.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores a bid as a struct {value, duration, demand} and the rule as a std::function taking a const Bid reference and returning bool. Monotonicity is built in by passing raw weights through std::exp so the weight on value is positive and the weights on duration and demand enter with a minus sign. The critical payment is a bisection with std::midpoint on the value field of a copied Bid until the bracket is narrower than 1e-6.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the rule is a closure (lambda (bid others) ...) and the critical payment is a higher-order function (critical-value rule bid others) that bisects on the value slot of a copied bid structure. Because rules are data, a macro can wrap any rule in a monotonicity check that sweeps the value upward in a loop and signals an error at the first accept-to-reject flip, before the rule is ever priced.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "ai-computation-strategic-confidence-miscalibration",
      description: "Both ask whether an agent reports truthfully when its payoff depends on the report; there honest confidence fails to be an equilibrium, here monotonicity plus a critical payment make truth-telling a dominant strategy.",
    },
    {
      type: "analogy",
      targetId: "math-tail-integral-moment-representation",
      description: "Myerson's payment identity charges v times x(v) minus the area under the monotone allocation curve x up to v, an area-under-a-monotone-curve identity like the layer-cake formula, collapsing to the critical value for accept-or-reject rules.",
    },
    {
      type: "cross-reference",
      targetId: "math-optimal-transport",
      description: "Matching indivisible units one-to-one with agents to maximise welfare is the assignment problem of discrete optimal transport, whose dual potentials act as prices on agents and units; a critical payment is likewise a threshold price.",
    },
    {
      type: "cross-reference",
      targetId: "math-discrete-convex-analysis",
      description: "Allocating indivisible resources is optimisation over integer points; discrete convex analysis describes valuations for which welfare maximisation behaves well, the efficiency side complementing the incentive criterion taught here.",
    },
    {
      type: "cross-reference",
      targetId: "math-pareto-nash-equilibrium-scalarization",
      description: "Monotone allocation with critical payments makes truth-telling maximise utility for a single-valued agent facing an accept-or-reject outcome; Pareto-Nash equilibrium scalarization handles vector payoffs, showing that in multi-objective Markov games these equilibria are the Nash equilibria of scalarized games with strictly positive weights.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
