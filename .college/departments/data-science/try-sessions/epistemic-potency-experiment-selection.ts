/**
 * Epistemic Potency Experiment Selection try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/data-science/try-sessions/epistemic-potency-experiment-selection
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const epistemicPotencyExperimentSelectionSession: TrySessionDefinition = {
  id: "data-science-epistemic-potency-experiment-selection-first-steps",
  title: "Epistemic Potency: Choosing the Experiment That Is Guaranteed to Help",
  description:
    "Work from a 2x2 table and its no-assumption bounds to worst-case scoring of experiments, a budgeted selection by hand, and why certifying zero potency from the graph saves work.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Binary treatment X and outcome Y are observed with joint probabilities P(X=1,Y=1)=0.3, P(X=1,Y=0)=0.2, P(X=0,Y=1)=0.1, P(X=0,Y=0)=0.4. With no assumption about confounding, bound the query P(Y=1 if everyone were given X=1): the treated contribute their observed outcomes, and the untreated could all have had Y=0 or all Y=1 under treatment. Give the interval and its width.",
      expectedOutcome:
        "Lower bound 0.3, upper bound 0.3 + P(X=0) = 0.3 + 0.5 = 0.8. The query is partially identified with interval [0.3, 0.8] and width 0.5.",
      hint: "The untreated half of the population has probability 0.5 and its outcome under treatment was never observed.",
      conceptsExplored: ["data-science-epistemic-potency-experiment-selection","data-science-probabilities-of-causation-bounds"],
    },
    {
      instruction:
        "Now consider the experiment that randomizes X. Whatever it returns, say 0.6, it measures the query directly. What is the bound width after the experiment, for every possible result, and so what is the guaranteed reduction?",
      expectedOutcome:
        "The width after the experiment is 0 for every possible result, so the reduction is 0.5 in every case and the worst-case reduction, the potency of this experiment for this query, is 0.5. Any result it returns, such as 0.6, lies inside [0.3, 0.8].",
      hint: "A guarantee is a statement about all outcomes, so check that the reduction does not depend on the number the trial returns.",
      conceptsExplored: ["data-science-epistemic-potency-experiment-selection"],
    },
    {
      instruction:
        "Numbers for this exercise: the current width is 0.5. Experiment A leaves width 0.1 after one possible result and 0.5 after the other; experiment B leaves width 0.3 after either result. Assume the two results of each experiment are equally likely. Compute the expected reduction and the worst-case reduction of each.",
      expectedOutcome:
        "A: reductions 0.4 and 0.0, expected 0.2, worst case 0.0. B: reductions 0.2 and 0.2, expected 0.2, worst case 0.2. The experiments tie on expected reduction, but B has potency 0.2 and A has potency 0.",
      hint: "Expected-value criteria need a probability for each result; the worst-case criterion needs none.",
      conceptsExplored: ["data-science-epistemic-potency-experiment-selection","data-science-bayesian-optimal-experimental-design"],
    },
    {
      instruction:
        "Return to the table of step 1, but now suppose the causal graph says X and Y share no hidden common cause. Compute the query as P(Y=1 | X=1). What is the bound width, and what does that say about the potency of every candidate experiment?",
      expectedOutcome:
        "P(Y=1 | X=1) = 0.3 / 0.5 = 0.6. The query is point identified from observational data, the width is 0, and no experiment can reduce it: every candidate has zero potency, known from the graph before any computation on experiments.",
      hint: "A width cannot go below zero, so there is nothing left to tighten.",
      conceptsExplored: ["data-science-epistemic-potency-experiment-selection","data-science-d-separation"],
    },
    {
      instruction:
        "Numbers for this exercise, with potencies assumed to add: budget 5; experiment A costs 3 with potency 0.30, B costs 2 with 0.25, C costs 4 with 0.40, D costs 1 with 0.05. List the affordable subsets and find the best. Then try the greedy rule that always takes the most potent affordable experiment next.",
      expectedOutcome:
        "Each single experiment is affordable, the best being C alone with 0.40. Affordable pairs: A+B (cost 5, total 0.55), C+D (cost 5, total 0.45), A+D (cost 4, total 0.35), B+D (cost 3, total 0.30); no triple fits. The best is A+B with 0.55. Greedy takes C first, then only D fits, giving 0.45, so it is not optimal.",
      hint: "This is a 0-1 knapsack: each item is taken whole or not at all.",
      conceptsExplored: ["data-science-epistemic-potency-experiment-selection"],
    },
    {
      instruction:
        "Suppose there are 10 candidate experiments, so 2^10 subsets to consider, and a check on the graph alone certifies that 6 of them have zero potency and can be left out of every subset. How many subsets remain? Relate this to what the cited paper reports.",
      expectedOutcome:
        "4 candidates remain, so 2^4 = 16 subsets in place of 1024, a 64-fold reduction, with no optimization problem solved for the 6 pruned ones. The paper (arXiv 2605.06993) proves the max-potency problem NP-hard via a reduction from 0-1 knapsack and reports that its two graphical criteria together prune 50-88% of candidate experiments on average on Erdos-Renyi random graphs and 11 bnlearn benchmark networks.",
      hint: "Pruning 6 of 10 is 60%, inside the range the abstract reports; the counts 10 and 6 are this exercise's own.",
      conceptsExplored: ["data-science-epistemic-potency-experiment-selection","data-science-d-separation"],
    },
  ],
};
