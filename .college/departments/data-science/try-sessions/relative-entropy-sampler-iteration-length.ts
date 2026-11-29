/**
 * Relative Entropy Sampler Iteration Length try-session (October-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/relative-entropy-sampler-iteration-length
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const relativeEntropySamplerIterationLengthSession: TrySessionDefinition = {
  id: "data-science-relative-entropy-sampler-iteration-length-first-steps",
  title: "How Long Must a Proposal-Corrected Sampler Run?",
  description:
    "Work a two-state independence Metropolis-Hastings chain by hand, from importance weights through its exact convergence from the proposal, to relative entropy in many dimensions and a run whose output looks converged but is wrong. All logarithms are natural, so relative entropies are in nats.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take two states a and b with target pi = (0.5, 0.5) and proposal q = (0.9, 0.1). Compute the importance weight w = pi/q for each state and its average under q. Then suppose 10 proposal draws contain 9 copies of a and 1 of b: compare the raw fraction of b with the weighted (self-normalized importance sampling) estimate of pi(b), which is the weight on b divided by the total weight of all 10 draws.",
      expectedOutcome:
        "w(a) = 0.5/0.9 = 5/9, about 0.556, and w(b) = 0.5/0.1 = 5. The average under q is 0.9 * 5/9 + 0.1 * 5 = 0.5 + 0.5 = 1, as it must be for a ratio of normalized densities. The raw fraction of b is 1/10 = 0.1, which is the proposal's answer; the weighted estimate is 5 / (9 * 5/9 + 5) = 5/10 = 0.5, which is the target's. The weight is the whole correction.",
      hint: "A weight above 1 marks a state the proposal visits too rarely; a weight below 1 marks one it visits too often.",
      conceptsExplored: ["data-science-relative-entropy-sampler-iteration-length","data-science-causal-density-ratio","math-expected-value"],
    },
    {
      instruction:
        "Now run independence Metropolis-Hastings on the same pair: from the current state x, draw a proposal y from q and accept it with probability min(1, w(y)/w(x)); otherwise stay at x. Work out the acceptance probability for each move, then the one-step probabilities of going from a to b and from b to a, and check that pi = (0.5, 0.5) is left unchanged by a step.",
      expectedOutcome:
        "From a, a proposed b is accepted with probability min(1, 5 / (5/9)) = min(1, 9) = 1, so P(a to b) = 0.1 * 1 = 0.1. From b, a proposed a is accepted with probability (5/9)/5 = 1/9, so P(b to a) = 0.9 * 1/9 = 0.1. Each state is kept with probability 0.9. The flow from a to b is 0.5 * 0.1 = 0.05 and the flow back is 0.5 * 0.1 = 0.05, so the target is the stationary distribution.",
      hint: "The chain is reluctant to leave the high-weight state b: it rejects 8 of every 9 proposals to move to a. That reluctance is how it repays the proposal's neglect of b.",
      conceptsExplored: ["data-science-relative-entropy-sampler-iteration-length","data-science-piecewise-deterministic-markov-samplers"],
    },
    {
      instruction:
        "Start the chain at its proposal, so P(X_0 = b) = 0.1. Show that P(X_n = b) = 0.5 - 0.4 * 0.8^n and evaluate it at n = 1, 5, 10 and 20. Then compute the expected value of the running mean of the indicator of b over X_1 to X_n, which is 0.5 - 1.6 * (1 - 0.8^n)/n, for n = 10 and n = 100.",
      expectedOutcome:
        "Each step multiplies the gap to 0.5 by 1 - 0.1 - 0.1 = 0.8, and the starting gap is 0.1 - 0.5 = -0.4. So P(X_n = b) is 0.18 at n = 1, about 0.369 at n = 5, 0.457 at n = 10 and 0.495 at n = 20. The expected running mean is about 0.357 at n = 10 and 0.484 at n = 100: the mean still carries its early draws, so its bias (0.143, then 0.016) shrinks only like 1.6/n, long after the chain's current state has forgotten the start.",
      hint: "Here 0.8 = 1 - 1/5, one minus the reciprocal of the largest weight. The expected absolute error of the mean is at least the size of its bias.",
      conceptsExplored: ["data-science-relative-entropy-sampler-iteration-length","math-exponential-decay"],
    },
    {
      instruction:
        "Compute the relative entropy of the target from the proposal, the sum over states of pi * ln(pi/q), and notice that it is the average of ln w over the target. For comparison compute the other direction, the sum over states of q * ln(q/pi).",
      expectedOutcome:
        "ln w(a) = ln(5/9), about -0.588, and ln w(b) = ln 5, about 1.609. Their average under the target is 0.5 * (-0.588) + 0.5 * 1.609 = 0.511 nats, exactly ln(5/3). The other direction gives 0.9 * ln 1.8 + 0.1 * ln 0.2 = 0.529 - 0.161 = 0.368 nats. Relative entropy is not symmetric, and the first direction is the one that reads off the average log weight of a draw from the target.",
      hint: "Use natural logarithms. Check: 0.5 * ln(5/9) + 0.5 * ln 5 = 0.5 * ln(25/9) = ln(5/3).",
      conceptsExplored: ["data-science-relative-entropy-sampler-iteration-length","math-logarithmic-scales"],
    },
    {
      instruction:
        "Go to high dimension: let a point have d independent coordinates, each with the same two-state target and proposal, so the weight of a point is the product of its coordinate weights. For d = 20 and d = 100 compute the relative entropy, the log of the largest possible weight, and the standard deviation of the log weight of a target draw (each coordinate contributes a standard deviation of ln 3, about 1.099). What happens to the ratio of standard deviation to mean as d grows?",
      expectedOutcome:
        "Log weights add, so the relative entropy is d * 0.511: 10.22 nats at d = 20 and 51.08 nats at d = 100. The largest weight is 5^d, with log d * 1.609: 32.19 at d = 20 (5^20 is about 9.5 * 10^13) and 160.94 at d = 100. The standard deviation is sqrt(d) * 1.099: 4.91 at d = 20 and 10.99 at d = 100, so its ratio to the mean falls from 0.48 to 0.22, like 2.15/sqrt(d). Relative to its mean, the log weight of a target draw becomes ever more predictable as d grows, and that mean is the relative entropy, far below the worst case: at d = 20 it is 10.22 plus or minus 4.91 against a maximum of 32.19.",
      hint: "The two possible values of ln w are ln 9 = 2.197 apart, and a fair two-point distribution has standard deviation half its gap, ln 3. Independent coordinates add variances.",
      conceptsExplored: ["data-science-relative-entropy-sampler-iteration-length","math-logarithmic-scales"],
    },
    {
      instruction:
        "See how output can mislead. Change the proposal to q = (0.999, 0.001) with the same target and run 100 iterations from a start drawn from q. Compute the probability that all 101 draws from q (the start and the 100 proposals) are a, the value of the running mean of the indicator of b in that event, and the probability that two independent runs both do this. On average, how many draws from q does it take to see b for the first time?",
      expectedOutcome:
        "0.999^101 is about 0.904, so roughly nine runs in ten never see b at all. In such a run every proposal is accepted (a to a has weight ratio 1), the trace is perfectly flat, and the running mean is 0 against a true value of 0.5, an error of 0.5. Two independent runs both stay at a throughout with probability 0.904^2, about 0.817, and then they agree exactly, with zero variation within and between runs. A diagnostic computed from the sampled states, such as a comparison of variation within and between runs, is degenerate on this trace: with zero variation its ratio is undefined, it has nothing to flag, and nothing in the sampled states shows the missing state b. Seeing b for the first time takes 1/0.001 = 1000 draws on average.",
      hint: "The weights are w(a) = 0.5/0.999, about 0.5005, and w(b) = 0.5/0.001 = 500. The sampled states are all a, so they hold no evidence that a state of weight 500 exists.",
      conceptsExplored: ["data-science-relative-entropy-sampler-iteration-length","math-kemeny-constant"],
    },
    {
      instruction:
        "Connect the pieces to the cited paper (arXiv 2610.34531). In your own words, state what you saw in steps 3, 5 and 6, then set beside each what the abstract claims: what it measures, what determines the required iteration length, and what it proves about diagnostics.",
      expectedOutcome:
        "You saw a running mean, started at the proposal, whose error is governed by the weights; a log weight that in high dimension concentrates at the relative entropy; and a flat, self-consistent output that was wrong. The abstract studies the arithmetic mean from the independence Metropolis-Hastings algorithm initialized at its proposal, with convergence measured in the worst-case expected absolute error over bounded functions. It proves necessary and sufficient conditions for the mean to converge in relation to the importance weight, describes the logarithmic cutoff profile of the sharp decay to convergence where the relative entropy between the target and proposal determines the required iteration length, shows a standard cutoff phenomenon is absent, and proves that popular convergence diagnostics based on simulation output can validate inaccurate simulations.",
      hint: "The abstract gives no formula for the iteration length, so do not read one into the toy numbers above. It also says that for concentrating Bayesian posteriors the required iteration time can be estimated, and that the results make connections between the required iterations of this sampler and importance sampling.",
      conceptsExplored: ["data-science-relative-entropy-sampler-iteration-length"],
    },
  ],
};
