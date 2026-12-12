/**
 * Aggregate Logic Concentration Meta-Theorem try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/logic/try-sessions/aggregate-logic-concentration-meta-theorem
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const aggregateLogicConcentrationMetaTheoremSession: TrySessionDefinition = {
  id: "logic-aggregate-logic-concentration-meta-theorem-first-steps",
  title: "From Zero-One Laws to Concentration of Aggregate Terms",
  description:
    "Compute sentence probabilities and edge-count statistics on small Erdős-Rényi random graphs, see the zero-one law as a statement about variance, and connect it to the cited paper's concentration meta-theorem for aggregate terms.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with G(3, 1/2): three vertices, each of the 3 possible edges present independently with probability 1/2. List the 8 graphs and compute the probability of the sentence 'some vertex is isolated' and of the sentence 'there is a triangle'.",
      expectedOutcome:
        "Of the 8 equally likely graphs, the empty graph and the 3 one-edge graphs have an isolated vertex, so that probability is 4/8 = 1/2; only the complete graph contains a triangle, so that probability is 1/8.",
      hint: "Group the graphs by edge count: 1 with no edges, 3 with one, 3 with two, 1 with three.",
      conceptsExplored: ["logic-aggregate-logic-concentration-meta-theorem"],
    },
    {
      instruction:
        "Let n grow. Bound the probability that G(n, 1/2) has an isolated vertex with the union bound over vertices, and bound the probability that it has no triangle using floor(n/3) disjoint vertex triples. Evaluate the first bound at n = 10 and the second at n = 30.",
      expectedOutcome:
        "A given vertex is isolated with probability (1/2)^(n-1), so P(some isolated vertex) <= n/2^(n-1) = 10/512 ≈ 0.0195 at n = 10. Each of 10 disjoint triples fails to be a triangle with probability 7/8, independently, so P(no triangle) <= (7/8)^10 ≈ 0.263 at n = 30. Both bounds tend to 0, so one sentence becomes almost surely false and the other almost surely true, as the zero-one law for first-order sentences says.",
      hint: "Disjoint triples use disjoint sets of edges, so their events are independent.",
      conceptsExplored: ["logic-aggregate-logic-concentration-meta-theorem"],
    },
    {
      instruction:
        "Move from sentences to a real-valued term: the edge count X of G(n, 1/2), a sum of n(n-1)/2 independent indicator variables. Compute its mean, its variance, and the ratio of standard deviation to mean for n = 10 and n = 100.",
      expectedOutcome:
        "With m = n(n-1)/2, the mean is m/2 and the variance m/4. For n = 10: m = 45, mean 22.5, variance 11.25, standard deviation ≈ 3.354, ratio ≈ 0.149. For n = 100: m = 4950, mean 2475, variance 1237.5, standard deviation ≈ 35.18, ratio ≈ 0.0142. The spread grows, but far more slowly than the mean.",
      hint: "The variance of a sum of independent indicators is the sum of their variances, p(1 - p) = 1/4 each.",
      conceptsExplored: ["logic-aggregate-logic-concentration-meta-theorem"],
    },
    {
      instruction:
        "Use Chebyshev's inequality to bound the probability that X differs from its mean by at least 20 percent of the mean, at n = 10 and at n = 100.",
      expectedOutcome:
        "P(|X - EX| >= 0.2 EX) <= Var X/(0.04 (EX)^2) = 1/(0.04 m), since Var X/(EX)^2 = 1/m when p = 1/2. That is about 0.556 at n = 10 and about 0.00505 at n = 100, tending to 0 as n grows: the edge count concentrates around its mean.",
      hint: "Chebyshev: P(|X - EX| >= a) <= Var X/a^2; put a = 0.2 EX.",
      conceptsExplored: ["logic-aggregate-logic-concentration-meta-theorem","math-superconcentration-chaos-equivalence"],
    },
    {
      instruction:
        "Read a sentence as a 0/1-valued random variable, equal to 1 when the sentence holds, which happens with probability q_n. Write its variance and work out what happens to it when q_n tends to 0 or to 1. What does a zero-one law then say about the variance of every sentence's truth value?",
      expectedOutcome:
        "The variance is q_n(1 - q_n), which tends to 0 when q_n tends to 0 or to 1. A zero-one law therefore says that the variance of every sentence's truth value tends to 0: each truth value settles to a constant. Concentration of a real-valued term such as the edge count is the analogous statement for a quantity that takes many values.",
      hint: "q(1 - q) peaks at 1/4 when q = 1/2 and is small near the ends of [0, 1].",
      conceptsExplored: ["logic-aggregate-logic-concentration-meta-theorem","logic-many-valued-logic"],
    },
    {
      instruction:
        "Now read what Benedikt and Zhukovskii add: a real-valued logic with various aggregate operators on graphs, including summation, in which every term, seen as a random variable on Erdős-Rényi random graphs, is concentrated, for dense and sparse variants. Explain how this changes the work of steps 3 and 4 for a new statistic, such as a count written as a sum over vertex triples, once that statistic is written as a term of the logic.",
      expectedOutcome:
        "Instead of computing a variance and applying Chebyshev statistic by statistic, you check that the statistic is a term of the logic and inherit concentration from the theorem; this is how the authors present it, as a meta-theorem for inferring concentration results on random graphs, with examples of such applications. You place it in its lineage: it extends the line of work on zero-one laws for dense random graphs originating with Fagin and Glebskii et al., as well as the zero-one law of Shelah and Spencer for sparse random graphs (arXiv 2602.17752).",
      hint: "A meta-theorem moves the proof obligation from the statistic to its syntax: membership in the language is the certificate.",
      conceptsExplored: ["logic-aggregate-logic-concentration-meta-theorem","logic-gaifman-locality-normal-form","logic-descriptive-complexity"],
    },
  ],
};
