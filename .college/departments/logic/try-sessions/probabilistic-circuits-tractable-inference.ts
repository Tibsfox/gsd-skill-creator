/**
 * Probabilistic Circuits: Tractable Inference try-session (August-2026 arXiv scan).
 *
 * @module departments/logic/try-sessions/probabilistic-circuits-tractable-inference
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const probabilisticCircuitsTractableInferenceSession: TrySessionDefinition = {
  id: "logic-probabilistic-circuits-tractable-inference-first-steps",
  title: "Probabilistic Circuits: Marginals in One Pass",
  description:
    "Build a tiny sum-product circuit by hand, answer joint, marginal, conditional and most-probable queries with single passes, and see which structural rule each shortcut depends on. Then meet the same circuit as a weighted model count and as a Markov-chain reachability probability.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with the smallest circuit: one product node over two leaves, A with P(A=1) = 0.3 and B with P(B=1) = 0.6. Evaluate it for A=1, B=0. Then get the marginal P(A=1) from the circuit itself by setting the leaf of B to 1.",
      expectedOutcome:
        "P(A=1, B=0) = 0.3 * 0.4 = 0.12. With the leaf of B set to 1, which is the sum of 0.6 and 0.4, the product gives P(A=1) = 0.3 * 1 = 0.3. Summing out a variable is done at its leaf, not by enumerating joint assignments.",
      hint: "A leaf asked about an unobserved variable returns the sum of its values, which is 1 for a normalised distribution.",
      conceptsExplored: ["logic-probabilistic-circuits-tractable-inference","stat-basic-probability"],
    },
    {
      instruction:
        "Put a sum node on top: a mixture with weight 0.4 on component C1 (A true with probability 0.9, B true with 0.2) and weight 0.6 on component C2 (A true with 0.1, B true with 0.7). Each component is a product of its two leaves. Compute P(A=1, B=1), P(A=1) and P(B=1 given A=1).",
      expectedOutcome:
        "P(A=1, B=1) = 0.4*0.9*0.2 + 0.6*0.1*0.7 = 0.072 + 0.042 = 0.114. P(A=1) = 0.4*0.9 + 0.6*0.1 = 0.42. P(B=1 given A=1) = 0.114 / 0.42 = 0.271 to three places. Each query is one bottom-up pass and the conditional is a ratio of two passes. A and B are dependent in this model: P(B=1) = 0.4*0.2 + 0.6*0.7 = 0.50, not 0.271.",
      hint: "For P(A=1) set both B leaves to 1; each product then returns just its A leaf, and the sum node mixes them.",
      conceptsExplored: ["logic-probabilistic-circuits-tractable-inference","stat-conditional-probability"],
    },
    {
      instruction:
        "Count the cost. Suppose the same two-component mixture had 20 binary variables instead of 2. How many joint assignments must a brute-force sum add up to obtain P(A=1)? How many nodes does the circuit have?",
      expectedOutcome:
        "Brute force sums over the other 19 variables: 2^19 = 524288 terms. The circuit has 2 * 20 = 40 leaves, 2 product nodes and 1 sum node, 43 nodes in all, and a marginal visits each node once.",
      hint: "The enumeration doubles with every added variable; the circuit grows by two leaves.",
      conceptsExplored: ["logic-probabilistic-circuits-tractable-inference"],
    },
    {
      instruction:
        "See why the structural rule on products matters. Build a product whose two children are both leaves over the same variable A: f1 with f1(A=1) = 0.3, f1(A=0) = 0.7, and f2 with f2(A=1) = 0.6, f2(A=0) = 0.4. Its true total is the sum of f1(a) * f2(a) over both values of a. Compare that with the shortcut of setting both leaves to 1.",
      expectedOutcome:
        "True total: 0.3*0.6 + 0.7*0.4 = 0.18 + 0.28 = 0.46. Shortcut: 1 * 1 = 1. They disagree, so the shortcut is licensed only when the children of every product mention disjoint variables (decomposability); then the sum over all assignments factorises into a product of separate sums.",
      hint: "A sum of products equals a product of sums only when the factors share no variable.",
      conceptsExplored: ["logic-probabilistic-circuits-tractable-inference"],
    },
    {
      instruction:
        "Ask for the most probable explanation. In the mixture of step 2 replace the sum by a max and each leaf by its larger value, and evaluate. Then compute the four joint probabilities directly and compare.",
      expectedOutcome:
        "Max pass: C1 gives 0.4 * 0.9 * 0.8 = 0.288 at (A=1, B=0) and C2 gives 0.6 * 0.9 * 0.7 = 0.378 at (A=0, B=1), so the pass returns 0.378. Direct joint: P(1,1) = 0.114, P(1,0) = 0.306, P(0,1) = 0.386, P(0,0) = 0.194, which sum to 1. The most probable assignment is (A=0, B=1) with probability 0.386, not 0.378: the max pass undercounts because both components contribute to every assignment. It is guaranteed exact when at most one child of each sum is nonzero for any complete assignment (determinism).",
      hint: "Marginals need decomposability and smoothness; the most probable explanation needs determinism as well. Different queries rest on different structural constraints.",
      conceptsExplored: ["logic-probabilistic-circuits-tractable-inference"],
    },
    {
      instruction:
        "Switch to logic. Take the formula A or B with literal weights w(A) = 0.3, w(not A) = 0.7, w(B) = 0.6, w(not B) = 0.4. The weighted model count is the sum, over satisfying assignments, of the product of the literal weights. Compute it by enumeration, then by rewriting the formula as A or (not A and B) and replacing or by + and and by *.",
      expectedOutcome:
        "Enumeration: 0.18 for (1,1) plus 0.12 for (1,0) plus 0.42 for (0,1) gives 0.72. Circuit: 0.3 + 0.7 * 0.6 = 0.72. The rewrite works because the two disjuncts cannot both be true (deterministic) and the conjunction joins different variables (decomposable). Translating the original A or B directly gives 0.3 + 0.6 = 0.9, which counts the model where both hold, weight 0.18, twice.",
      hint: "The left branch A does not mention B; since w(B) + w(not B) = 1, the missing factor is 1.",
      conceptsExplored: ["logic-probabilistic-circuits-tractable-inference","log-propositional-logic"],
    },
    {
      instruction:
        "Meet the same circuit as a Markov chain. From state s0 go to s1 with probability 0.3 and to s2 with probability 0.7; s1 moves to goal with probability 1; s2 moves to goal with 0.6 and to fail with 0.4. Compute the probability of reaching goal, then replace 0.3 by a parameter x and 0.6 by y. Relate the result to the two cited papers.",
      expectedOutcome:
        "Reachability: 0.3 * 1 + 0.7 * 0.6 = 0.72, the same arithmetic as step 6; with parameters it is x + (1 - x) * y. A cycle-free chain unrolls into sums over branches and products along paths. This toy case illustrates the correspondence studied in arXiv 2608.22632, which maps cycle-free parametric Markov chains to arithmetic circuits, reducing reachability probability computations to a weighted model counting problem, and maps a subclass of arithmetic circuits with probabilistic semantics back. The thesis (arXiv 2608.16565) gives the general framework: structural constraints that ensure exact computation of marginals, conditionals, most probable explanations and expectations in polynomial time.",
      hint: "Read s0 as the choice between A and not A, and s2 as the choice between B and not B.",
      conceptsExplored: ["logic-probabilistic-circuits-tractable-inference","logic-stochastic-workflow-substitution-equivalence"],
    },
  ],
};
