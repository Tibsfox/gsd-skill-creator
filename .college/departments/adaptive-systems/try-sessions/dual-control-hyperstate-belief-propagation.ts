/**
 * Dual Control Hyperstate Belief Propagation try-session (November-2026 arXiv).
 *
 * @module departments/adaptive-systems/try-sessions/dual-control-hyperstate-belief-propagation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const dualControlHyperstateBeliefPropagationSession: TrySessionDefinition = {
  id: "adaptive-systems-dual-control-hyperstate-belief-propagation-first-steps",
  title: "Dual Control: When a Probe Pays for Itself",
  description:
    "Work a scalar plant with an unknown input gain by hand and with a short simulation: update the belief, compare certainty-equivalent and cautious inputs, then plan two steps over the hyperstate and watch a probing input win. The example is this session's own illustration; the last step ties it to the paper (arXiv 2611.11088, 2026).",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the plant x(t+1) = x(t) + theta u(t) + w(t), with noise w ~ N(0, 1) and an unknown gain theta whose current belief is Gaussian with mean m and variance P. After applying u and observing y = x(t+1) - x(t), the posterior variance satisfies 1/P_new = 1/P + u^2. Starting from P = 1, compute P_new for u = 0, 1 and 2.",
      expectedOutcome:
        "P_new = 1 for u = 0, 0.5 for u = 1 and 0.2 for u = 2. A zero input teaches nothing about theta and larger inputs teach more, so the input chosen to regulate the state also sets how informative the next observation is. The triple (x, m, P), state plus belief, is the hyperstate.",
      hint: "This is Bayesian linear regression with a single observation whose regressor is u and whose noise variance is 1.",
      conceptsExplored: ["adaptive-systems-dual-control-hyperstate-belief-propagation"],
    },
    {
      instruction:
        "One step ahead, the expected squared next state is E[x(t+1)^2] = (x + m u)^2 + P u^2 + 1. With x = 1, m = 1 and P = 1, evaluate it for the certainty-equivalent input u = -x/m, which treats m as the true gain, and for the minimizing input u = -m x/(m^2 + P).",
      expectedOutcome:
        "Certainty equivalence gives u = -1 and expected cost 0 + 1 + 1 = 2. The minimizer is u = -0.5 with expected cost 0.25 + 0.25 + 1 = 1.5. Accounting for the variance P makes the controller cautious: it uses a smaller input because the input multiplies an uncertain gain.",
      hint: "Differentiate (x + m u)^2 + P u^2 with respect to u and set the result to zero.",
      conceptsExplored: ["adaptive-systems-dual-control-hyperstate-belief-propagation","adaptive-systems-self-tuning-regulator"],
    },
    {
      instruction:
        "Now set the belief mean to m = 0, keeping P = 1 and x = 1. Find the one-step minimizing input, the resulting expected cost, and the belief after the step.",
      expectedOutcome:
        "The cautious input is u = -m x/(m^2 + P) = 0, the expected cost is 1 + 0 + 1 = 2, and with u = 0 the belief is unchanged: mean 0, variance 1. The certainty-equivalent formula -x/m is not even defined. The next step faces the same belief again, so a planner that looks one step ahead never learns theta and never regulates; planning over the belief is the way out.",
      hint: "Use the first step: an input of zero leaves the variance where it was.",
      conceptsExplored: ["adaptive-systems-dual-control-hyperstate-belief-propagation","adaptive-systems-self-tuning-regulator"],
    },
    {
      instruction:
        "Plan two steps: minimize E[x(1)^2 + x(2)^2] from x(0) = 1, m = 0, P = 1. The second input may depend on the updated hyperstate (x(1), m1, P1). Show that the best second-stage expected cost is 1 + x(1)^2 P1/(m1^2 + P1), then evaluate the two-step total for u(0) = 0.",
      expectedOutcome:
        "Substituting u = -m1 x/(m1^2 + P1) into (x + m1 u)^2 + P1 u^2 + 1 gives 1 + x^2 P1/(m1^2 + P1). With u(0) = 0: x(1) = 1 + w, so E[x(1)^2] = 2; the belief is unchanged (m1 = 0, P1 = 1), so the second stage costs 1 + E[x(1)^2] = 3. The total is 5.",
      hint: "After the substitution, x + m1 u = x P1/(m1^2 + P1); collect the two squared terms over a common denominator.",
      conceptsExplored: ["adaptive-systems-dual-control-hyperstate-belief-propagation"],
    },
    {
      instruction:
        "Probe instead. With u(0) = 0.5 the update gives P1 = 1/(1 + u(0)^2) and m1 = u(0) y/(1 + u(0)^2), where y = theta u(0) + w. Estimate the two-step total by simulation: draw theta ~ N(0, 1) and both noises, apply u(0), update the belief, apply the cautious second input, and average x(1)^2 + x(2)^2 over many draws. Repeat for u(0) = 1.",
      expectedOutcome:
        "The first-stage cost rises from 2 to 2.25, yet the total falls: about 4.88 for u(0) = 0.5 against 5 for u(0) = 0. For u(0) = 1 the total is about 5.34, so too large a probe costs more than it earns; a search over u(0) puts the best magnitude at roughly 0.4 to 0.45 with a total of about 4.87. The nonzero first input is optimal only because the plan knows the second input will use the sharper belief. No exploration reward was added to the cost.",
      hint: "Reuse the same random draws for every u(0) so sampling noise does not blur the comparison; a few million draws bring each estimate within about 0.01.",
      conceptsExplored: ["adaptive-systems-dual-control-hyperstate-belief-propagation","data-science-bayesian-optimal-experimental-design"],
    },
    {
      instruction:
        "Compare with an open-loop plan that fixes both inputs in advance. Then x(2) = 1 + theta (u(0) + u(1)) + w(0) + w(1). Under the prior theta ~ N(0, 1), compute E[x(1)^2 + x(2)^2] as a function of the two fixed inputs and minimize it.",
      expectedOutcome:
        "E[x(1)^2] = 2 + u(0)^2 and E[x(2)^2] = 3 + (u(0) + u(1))^2, so the total is 5 + u(0)^2 + (u(0) + u(1))^2, minimized at u(0) = u(1) = 0 with value 5. An open-loop plan sees no benefit in probing because it cannot use what the probe reveals; the improvement to about 4.87 comes entirely from optimizing a feedback policy that reacts to the anticipated belief update.",
      hint: "theta has mean 0 and variance 1 and is independent of the noises, so cross terms vanish.",
      conceptsExplored: ["adaptive-systems-dual-control-hyperstate-belief-propagation"],
    },
    {
      instruction:
        "Connect to the paper. From its abstract, state (a) how it approximates the hyperstate's evolution, (b) what it optimizes over and what that buys, (c) the convergence result it establishes, and (d) the two baselines it compares against.",
      expectedOutcome:
        "(a) By sampling uncertain dynamics and process noise over the prediction horizon, which the simulation here did in miniature. (b) Parameterized feedback policies, so future control decisions adapt to anticipated observations and belief updates and the controller accounts for the future value of information without explicit exploration incentives. (c) Almost-sure uniform convergence of the sample-average objective to the finite-horizon expected objective over a compact policy class. (d) Certainty equivalent control and an MPC that optimizes over open-loop control sequences rather than feedback policies; the approach is specialized to Bayesian linear regression, and the abstract reports benefits in both control performance and information gain.",
      hint: "Match each baseline to a step of this session: the certainty-equivalent input and the open-loop plan.",
      conceptsExplored: ["adaptive-systems-dual-control-hyperstate-belief-propagation"],
    },
  ],
};
