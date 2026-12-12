/**
 * Causal Specificity Confounding Test try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/causal-specificity-confounding-test
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const causalSpecificityConfoundingTestSession: TrySessionDefinition = {
  id: "data-science-causal-specificity-confounding-test-first-steps",
  title: "Reading Confounding from How Broad the Effects Look",
  description:
    "Use a small table of treatment-outcome slopes to see why one association cannot separate cause from confounding, how a limit on the breadth of causal effects makes a broad shared shift testable and removable, and where that breaks.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with one treatment X and one outcome Y whose observed regression slope is 1.4. Write two different worlds that both produce it: one where all of it is causal, and one where a hidden confounder adds 0.4 to a causal effect of 1.0. Can the data tell them apart?",
      expectedOutcome:
        "World A has causal effect 1.4 and no confounding; world B has causal effect 1.0 plus a confounding shift of 0.4. Both give the slope 1.4, so a single association cannot separate effect from confounding without more information.",
      hint: "This is why instruments, negative controls or proxies are usually brought in; the toy in these steps is this concept's illustration, not the paper's method.",
      conceptsExplored: ["data-science-causal-specificity-confounding-test","data-science-identification-multiplicity-triangulation"],
    },
    {
      instruction:
        "Now measure four outcomes. Treatment X1 has slopes (1.4, 0.4, 0.4, 0.4) on outcomes Y1 to Y4. Suppose the breadth assumption says each treatment causally affects at most one of the four outcomes. If there were no confounding, how many causal effects would X1 need, and what does that say?",
      expectedOutcome:
        "With no confounding every nonzero slope would be causal, so X1 would affect all four outcomes, more than the one allowed. Under the breadth assumption the hypothesis of no confounding is contradicted: the association is broader than causation alone permits.",
      hint: "The logic runs opposite to Hill's criterion: the assumption is about causal effects, and the broad observed pattern is what gives confounding away.",
      conceptsExplored: ["data-science-causal-specificity-confounding-test"],
    },
    {
      instruction:
        "In this toy the confounder shifts every outcome slope of a treatment by the same amount. Estimate that shift for X1 as the median of its row, subtract it, and do the same for X2 with slopes (0.2, 0.8, 0.2, 0.2).",
      expectedOutcome:
        "The median of (1.4, 0.4, 0.4, 0.4) is 0.4, and subtracting gives (1.0, 0, 0, 0): X1 causes Y1 with effect 1.0. The median of (0.2, 0.8, 0.2, 0.2) is 0.2, giving (0, 0.6, 0, 0): X2 causes Y2 with effect 0.6.",
      hint: "The median works because, under the assumption, most entries in a row carry only the shift; an equal shift across outcomes is a simplification for hand calculation.",
      conceptsExplored: ["data-science-causal-specificity-confounding-test","data-science-invalid-instrument-plurality-identification"],
    },
    {
      instruction:
        "Break the assumption. Suppose X1 truly affects Y1 by 1.0 and Y2 by 0.5, with the same shift of 0.4, so its row is (1.4, 0.9, 0.4, 0.4). Repeat the median correction. Then add three more unaffected outcomes, giving (1.4, 0.9, 0.4, 0.4, 0.4, 0.4, 0.4), and repeat.",
      expectedOutcome:
        "With four outcomes the median is 0.65 and the corrected row is (0.75, 0.25, -0.25, -0.25), which is wrong everywhere. With seven outcomes the median is 0.4 and the corrected row is (1.0, 0.5, 0, 0, 0, 0, 0), exactly right: the toy correction survives two true effects once they are a minority of the outcomes.",
      hint: "Breadth matters relative to how many outcomes are studied, which is one reason wide studies help this kind of argument.",
      conceptsExplored: ["data-science-causal-specificity-confounding-test","data-science-parallel-trends-sensitivity-analysis"],
    },
    {
      instruction:
        "Relax the assumption to breadth two: at most two of the four outcomes may be affected, so in this toy the shift is estimated from the outcomes left after setting aside the two largest slopes. For the row (1.4, 0.9, 0.4, 0.4), which outcomes pin down the shift and what effects result? Compare with the breadth-one median answer from step 4, and say in one sentence what a sensitivity analysis for this kind of test has to report.",
      expectedOutcome:
        "Setting aside Y1 and Y2 leaves Y3 and Y4, both 0.4, so the shift is 0.4 and the effects are 1.0 on Y1 and 0.5 on Y2, the truth. Under breadth one the median gave 0.65 and the wrong row (0.75, 0.25, -0.25, -0.25), whose four nonzero entries also contradict the one-outcome bound. A sensitivity analysis has to report how far the assumed breadth can move before the test or the estimate changes its conclusion.",
      hint: "Setting aside the largest slopes assumes effects push slopes upward; it is a hand-calculation device, not the paper's procedure.",
      conceptsExplored: ["data-science-causal-specificity-confounding-test","data-science-parallel-trends-sensitivity-analysis"],
    },
    {
      instruction:
        "Connect to the paper (arXiv 2506.18469, 2025). List the parts of its framework, say what its assumption is about and what it does not need, and name the settings it says the framework suits.",
      expectedOutcome:
        "The framework has a causal specificity assumption, a quantitative measure of specificity, a hypothesis testing procedure, identification and estimation strategies, and a sensitivity analysis procedure for violations, with identification established under a nonparametric outcome model. The assumption concerns only the breadth of causal associations, unlike Hill's specificity, and needs no auxiliary variables such as instrumental variables or negative controls and no independence structures such as factor models. It is suited to exposure- and outcome-wide studies and is offered as a potential tool for invalid instruments in Mendelian randomization and selection bias in missing data analysis.",
      hint: "The median correction and the one-or-two breadth count were teaching devices; the paper establishes identification under a nonparametric outcome model.",
      conceptsExplored: ["data-science-causal-specificity-confounding-test","data-science-proximal-causal-inference-bridge-functions"],
    },
  ],
};
