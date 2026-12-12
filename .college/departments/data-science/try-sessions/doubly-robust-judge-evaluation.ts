/**
 * Doubly Robust Judge Evaluation try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/doubly-robust-judge-evaluation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const doublyRobustJudgeEvaluationSession: TrySessionDefinition = {
  id: "data-science-doubly-robust-judge-evaluation-first-steps",
  title: "Doubly Robust Evaluation: Two Models, One Needs to Be Right",
  description:
    "Correct a biased sample of human ratings with two strata and exact arithmetic, first by reweighting, then by an outcome model, then by both, to see why the combination survives the failure of either part.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Raters come from two groups. In deployment (the target) group A and group B are each 50% of raters; in the lab sample (the source) A is 80% and B is 20%. The mean human rating of the system is 4 from group A and 2 from group B. Compute the target quality and the naive mean of the lab sample.",
      expectedOutcome:
        "Target quality = 0.5 x 4 + 0.5 x 2 = 3.0. Naive lab mean = 0.8 x 4 + 0.2 x 2 = 3.6, too high by 0.6 because the generous group is over-represented.",
      hint: "Sampling bias moves the estimate even when every individual rating is accurate.",
      conceptsExplored: ["data-science-doubly-robust-judge-evaluation","data-sampling-bias"],
    },
    {
      instruction:
        "Reweight each lab rating by w = (target share) / (source share) for its group. Compute the two weights, check that they average to 1 over the source, and compute the weighted mean rating.",
      expectedOutcome:
        "w(A) = 0.5 / 0.8 = 0.625 and w(B) = 0.5 / 0.2 = 2.5. Their source average is 0.8 x 0.625 + 0.2 x 2.5 = 1. The weighted mean is 0.8 x 0.625 x 4 + 0.2 x 2.5 x 2 = 2 + 1 = 3.0, the target value.",
      hint: "The weight is a density ratio: how much more common a group is in deployment than in the lab.",
      conceptsExplored: ["data-science-doubly-robust-judge-evaluation","data-science-causal-density-ratio"],
    },
    {
      instruction:
        "Instead, use an outcome model built from LLM persona ratings that predicts m(A) = 4.4 and m(B) = 2.6, close to but not equal to the true group means 4 and 2. Compute the plug-in estimate, the mean of m over the target.",
      expectedOutcome:
        "Plug-in = 0.5 x 4.4 + 0.5 x 2.6 = 3.5, too high by 0.5 because the persona-based model overstates both groups.",
      hint: "A plug-in estimate inherits every error of the outcome model.",
      conceptsExplored: ["data-science-doubly-robust-judge-evaluation","data-science-prediction-powered-inference"],
    },
    {
      instruction:
        "The doubly robust estimate is (target mean of m) + (source mean of w x (y - m)). Compute it twice: with the correct weights (0.625, 2.5) and the imperfect model (4.4, 2.6); then with no reweighting (w = 1 for everyone) and the correct model m = (4, 2).",
      expectedOutcome:
        "Correct weights, imperfect model: 3.5 + [0.8 x 0.625 x (4 - 4.4) + 0.2 x 2.5 x (2 - 2.6)] = 3.5 + (-0.2 - 0.3) = 3.0. No reweighting, correct model: 3.0 + [mean of y - m, which is 0] = 3.0. Either good model alone gives the target value.",
      hint: "With correct weights the residual term corrects the outcome model's average error over the target; with a correct model the residuals average to zero under any weights.",
      conceptsExplored: ["data-science-doubly-robust-judge-evaluation","data-science-prediction-powered-inference"],
    },
    {
      instruction:
        "Now let both be wrong: w = 1 and m = (4.4, 2.6). Compute the estimate. Then check the bias against the formula: source mean of (w* - w) x (m - mu), where w* are the correct weights and mu the true group means.",
      expectedOutcome:
        "Estimate = 3.5 + [0.8 x (4 - 4.4) + 0.2 x (2 - 2.6)] = 3.5 - 0.44 = 3.06, bias 0.06. Formula: 0.8 x (0.625 - 1) x 0.4 + 0.2 x (2.5 - 1) x 0.6 = -0.12 + 0.18 = 0.06. The bias is a product of the two models' errors, zero if either error is zero and small when both are modest.",
      hint: "Compare 0.06 with the 0.6 of the naive mean and the 0.5 of the plug-in.",
      conceptsExplored: ["data-science-doubly-robust-judge-evaluation"],
    },
    {
      instruction:
        "Break positivity: suppose the lab sample contains only group A. The correct weight for A is now 0.5 / 1.0 = 0.5 and group B has no weight at all. Write the doubly robust estimate as a function of m(A) and m(B), and evaluate it with m(B) = 2.6.",
      expectedOutcome:
        "Estimate = 0.5 m(A) + 0.5 m(B) + 0.5 x (4 - m(A)) = 2 + 0.5 m(B). It equals 3.0 only if m(B) = 2; with m(B) = 2.6 it is 3.3. For a group the lab never sampled, only the outcome model speaks, so double robustness needs every deployment group to appear in the source.",
      hint: "m(A) cancels: for group A the weighting arm repairs any model error.",
      conceptsExplored: ["data-science-doubly-robust-judge-evaluation","data-sampling-bias"],
    },
    {
      instruction:
        "Connect to the cited work (arXiv 2509.22957, 2025). In its setting, what plays the role of the outcome model, what plays the role of the weights, and what does its Persona Simulation Framework vary?",
      expectedOutcome:
        "The outcome model is trained to predict human ratings from LLM persona ratings and source data observed under sampling bias; the weights come from a reweighting model that corrects for the sampling bias. The paper shows valid system quality estimates when either is of sufficient quality, and its Persona Simulation Framework systematically manipulates persona quality and the degree of evaluation sampling bias.",
      hint: "Imperfect personas need not be accurate raters; they need only be informative enough to feed the outcome model, with the reweighting arm as the fallback.",
      conceptsExplored: ["data-science-doubly-robust-judge-evaluation","data-science-induced-distribution-evaluation-estimands"],
    },
  ],
};
