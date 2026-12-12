/**
 * Repetition Detection Plurality Consensus try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/repetition-detection-plurality-consensus
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const repetitionDetectionPluralityConsensusSession: TrySessionDefinition = {
  id: "adaptive-systems-repetition-detection-plurality-consensus-first-steps",
  title: "Repetition Detection Plurality Consensus: The First Repeat Wins",
  description:
    "Compute by hand how stopping at the first repeated opinion favours common opinions, compare it with 3-majority and see why no counter or sample size is needed, then read what the paper establishes about the rule.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Model one DéjàVu update under a simplifying assumption (ours, not the paper's): each query returns opinion A with probability p and opinion B with probability 1 - p, independently. List every query sequence that ends at the first repeat and compute the probability that the agent adopts A when p = 0.6.",
      expectedOutcome:
        "The sequences are AA, BB, ABA, ABB, BAA and BAB, so P(adopt A) = p^2 + 2p(1 - p)p = p^2(3 - 2p). At p = 0.6 this is 0.36 + 0.288 = 0.648, more than the 0.6 share A started with.",
      hint: "With two opinions, the third query must repeat one of the first two.",
      conceptsExplored: ["adaptive-systems-repetition-detection-plurality-consensus"],
    },
    {
      instruction:
        "Compare with 3-majority under the same assumption: sample exactly three neighbours and adopt the majority. Compute P(adopt A) at p = 0.6, and the expected number of queries for each rule.",
      expectedOutcome:
        "3-majority gives p^3 + 3p^2(1 - p) = 0.216 + 0.432 = 0.648, the same formula p^2(3 - 2p). It always uses 3 queries, while DéjàVu stops after 2 with probability p^2 + (1 - p)^2 = 0.52 and after 3 otherwise, an average of 2 + 2p(1 - p) = 2.48. With two opinions the two rules choose alike, but the repeat rule stops early whenever the first two answers agree.",
      hint: "For 3-majority, A wins with three A answers or with exactly two, and there are 3 orders for two A's and one B.",
      conceptsExplored: ["adaptive-systems-repetition-detection-plurality-consensus","adaptive-systems-majority-sample-time-tradeoff"],
    },
    {
      instruction:
        "Treat p → p^2(3 - 2p) as a mean-field map for the share of A in a large population and iterate it three times from p = 0.6. Then find its fixed points and which are stable.",
      expectedOutcome:
        "0.6 goes to 0.648, then about 0.716, then about 0.803. The fixed points solve p = p^2(3 - 2p): p = 0, 1/2 and 1. The derivative 6p(1 - p) equals 1.5 at p = 1/2, so the even split is unstable, and 0 at p = 0 and p = 1, so consensus on either opinion is stable: in this approximation whichever opinion starts in the majority takes over.",
      hint: "Rewrite p = 3p^2 - 2p^3 as p(2p - 1)(p - 1) = 0.",
      conceptsExplored: ["adaptive-systems-repetition-detection-plurality-consensus","adaptive-systems-conformity-induced-ergodicity-breaking"],
    },
    {
      instruction:
        "Three opinions with shares 0.4, 0.3 and 0.3. The first repeat now comes within at most four queries. Compute the probability that the plurality opinion is adopted and the expected number of queries.",
      expectedOutcome:
        "P(plurality) = 0.16 (two in a row) + 0.192 (repeat at query 3) + 0.0864 (three different opinions, then the plurality) = 0.4384, above its 0.4 share; each other opinion gets 0.2808. The loop stops at query 2, 3 or 4 with probabilities 0.34, 0.444 and 0.216, an average of 2.876 queries. For comparison, 3-majority with ties broken uniformly at random adopts the plurality with probability 0.424.",
      hint: "A repeat of opinion x at query 3 means x y x or y x x with y different from x; three different opinions arrive in 6 orders, each with probability 0.4 x 0.3 x 0.3 = 0.036.",
      conceptsExplored: ["adaptive-systems-repetition-detection-plurality-consensus"],
    },
    {
      instruction:
        "Look at what an agent must store and choose. Write the rule as a loop that keeps the set of opinions seen and stops when a query returns a member of the set. What is the largest number of queries it can take with k opinions, and the average when all k opinions are equally common?",
      expectedOutcome:
        "The agent stores only the set of opinions seen, never counts, and has no sample size to choose. By the pigeonhole principle the loop stops within k + 1 queries. With k equally common opinions the average is the birthday-problem waiting time: 2.5 for k = 2, about 2.89 for k = 3, about 13.2 for k = 100 and about 24.6 for k = 365, growing roughly like the square root of k rather than like k.",
      hint: "The chance that the first n queries are all different is the product of (k - j)/k for j = 0 to n - 1; the average stopping time is the sum of these chances for n = 0 to k.",
      conceptsExplored: ["adaptive-systems-repetition-detection-plurality-consensus"],
    },
    {
      instruction:
        "Connect to the paper: state what DéjàVu removes from the agent and what the authors' analysis establishes, keeping it apart from what your toy calculations showed.",
      expectedOutcome:
        "The rule does not require agents to maintain counters or estimate frequencies, nor to choose any parameter such as a sample size h; it relies solely on the primitive ability to detect repetition. The authors' rigorous analysis shows it is competitive with h-majority and, in some regimes, substantially more communication-efficient, a primitive for plurality consensus (arXiv 2604.03648, 2026). Your calculations explain where its bias toward the plurality comes from, but only under the independent-query and mean-field assumptions made here.",
      hint: "Separate the results you computed in the toy model from the results the paper proves.",
      conceptsExplored: ["adaptive-systems-repetition-detection-plurality-consensus","adaptive-systems-majority-sample-time-tradeoff"],
    },
  ],
};
