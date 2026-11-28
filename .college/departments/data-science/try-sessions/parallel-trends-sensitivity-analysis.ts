/**
 * Parallel Trends Sensitivity Analysis try-session (September-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/parallel-trends-sensitivity-analysis
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const parallelTrendsSensitivityAnalysisSession: TrySessionDefinition = {
  id: "data-science-parallel-trends-sensitivity-analysis-first-steps",
  title: "Parallel Trends Sensitivity: How Large a Violation Overturns the Estimate",
  description:
    "Work a two-group, three-period example by hand: compute a difference-in-differences estimate, find the parallel-trends violation that erases it, and benchmark that violation against a hidden confounder, the pre-trends and an alternative imputation.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Mean outcomes for a treated group are 37, 40 and 52 in periods -1, 0 and 1; for a control group they are 28, 30 and 36. Treatment starts after period 0. Using periods 0 and 1 only, compute each group's change and the difference-in-differences. Then write the same calculation as an imputation: what does parallel trends say the treated group's period-1 mean would have been without treatment?",
      expectedOutcome:
        "Treated change 52 - 40 = 12; control change 36 - 30 = 6; difference-in-differences 12 - 6 = 6. As an imputation: the untreated treated mean would have been 40 + 6 = 46, so the estimated effect on the treated (ATT) is 52 - 46 = 6. The control group's change stands in for a change that was never observed.",
      hint: "Parallel trends is a statement about changes, not levels: the groups may start 10 apart (40 versus 30) as long as their untreated changes agree.",
      conceptsExplored: ["data-science-parallel-trends-sensitivity-analysis"],
    },
    {
      instruction:
        "Let delta be the violation of parallel trends: the treated group's untreated change minus the control group's change. Express the true ATT as a function of delta, evaluate it at delta = 2, 6 and 8, and name the smallest positive delta that erases the effect.",
      expectedOutcome:
        "The untreated treated change is 6 + delta, so ATT = 12 - (6 + delta) = 6 - delta: 4 at delta = 2, 0 at delta = 6 and -2 at delta = 8. The breakdown violation is delta = 6: the treated group's untreated change would have had to be 12, twice the control group's 6, for the whole estimate to be an artifact.",
      hint: "This breakdown value is the elementary version of a sensitivity statistic: the smallest violation that overturns the conclusion. A negative delta makes the true effect larger than 6.",
      conceptsExplored: ["data-science-parallel-trends-sensitivity-analysis"],
    },
    {
      instruction:
        "Give the violation a cause. Suppose units are of two hidden types whose untreated outcomes change from period 0 to period 1 by 8 (fast) and by 4 (slow), in either group. The control group is half fast. If the treated group is 75% fast, compute its untreated change, delta and the ATT. Then find the largest delta this confounder could produce.",
      expectedOutcome:
        "Control: 4 + 4 * 0.5 = 6, as observed. Treated at 75% fast: 4 + 4 * 0.75 = 7, so delta = 1 and ATT = 5. In general delta = trend gap * imbalance, here 4 * (0.75 - 0.5). The imbalance is at most 0.5 (a treated group that is all fast), so delta is at most 2 and the ATT at least 4; reaching the breakdown value of 6 would need a trend gap of 12.",
      hint: "This product is the elementary two-type calculation, not the paper's general formula. The paper shows the ATT bias is mainly governed by the strength of confounding in the treatment assignment mechanism, with confounding imbalance between treated and control units as one way to quantify it.",
      conceptsExplored: ["data-science-parallel-trends-sensitivity-analysis","stat-regression"],
    },
    {
      instruction:
        "Benchmark against the pre-trends. Compute each group's change from period -1 to period 0 and the gap between them. Suppose the post-treatment violation is at most M times that pre-period gap in absolute value. Write the resulting bounds on the ATT for M = 1 and M = 2, and find the M at which the bounds first include zero.",
      expectedOutcome:
        "Pre-period changes: treated 40 - 37 = 3, control 30 - 28 = 2, gap 1. With the violation between -M and M, the ATT lies in [6 - M, 6 + M]: [5, 7] for M = 1 and [4, 8] for M = 2. The bounds first include zero at M = 6, so the conclusion survives unless the violation is six times the gap seen before treatment.",
      hint: "This is the simplest pre-trend benchmark. The paper gives formal bounds on the strength of confounders based on comparisons to observed covariates or pre-trends.",
      conceptsExplored: ["data-science-parallel-trends-sensitivity-analysis","data-science-probabilities-of-causation-bounds","data-science-dynamic-treatment-regime-sharp-bounds"],
    },
    {
      instruction:
        "Try a different imputation that uses no control group: assume the treated group would have repeated its own pre-treatment change. Compute the imputed period-1 mean and the ATT, the distance between this imputation and the parallel-trends imputation of 46, and the control group's departure from its own pre-treatment change.",
      expectedOutcome:
        "Imputed mean 40 + 3 = 43, so ATT = 52 - 43 = 9. The two imputations differ by 46 - 43 = 3, three times the pre-period gap of 1, and 9 lies outside the M = 1 bounds [5, 7]. The control group's change rose from 2 to 6, a departure of 4: parallel trends assumes the treated group would have shared that acceleration, and nearly parallel pre-trends cannot confirm it.",
      hint: "The second paper (arXiv 2609.19081) proposes a sensitivity model based on discordance between imputations, in which parallel pretrends are necessary but not sufficient for low sensitivity. The 3 here is plain arithmetic, not that paper's statistic.",
      conceptsExplored: ["data-science-parallel-trends-sensitivity-analysis"],
    },
    {
      instruction:
        "Write the short report a reader needs: the estimate, the violation that would overturn it, and how that violation compares with each benchmark from steps 3 to 5.",
      expectedOutcome:
        "Something like: the estimated ATT is 6, and it is overturned only by a parallel-trends violation of 6. That is six times the pre-treatment gap in trends (1), twice the distance between the two imputations (3), and three times the largest bias the two-type confounder could produce (2). The estimate now comes with a statement of how much unobserved confounding it can absorb.",
      hint: "The primary paper (arXiv 2609.19386) offers sensitivity statistics for routine reporting, describing the minimum strength of confounding required to overturn the conclusions of a DiD study.",
      conceptsExplored: ["data-science-parallel-trends-sensitivity-analysis"],
    },
  ],
};
