/**
 * Ternary Tests for Partial Identification try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/ternary-tests-partial-identification
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const ternaryTestsPartialIdentificationSession: TrySessionDefinition = {
  id: "data-science-ternary-tests-partial-identification-first-steps",
  title: "Ternary Tests: When the Data Cannot Decide",
  description:
    "Bound a partially identified causal mean by hand, map which observational distributions settle a yes-or-no question about it, and see why a binary test must fail on the rest while a three-outcome test need not. End by matching the exercise to the cited paper's results.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A binary treatment D and binary outcome Y are observed, with P(D = 1) = 0.5 and P(Y = 1 | D = 1) = 0.8. The query is whether E[Y(1)] >= 0.5, the success rate if everyone were treated. Treated units reveal Y(1); for untreated units Y(1) is unobserved and, with no further assumptions, could be anything from 0 to 1. Compute the bounds on E[Y(1)] and decide whether the query is settled.",
      expectedOutcome:
        "The lower bound is 0.5 x 0.8 + 0.5 x 0 = 0.40 and the upper bound is 0.40 + 0.5 x 1 = 0.90. The interval [0.40, 0.90] contains 0.5, so the query is undetermined: a causal model with Y(1) = 0 for all untreated units gives 0.40 and one with Y(1) = 1 gives 0.90, and both produce the same observational distribution.",
      hint: "E[Y(1)] = P(D = 1) E[Y | D = 1] + P(D = 0) E[Y(1) | D = 0], and the last expectation lies anywhere in [0, 1].",
      conceptsExplored: ["data-science-ternary-tests-partial-identification","data-science-epistemic-potency-experiment-selection"],
    },
    {
      instruction:
        "Map the observational space. Compute the bounds for three further distributions given as (P(D = 1), P(Y = 1 | D = 1)): (0.8, 0.9), (0.9, 0.3) and (0.8, 0.4). Classify each by whether every compatible causal model satisfies E[Y(1)] >= 0.5, every one violates it, or both kinds exist.",
      expectedOutcome:
        "(0.8, 0.9) gives [0.72, 0.92]: the query is true for every compatible model. (0.9, 0.3) gives [0.27, 0.37]: false for every compatible model. (0.8, 0.4) gives [0.32, 0.52]: undetermined, an overlap distribution. The observational space splits into three regions, not two.",
      hint: "The lower bound is P(Y = 1, D = 1) and the upper bound is that plus P(D = 0), which equals 1 - P(Y = 0, D = 1).",
      conceptsExplored: ["data-science-ternary-tests-partial-identification"],
    },
    {
      instruction:
        "Take any binary test, a rule mapping the sample to accept or reject, and apply it to data from the overlap distribution (0.5, 0.8). Let q be the probability it declares the query true. What is its error probability under the causal model with E[Y(1)] = 0.40, and under the one with E[Y(1)] = 0.90? Can a larger sample help?",
      expectedOutcome:
        "Both causal models induce the same observational distribution, so q is the same under both. The test errs with probability q under the first model and 1 - q under the second; the two errors sum to 1, so the larger is at least 0.5 whatever the rule and whatever the sample size. No binary test can be consistent here.",
      hint: "A test sees only data, and the data distribution does not depend on which of the two causal models generated it.",
      conceptsExplored: ["data-science-ternary-tests-partial-identification","data-hypothesis-testing","data-science-overlap-obstruction-hypothesis-testability"],
    },
    {
      instruction:
        "Build a simple three-outcome rule (an illustration, not the paper's construction): declare H1 if a one-sided 95% lower confidence limit of the lower bound exceeds 0.5, declare H0 if a one-sided 95% upper confidence limit of the upper bound falls below 0.5, and otherwise report undetermined. Apply it with n = 100 units to data whose frequencies match (0.8, 0.9) exactly, and then to data matching (0.5, 0.8).",
      expectedOutcome:
        "For (0.8, 0.9) the lower bound is estimated as 0.72 with standard error sqrt(0.72 x 0.28 / 100), about 0.045, so its lower limit is about 0.72 - 1.645 x 0.045 = 0.646 > 0.5: declare H1. For (0.5, 0.8) the lower bound 0.40 has lower limit about 0.319, and the upper bound 0.90 (standard error 0.03) has upper limit about 0.949, so neither fires: undetermined.",
      hint: "Each bound is a proportion over all n units, so its standard error is sqrt(p(1 - p)/n).",
      conceptsExplored: ["data-science-ternary-tests-partial-identification"],
    },
    {
      instruction:
        "Probe the boundary. For (0.8, 0.4) the upper bound is 0.52 with standard error about 0.050 at n = 100; what does the rule say? Next imagine a distribution whose upper bound is 0.49, just inside the false region. Roughly how many units are needed before the rule, at that estimate, can declare H0?",
      expectedOutcome:
        "For (0.8, 0.4) the upper limit is about 0.52 + 1.645 x 0.050 = 0.602 and the lower bound 0.32 is below 0.5, so the rule says undetermined, which is correct. For an upper bound of 0.49 the standard error sqrt(0.49 x 0.51 / n) must drop below 0.01 / 1.645, about 0.0061, which needs n above about 6,760 units; the closer the bound sits to 0.5, the larger n must be, without limit.",
      hint: "Solve 0.49 + 1.645 sqrt(0.2499 / n) < 0.5 for n.",
      conceptsExplored: ["data-science-ternary-tests-partial-identification"],
    },
    {
      instruction:
        "Connect to arXiv 2602.23020. Note that the rule in step 4 runs two binary one-sided checks side by side and can never fire both. From the abstract, state what the authors establish about testability, about combining binary tests, and which two causal testing problems they treat.",
      expectedOutcome:
        "The two checks cannot both fire because the lower bound's lower limit is at most the upper bound's upper limit. The authors establish testability requirements that ternary tests must satisfy in terms of uniform consistency, with equivalent topological conditions on the hypotheses (the boundary difficulty of step 5 is why such conditions matter); they prove that obtaining ternary tests by combining binary tests is complete; and they use the topological conditions to construct ternary tests for testing the instrumental variable (IV) inequalities and comparing treatment efficacy.",
      hint: "A three-valued runtime monitor that answers inconclusive on a finite trace has the same shape of verdict.",
      conceptsExplored: ["data-science-ternary-tests-partial-identification","data-hypothesis-testing","logic-ltl-finite-infinite-trace-semantics"],
    },
  ],
};
