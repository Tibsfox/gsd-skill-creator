/**
 * Majority Sample-Time Trade-off try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/majority-sample-time-tradeoff
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const majoritySampleTimeTradeoffSession: TrySessionDefinition = {
  id: "adaptive-systems-majority-sample-time-tradeoff-first-steps",
  title: "Majority Sample-Time Trade-off: Paying for Speed in Samples",
  description:
    "Work out by hand why sampling three or more opinions creates drift toward the leader, then read the h-Majority bound as an exchange rate between sample size and rounds (arXiv 2610.40562, 2026).",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Two opinions, with A held by a fraction p = 0.6 of the nodes. For the h = 1 rule (copy one random sample) and for h = 2 with ties broken by a fair coin, compute the probability that a node holds A after one round.",
      expectedOutcome:
        "h = 1 gives 0.6. h = 2 gives p^2 + (1/2)(2p(1 - p)) = 0.36 + 0.24 = 0.6. Under both rules the expected fraction of A stays at 0.6: there is no drift toward the majority, only random fluctuation.",
      hint: "List the ordered samples AA, AB, BA, BB with their probabilities and give each tie half to A.",
      conceptsExplored: ["adaptive-systems-majority-sample-time-tradeoff","math-expected-value"],
    },
    {
      instruction:
        "Now take h = 3: a node adopts A when at least two of its three samples are A. Compute that probability at p = 0.6, then feed the result back in for a second round, ignoring randomness (a mean-field iteration).",
      expectedOutcome:
        "P = 3p^2(1 - p) + p^3 = 3p^2 - 2p^3 = 0.648, a drift of +0.048. The second round gives 3(0.648)^2 - 2(0.648)^3 ≈ 0.7155. With three samples the majority rule now pushes toward the leading opinion; the paper's bound is stated for every h >= 3.",
      hint: "Two of three: 3 orderings times p^2(1 - p); three of three: p^3.",
      conceptsExplored: ["adaptive-systems-majority-sample-time-tradeoff"],
    },
    {
      instruction:
        "Repeat with h = 5 at p = 0.6 (A wins with at least three of five samples). Compare the one-round drift with h = 3 and note the samples each node pays per round.",
      expectedOutcome:
        "P = 10(0.6)^3(0.4)^2 + 5(0.6)^4(0.4) + (0.6)^5 = 0.3456 + 0.2592 + 0.07776 = 0.68256, a drift of about +0.083 against +0.048 for h = 3. Each node pays 5 samples per round instead of 3 for a larger step: samples and rounds are two currencies for the same progress.",
      hint: "Binomial coefficients C(5,3) = 10, C(5,4) = 5, C(5,5) = 1.",
      conceptsExplored: ["adaptive-systems-majority-sample-time-tradeoff","math-probability-foundations"],
    },
    {
      instruction:
        "Many opinions. Take n = 10^6 nodes that all start with different opinions, so p_max = 10^-6. Evaluate both terms inside the minimum of Õ(1 + min{1/min{h^2 p_max, 1}, sqrt(n)/h}) for h = 3 and h = 30, and multiply h by the smaller term.",
      expectedOutcome:
        "For h = 3: 1/(9 × 10^-6) ≈ 111,111 and sqrt(n)/h ≈ 333.3, so the minimum is 333.3. For h = 30: 1/(9 × 10^-4) ≈ 1,111 and 1000/30 ≈ 33.3, so the minimum is 33.3. Both times h × minimum = 1000 = sqrt(n): in this regime ten times the samples buys a tenth of the rounds. Õ hides polylogarithmic factors, so these are scalings, not round counts.",
      hint: "sqrt(10^6) = 1000; the minimum picks whichever term is smaller.",
      conceptsExplored: ["adaptive-systems-majority-sample-time-tradeoff"],
    },
    {
      instruction:
        "Let one opinion start well ahead: p_max = 0.01, n = 10^6. Evaluate the same terms for h = 3 and h = 10, and say what the bound does for h above 10.",
      expectedOutcome:
        "For h = 3: h^2 p_max = 0.09, so the first term is about 11.1 against sqrt(n)/h ≈ 333.3; the minimum is 11.1. For h = 10: h^2 p_max = 1, the first term is 1 and the bound is Õ(1). Between them the term falls as 1/h^2, by (10/3)^2 ≈ 11.1. For h > 10, min{h^2 p_max, 1} stays at 1, so extra samples buy nothing further in this bound.",
      hint: "The inner min caps h^2 p_max at 1.",
      conceptsExplored: ["adaptive-systems-majority-sample-time-tradeoff"],
    },
    {
      instruction:
        "Connect to the paper's optimality claim. State its bound for an initial leader with a large lead and the class of rules its lower bound covers, then say what 'nearly-optimal' rules out and how a rule with no fixed sample size, such as repetition detection, sits outside this trade-off.",
      expectedOutcome:
        "With a sufficiently large lead, all nodes adopt the leading opinion with high probability within O(log n/min{h^2 p_max, 1}) rounds. The lower bound matches up to polylogarithmic factors for any fixed update rule that treats all opinions symmetrically and selects either a sampled opinion or the node's current opinion, so no rule in that class beats h-Majority's exchange rate between samples and rounds by more than polylogarithmic factors. Repetition detection removes the sample-size parameter instead of trading it.",
      hint: "Read the lower-bound class word by word: symmetric in opinions, and the new opinion is either sampled or kept.",
      conceptsExplored: ["adaptive-systems-majority-sample-time-tradeoff","adaptive-systems-repetition-detection-plurality-consensus","adaptive-systems-cross-inhibition-collective-decision"],
    },
  ],
};
