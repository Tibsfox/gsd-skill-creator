/**
 * Judge Agreement Measurement Protocol try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/judge-agreement-measurement-protocol
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const judgeAgreementMeasurementProtocolSession: TrySessionDefinition = {
  id: "data-science-judge-agreement-measurement-protocol-first-steps",
  title: "Judge Agreement: Fix the Protocol, Then Compute",
  description:
    "Work through one set of judge and human verdicts under several statistics and protocols, and see which numbers are one statistic under different names, which differ by a marginal factor, and which move with protocol choices alone.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take 100 cases, each with a binary verdict (pass or fail) from an LLM judge and from a human annotator. Tabulate a = both pass = 40, b = judge pass and human fail = 10, c = judge fail and human pass = 20, d = both fail = 30. Compute accuracy (the share of cases where the two agree) and each rater's pass rate.",
      expectedOutcome:
        "Accuracy is (40 + 30)/100 = 0.70. The judge passes (40 + 10)/100 = 0.50 of cases and the human passes (40 + 20)/100 = 0.60, so the two raters already differ in their marginal pass rates.",
      hint: "Keep the four cells: every statistic in this session is a function of a, b, c and d.",
      conceptsExplored: ["data-science-judge-agreement-measurement-protocol"],
    },
    {
      instruction:
        "Code pass as 1 and fail as 0 and compute Pearson's r between the two 100-long vectors. Then compute Spearman's rho, Kendall's tau_b and the Matthews correlation coefficient on the same vectors (scipy.stats.spearmanr, scipy.stats.kendalltau, sklearn.metrics.matthews_corrcoef), and the phi coefficient (ad - bc)/sqrt((a+b)(c+d)(a+c)(b+d)).",
      expectedOutcome:
        "All five give 0.408: phi = (40*30 - 10*20)/sqrt(50*50*60*40) = 1000/sqrt(6,000,000) = 1000/2449.5 = 0.408. With binary verdicts, average ranks are a linear function of the 0/1 codes, and Kendall's concordant and discordant pairs number a*d and b*c, so the five names repeat one number.",
      hint: "Spearman's rho is Pearson's r on ranks; give tied values their average rank and look at what the ranks of a 0/1 vector are.",
      conceptsExplored: ["data-science-judge-agreement-measurement-protocol","data-correlation"],
    },
    {
      instruction:
        "Compute Cohen's kappa = (p_o - p_e)/(1 - p_e), where p_o is accuracy and p_e is the agreement expected from the two pass rates alone, p_e = 0.50*0.60 + 0.50*0.40. Compare it with phi. Then repeat both on a second table with equal pass rates: a = 40, b = 10, c = 10, d = 40.",
      expectedOutcome:
        "First table: p_e = 0.30 + 0.20 = 0.50, so kappa = (0.70 - 0.50)/0.50 = 0.40, a little below phi = 0.408; their ratio is 0.98. Second table: both raters pass 0.50 of cases, p_e = 0.50, accuracy is 0.80, and kappa = 0.60 = phi = 1500/2500. Kappa is pulled toward zero relative to phi only when the pass rates differ.",
      hint: "Standard algebra gives kappa = 2(ad - bc)/((a+b)(b+d) + (a+c)(c+d)), so kappa/phi is the geometric mean over the arithmetic mean of (a+b)(b+d) and (a+c)(c+d): at most 1, and exactly 1 when the two products match. Here 2*sqrt(2000*3000)/5000 = 0.98.",
      conceptsExplored: ["data-science-judge-agreement-measurement-protocol","data-correlation"],
    },
    {
      instruction:
        "Now a skewed table: a = 80, b = 10, c = 10, d = 0. Compute accuracy, kappa and phi. What question does each number answer?",
      expectedOutcome:
        "Accuracy is 0.80, yet p_e = 0.90*0.90 + 0.10*0.10 = 0.82, so kappa = (0.80 - 0.82)/0.18 = -0.111, and phi = (0 - 100)/sqrt(90*10*90*10) = -100/900 = -0.111. Accuracy counts raw matches; kappa and phi ask whether the judge agrees more than its pass rate alone would produce, and here it agrees less.",
      hint: "When almost every case passes, two raters agree often by chance alone; chance-corrected agreement removes that.",
      conceptsExplored: ["data-science-judge-agreement-measurement-protocol"],
    },
    {
      instruction:
        "Abstentions and invalid outputs: of 100 cases the judge abstains or returns an unparseable verdict on 20, and on the 80 retained cases it matches the human on 60. Report accuracy with the 20 dropped, counted as wrong, and counted as right. What can be said about accuracy over all 100 cases?",
      expectedOutcome:
        "Dropped: 60/80 = 0.75. Counted wrong: 60/100 = 0.60. Counted right: 80/100 = 0.80. Without knowing how the excluded cases would have gone, all-case accuracy is only known to lie in [0.60, 0.80], an interval whose width 0.20 equals the excluded fraction.",
      hint: "This is a worst-case bound: each excluded case could have been either a match or a miss.",
      conceptsExplored: ["data-science-judge-agreement-measurement-protocol"],
    },
    {
      instruction:
        "Pooling: a rubric has two criteria. On criterion A the judge matches humans on 81 of 90 verdicts; on criterion B on 5 of 10. Compute pooled (micro) accuracy over all 100 verdicts and the mean of the two per-criterion accuracies (macro).",
      expectedOutcome:
        "Micro: (81 + 5)/100 = 0.86. Macro: (0.90 + 0.50)/2 = 0.70. The verdicts are identical, yet the pooling rule alone moves the reported figure by 0.16, because micro weights each criterion by its number of verdicts and macro weights criteria equally.",
      hint: "Neither is wrong; each estimates a different quantity, which is why the protocol must name one.",
      conceptsExplored: ["data-science-judge-agreement-measurement-protocol","data-science-generalizability-theory-benchmark-reliability"],
    },
    {
      instruction:
        "Write a four-line protocol for a judge evaluation of your own (scale, retained cases, abstention and invalid-output handling, pooling) before computing anything. Then read the abstract of arXiv 2606.00093 and compare its reported spread with the spreads you produced.",
      expectedOutcome:
        "Each line of the protocol changes what the number estimates. The paper applies its analysis to three published LLM-judge evaluations; on a rubric benchmark carrying per-criterion human labels, protocol choice alone moves reported accuracy from 0.551 to 0.899 and carries kappa across zero without altering a single verdict, and it distills the analysis into a reporting checklist that makes agreement claims reconstructible and comparable.",
      hint: "Report one of the identical binary correlations rather than several, and state the two pass rates beside kappa.",
      conceptsExplored: ["data-science-judge-agreement-measurement-protocol","data-science-target-trial-estimand-specification"],
    },
  ],
};
