/**
 * Causal Tail Coefficient Ancestry try-session (November-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/causal-tail-coefficient-ancestry
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const causalTailCoefficientAncestrySession: TrySessionDefinition = {
  id: "data-science-causal-tail-coefficient-ancestry-first-steps",
  title: "Causal Tail Coefficient: Reading Ancestry From Extremes",
  description:
    "Work from the independence baseline through a two-variable heavy-tailed model, a hidden common cause and a ten-row rank estimate, to why a whole matrix of coefficients needs simultaneous inference before it can become a confidence graph.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Write the coefficient for the ordered pair (1, 2) as the limit, as u rises to 1, of E[F2(X2) | F1(X1) > u], where F1 and F2 are the continuous distribution functions of X1 and X2. Take the smallest case: X1 and X2 independent. What is the coefficient, and what is the largest value any such coefficient can take?",
      expectedOutcome:
        "F2(X2) is uniform on (0, 1) and, by independence, conditioning on X1 changes nothing, so the coefficient is the uniform mean, 1/2. Since F2(X2) never exceeds 1, no coefficient can exceed 1; the value 1 means that an extreme X1 pushes X2 all the way into its own upper tail.",
      hint: "A continuous variable plugged into its own distribution function is uniform on (0, 1).",
      conceptsExplored: ["data-science-causal-tail-coefficient-ancestry"],
    },
    {
      instruction:
        "Let X1 and e2 be independent draws from the same positive heavy-tailed (Pareto-type) law and set X2 = X1 + e2, so X1 is a parent of X2. Use the single-big-jump principle: such a sum is extreme mainly because one term is extreme while the other is ordinary, and here each term is the large one with probability 1/2. Find the coefficient for (1, 2) and for (2, 1).",
      expectedOutcome:
        "Forward: when X1 is extreme, X2 = X1 + e2 is larger still, so F2(X2) tends to 1 and the coefficient for (1, 2) is 1. Reverse: when X2 is extreme, with probability 1/2 the large term was X1, giving F1(X1) near 1, and with probability 1/2 it was e2, leaving X1 an ordinary draw with F1(X1) uniform. The limit law is half a point mass at 1 and half Uniform(0, 1), with mean 1/2 x 1 + 1/2 x 1/2 = 3/4. The asymmetry, 1 against 3/4, points from cause to effect.",
      hint: "The reverse limit law is a conditional tail limit distribution, and the coefficient is its mean.",
      conceptsExplored: ["data-science-causal-tail-coefficient-ancestry","data-science-extreme-value-causal-identification"],
    },
    {
      instruction:
        "Replace the arrow by a hidden common cause: X1 = Z + e1 and X2 = Z + e2, with Z, e1 and e2 independent draws from the same positive heavy-tailed law. Apply the same single-big-jump reasoning to find the coefficient in both orders. Is either variable an ancestor of the other?",
      expectedOutcome:
        "When X1 is extreme, the large term was Z with probability 1/2, which makes X2 extreme too, or e1 with probability 1/2, which leaves X2 ordinary. The coefficient is 1/2 x 1 + 1/2 x 1/2 = 3/4, and by symmetry it is 3/4 in the other order. Both values lie above the independence value 1/2 and below 1, in line with neither variable being an ancestor of the other: tail dependence alone does not produce a coefficient of one.",
      hint: "X1 has two heavy-tailed terms of the same law, so each is the large one with probability 1/2.",
      conceptsExplored: ["data-science-causal-tail-coefficient-ancestry","data-science-extreme-value-causal-identification"],
    },
    {
      instruction:
        "Estimate from ten pairs (X1, X2): (1.2, 2.0), (0.8, 1.1), (15.0, 16.3), (2.1, 2.9), (0.5, 9.4), (1.7, 2.2), (40.0, 41.5), (0.9, 1.4), (3.0, 3.6), (1.1, 30.2). Rank each coordinate from 1 (smallest) to 10. With k = 2, average rank/10 of X2 over the two rows with the largest X1, then swap the roles of the coordinates. What is the largest value this estimate can reach with n = 10 and k = 2?",
      expectedOutcome:
        "The two largest X1 values are 40.0 and 15.0; their X2 values 41.5 and 16.3 have ranks 10 and 8, so the estimate for (1, 2) is (10 + 8)/20 = 0.90. The two largest X2 values are 41.5 and 30.2; their X1 values 40.0 and 1.1 have ranks 10 and 4, so the estimate for (2, 1) is (10 + 4)/20 = 0.70. The ceiling is (10 + 9)/20 = 0.95, so the estimate is never exactly one, and judging whether the true coefficient is one needs the estimator's sampling distribution.",
      hint: "The rank/n scaling is a convention chosen for this exercise; under it the ceiling is 1 - (k - 1)/(2n).",
      conceptsExplored: ["data-science-causal-tail-coefficient-ancestry"],
    },
    {
      instruction:
        "Take a chain X1 -> X2 -> X3 in a heavy-tailed linear structural equation model. Using the criterion that the coefficient equals one if and only if the first variable is an ancestor of the second, fill a 3-by-3 table (diagonal left blank) with 'one' or 'less than one' for each ordered pair. How many entries equal one, and does the table show the edges of the chain or something larger?",
      expectedOutcome:
        "X1 is an ancestor of X2 and of X3, and X2 is an ancestor of X3, so the entries for (1, 2), (1, 3) and (2, 3) equal one and the entries for (2, 1), (3, 1) and (3, 2) are less than one: 3 of the 6 ordered pairs. The pair (1, 3) is marked although the chain has no direct edge from X1 to X3, so the table encodes the ancestral graph, not the parent-child edges.",
      hint: "The criterion is the paper's result for heavy-tailed linear and recursive max-linear structural equation models (arXiv 2611.18225, 2026).",
      conceptsExplored: ["data-science-causal-tail-coefficient-ancestry","data-science-markov-boundary-causal-discovery"],
    },
    {
      instruction:
        "Scale up to p = 4 variables. Count the ordered pairs whose coefficients must be judged. If each pair were tested separately at level 0.05 and the tests were independent, what would be the chance of at least one false rejection when every null is true? Use the answer to explain why the paper treats the whole coefficient matrix jointly.",
      expectedOutcome:
        "There are 4 x 3 = 12 ordered pairs. Twelve independent tests at level 0.05 would have a family-wise error rate of 1 - 0.95^12, about 0.46, so separate pairwise verdicts cannot be assembled into one trustworthy graph. A statement about the whole ancestral graph needs the joint behaviour of all 12 estimates; the paper (arXiv 2611.18225, 2026) establishes joint asymptotic normality for the entire matrix and proves consistency of a multiplier bootstrap for simultaneous inference, which leads to confidence graphs for the ancestral graph with asymptotic coverage guarantees.",
      hint: "The estimates share one sample and are therefore dependent, which is why the inference is carried out on the whole matrix at once.",
      conceptsExplored: ["data-science-causal-tail-coefficient-ancestry","stat-multiple-testing","data-science-causal-graph-confidence-regions"],
    },
  ],
};
