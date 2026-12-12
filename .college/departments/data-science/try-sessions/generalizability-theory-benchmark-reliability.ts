/**
 * Generalizability Theory Benchmark Reliability try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/data-science/try-sessions/generalizability-theory-benchmark-reliability
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const generalizabilityTheoryBenchmarkReliabilitySession: TrySessionDefinition = {
  id: "data-science-generalizability-theory-benchmark-reliability-first-steps",
  title: "Generalizability Theory: How Much of a Benchmark Score Is the Model",
  description:
    "Work a decision study by hand from three variance components: find the reliability of a model comparison, the number of tasks a conclusion needs, and what happens when the models being compared become similar.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A benchmark crosses models with tasks. Suppose the variance components of a single task score are: models 4, tasks 9, residual (model-by-task interaction plus noise) 16, in squared score points. For a score on ONE task, compute the relative coefficient G = var_model / (var_model + var_resid). Which component did you leave out, and why does it not matter for ranking models?",
      expectedOutcome:
        "G = 4 / (4 + 16) = 0.2. The task component (9) is left out: a hard task lowers every model's score by the same amount, so it shifts all scores together and cannot reorder models. On a single task only one fifth of the variance that bears on a model comparison is model signal.",
      hint: "Ask of each component: could it make model A beat model B on this draw when A is truly worse? Task difficulty cannot; the interaction and noise can.",
      conceptsExplored: ["data-science-generalizability-theory-benchmark-reliability","data-measures-of-spread"],
    },
    {
      instruction:
        "Now average each model's score over n tasks. Averaging divides the residual variance by n, so G(n) = 4 / (4 + 16/n). Compute G for n = 10 and n = 36, then solve for the smallest n with G >= 0.9.",
      expectedOutcome:
        "G(10) = 4 / 5.6 = 0.714 and G(36) = 4 / 4.444 = 0.9. Solving 16/n <= 4/9 gives n >= 36, so 36 tasks are the minimum for G >= 0.9; 35 tasks give 0.897. This recomputation for a design not yet run is the decision study.",
      hint: "G >= 0.9 means the error variance is at most one ninth of the model variance.",
      conceptsExplored: ["data-science-generalizability-theory-benchmark-reliability","data-science-causal-variance-decomposition"],
    },
    {
      instruction:
        "Change the conclusion. Instead of ranking models, you want each model's absolute score to hold on a fresh set of similar tasks. Now task difficulty is error too: the dependability coefficient is 4 / (4 + (9 + 16)/n). Compute it at n = 36, find the smallest n that reaches 0.9, and compute it for a deployment that will use only 5 new tasks.",
      expectedOutcome:
        "At n = 36 dependability is 4 / (4 + 25/36) = 0.852, below the 0.9 that the ranking reached with the same data. Reaching 0.9 needs 25/n <= 4/9, so n >= 56.25, that is 57 tasks. Over 5 tasks it is 4 / (4 + 5) = 0.444. The same benchmark supports the comparison and not the absolute claim.",
      hint: "A coefficient belongs to a conclusion, not to a benchmark. Write down the conclusion first, then decide which components count as error.",
      conceptsExplored: ["data-science-generalizability-theory-benchmark-reliability"],
    },
    {
      instruction:
        "Split the residual 16 into a model-by-task interaction of 12 and run-to-run noise of 4. With n tasks and r runs per task the relative error variance is 12/n + 4/(n*r). Starting from n = 36, r = 1, compare two ways of spending more: (a) keep 36 tasks and use 4 runs each; (b) use 72 tasks with 1 run each.",
      expectedOutcome:
        "(a) error = 12/36 + 4/144 = 0.361, G = 4 / 4.361 = 0.917, at 144 evaluations. (b) error = 16/72 = 0.222, G = 4 / 4.222 = 0.947, at 72 evaluations. More tasks win at half the cost, and no number of repeat runs on 36 tasks can pass 4 / (4 + 12/36) = 0.923, because repeats do not shrink the interaction term.",
      hint: "Each facet's variance is divided only by the number of conditions sampled from that facet.",
      conceptsExplored: ["data-science-generalizability-theory-benchmark-reliability"],
    },
    {
      instruction:
        "Restrict the population to the top models, which resemble each other: let the model variance fall from 4 to 1 while the residual stays 16. Recompute G at 36 tasks and the number of tasks needed for G >= 0.9.",
      expectedOutcome:
        "G(36) = 1 / (1 + 16/36) = 0.692, and G >= 0.9 now needs 16/n <= 1/9, so n >= 144 tasks, four times as many. Nothing about the benchmark changed; the signal shrank because the models being compared became similar.",
      hint: "Reliability is a ratio. It can fall because the error grew or because the signal shrank.",
      conceptsExplored: ["data-science-generalizability-theory-benchmark-reliability","data-measures-of-spread"],
    },
    {
      instruction:
        "Connect your numbers to the cited paper (arXiv 2612.12308). Which of its reported findings matches step 5, which matches step 3, and what does its item selector try to do in the terms of step 2?",
      expectedOutcome:
        "Step 5 mirrors the finding that reliability frequently declines as models improve and top-performing systems become more similar: across 127 benchmarks, among benchmarks with sufficient models, only 44% achieve G >= 0.9 for comparisons among the top ten models. Step 3 mirrors the statement that reliable aggregate rankings can provide much weaker evidence about performance over small numbers of future, similar tasks. The signal-informed item selector aims at a higher G from fewer items: when selecting only 10% of benchmark items using weaker models and applying them to stronger ones, it improves relative reliability over random selection in 46 of 51 settings.",
      hint: "The paper reports these results; your hand calculation shows the mechanism, not the paper's numbers.",
      conceptsExplored: ["data-science-generalizability-theory-benchmark-reliability","data-science-benchmark-convergent-discriminant-validity"],
    },
  ],
};
