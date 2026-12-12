/**
 * Claim-Design-Guarantee Alignment try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/claim-design-guarantee-alignment
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const claimDesignGuaranteeAlignmentSession: TrySessionDefinition = {
  id: "data-science-claim-design-guarantee-alignment-first-steps",
  title: "Claim, Design, Guarantee: When a Number Licenses a Conclusion",
  description:
    "Compute how false-alarm, equivalence and selection guarantees behave under the design they assume and under the design actually run, then audit a result by lining up claim, design and guarantee.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A two-group study fixes its sample size in advance and runs one test at alpha = 0.05 after all data are in. Write its claim, design and guarantee as three columns.",
      expectedOutcome:
        "Claim: the groups differ, because the null of no difference is rejected. Design: randomized assignment, fixed n, one analysis, hypothesis and test chosen in advance. Guarantee: if the null is true, the probability of a false alarm is at most 0.05. The 0.05 belongs to that whole design, not to the p-value alone.",
      hint: "A p-value is uniform on (0, 1) under a continuous null when its sample size is fixed in advance; computed at a data-dependent stopping time it is not.",
      conceptsExplored: ["data-science-claim-design-guarantee-alignment","data-hypothesis-testing"],
    },
    {
      instruction:
        "Now the analyst tests after every batch and stops at the first p < 0.05. As a reference, compute the chance of at least one false alarm among k independent tests at 0.05 for k = 5, 10 and 20.",
      expectedOutcome:
        "1 - 0.95^k gives about 0.226 for k = 5, 0.401 for k = 10 and 0.642 for k = 20. Interim looks reuse accumulating data, so they are positively correlated and the independent figures overstate the inflation for z-tests, but the false-alarm chance still grows with each added look, and with no limit on looks an unadjusted rule eventually rejects a true null with probability 1.",
      hint: "For two-sided z-tests on accumulating normal data, Sidak's inequality makes 1 - 0.95^k an upper bound on the false-alarm probability.",
      conceptsExplored: ["data-science-claim-design-guarantee-alignment","data-hypothesis-testing"],
    },
    {
      instruction:
        "Replace the rule by a betting e-process for a fair-coin null: start with wealth 1, multiply by 1.5 after a head and by 0.5 after a tail, and reject when wealth reaches 1/alpha = 20. Check that each factor has mean 1 under the null, then find how many straight heads reject and the wealth after H, H, T, H, H, H.",
      expectedOutcome:
        "Under the null the factor's mean is 0.5 x 1.5 + 0.5 x 0.5 = 1, so wealth is a test martingale and, by Ville's inequality, the chance it ever reaches 20 is at most 0.05 however often you look. Seven heads give 1.5^7, about 17.09, and eight give 1.5^8, about 25.63, so eight straight heads reject. H, H, T, H, H, H leaves 1.5^5 x 0.5, about 3.80: not yet evidence.",
      hint: "Markov's inequality gives P(E >= 1/alpha) <= alpha for one e-value; Ville's inequality extends this to the running maximum of a nonnegative martingale that starts at 1.",
      conceptsExplored: ["data-science-claim-design-guarantee-alignment","data-science-sequential-testing-by-betting"],
    },
    {
      instruction:
        "Set your numbers beside the paper's simulation of a two-group study with 100 interim looks, and record what each procedure was designed for and what it delivered.",
      expectedOutcome:
        "Repeatedly applying an unadjusted p < 0.05 rule produced false positives in 37.6% of studies, whereas the particular anytime-valid e-value procedure used produced 2.2%, below its theoretical 5% upper bound. The p-value guarantee assumed a single look; the e-value guarantee is built to remain valid when data are checked repeatedly, so it survived the monitoring design.",
      hint: "Do not try to reproduce 37.6% exactly: it depends on simulation settings the abstract does not give.",
      conceptsExplored: ["data-science-claim-design-guarantee-alignment","data-science-sequential-testing-by-betting"],
    },
    {
      instruction:
        "One trial reports a 90% confidence interval of (-1.5, 2.0) for a difference and another reports (-0.3, 0.8); the pre-specified equivalence margin is 1. Which result licenses the claim of no meaningful difference?",
      expectedOutcome:
        "Neither interval excludes 0, so neither shows a difference, but only the second lies inside (-1, 1); by the two one-sided tests rule at alpha = 0.05, equivalence follows when the 90% interval sits within the margin. The first result is merely inconclusive: a non-significant test is not evidence of equivalence, and that claim needs a design with a stated margin.",
      hint: "Two one-sided tests at level alpha amount to checking that the 100(1 - 2 alpha)% interval lies inside (-margin, margin).",
      conceptsExplored: ["data-science-claim-design-guarantee-alignment","data-confidence-intervals"],
    },
    {
      instruction:
        "An analyst checks 10 subgroups with no true effects, reports only the one with the smallest p, and claims a subgroup effect. Compute the chance of at least one p < 0.05 if the subgroup tests are independent, and the per-test level that restores a 0.05 family-wise bound.",
      expectedOutcome:
        "1 - 0.95^10 is about 0.401, so a significant subgroup appears in about 40% of null studies. Testing each subgroup at 0.05/10 = 0.005 (Bonferroni) bounds the family-wise false-alarm rate by 0.05 under any dependence. The claim concerned one subgroup, the design selected among ten, and the unadjusted test's guarantee assumed no selection.",
      hint: "The union bound gives the Bonferroni guarantee without any independence assumption.",
      conceptsExplored: ["data-science-claim-design-guarantee-alignment","data-science-selective-inference-pvalue-fission","stat-multiple-testing"],
    },
    {
      instruction:
        "Close with an audit of a published result: write its claim, list the design elements actually run (assignment, sampling, monitoring, selection, analysis), name the guarantee of the method used, and mark every element where the design run differs from the design the guarantee assumes.",
      expectedOutcome:
        "You produce a three-column table and conclude that the result licenses its claim only when all three align, which is the paper's Claim-Design-Guarantee framework. The paper also reports that in the biomedical literature about 96% of papers that report p-values still include at least one below 0.05, and ends with a decision tree, a method-selection table and a step-by-step workflow linked to current reporting guidelines (arXiv 2603.22594, 2026).",
      hint: "A mismatch need not kill the question; it calls for a method whose guarantee matches the design run, such as an anytime-valid test for monitored data.",
      conceptsExplored: ["data-science-claim-design-guarantee-alignment","data-responsible-practice","logic-projectibility-inference-chain-audit"],
    },
  ],
};
