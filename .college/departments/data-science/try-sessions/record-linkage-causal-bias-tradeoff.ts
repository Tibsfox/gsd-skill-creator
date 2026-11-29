/**
 * Record Linkage Causal Bias Tradeoff try-session (October-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/record-linkage-causal-bias-tradeoff
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const recordLinkageCausalBiasTradeoffSession: TrySessionDefinition = {
  id: "data-science-record-linkage-causal-bias-tradeoff-first-steps",
  title: "Record Linkage and Causal Bias: Two Ways a Join Can Mislead",
  description:
    "A guided pass from linking three records by hand, through a worked example in which wrong links shrink an effect and strict linkage shifts the sample, to reweighting the linked sample and the tradeoff the cited paper analyses.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with three people and no shared identifier. A baseline file lists name, birth year and treatment: J. Smith 1980 treated; J. Smith 1980 untreated; Q. Zabrowski 1980 treated. An outcome registry lists name, birth year and outcome for the same three people in unknown order. Link on name and birth year under two rules: strict (link only when exactly one candidate matches) and lenient (link everyone, pairing tied candidates at random). For each rule give the number of links, the expected number of wrong links, and the share of linked records with the distinctive name.",
      expectedOutcome:
        "Strict: 1 link (Zabrowski), 0 wrong, and the linked sample is 100% distinctive although the baseline is only 1/3 distinctive. Lenient: 3 links; the two Smith records are both paired correctly with probability 1/2 and both wrongly otherwise, so the expected number of wrong links is 2 x 1/2 = 1, an expected wrong-link share of 1/3, while the linked sample keeps the baseline mix. One rule changes who is in the sample; the other changes whose outcome is attached.",
      hint: "With two indistinguishable candidates there are only two possible pairings, and exactly one of them is right.",
      conceptsExplored: ["data-science-record-linkage-causal-bias-tradeoff","data-data-quality"],
    },
    {
      instruction:
        "Set a benchmark with perfect linkage. A large baseline population is half distinctive-profile (D = 1) and half common-profile (D = 0), and half of each group is treated. Outcome risks are: D = 1 treated 0.40, untreated 0.10; D = 0 treated 0.20, untreated 0.10. Compute the overall risk in each arm and the risk difference for the baseline population.",
      expectedOutcome:
        "Treated risk is 0.5 x 0.40 + 0.5 x 0.20 = 0.30 and untreated risk is 0.10, so the baseline risk difference is 0.20. The effect is 0.30 among distinctive profiles and 0.10 among common ones, and 0.20 is their equal-weight average. That number, the effect in the baseline population, is the estimand for the rest of the session.",
      hint: "Average the two stratum risks with the baseline weights 0.5 and 0.5.",
      conceptsExplored: ["data-science-record-linkage-causal-bias-tradeoff","data-science-target-trial-estimand-specification"],
    },
    {
      instruction:
        "Introduce linkage errors. Everyone is linked, but 20% of links are wrong in each arm, and a wrong link attaches the outcome of a randomly chosen registry record, unrelated to the person's treatment. First find the outcome risk of a random registry record, then the observed risk in each arm and the observed risk difference.",
      expectedOutcome:
        "A random registry record has risk 0.5 x 0.30 + 0.5 x 0.10 = 0.20. Observed treated risk is 0.8 x 0.30 + 0.2 x 0.20 = 0.28 and observed untreated risk is 0.8 x 0.10 + 0.2 x 0.20 = 0.12, so the estimate is 0.16 instead of 0.20. Under this error model a wrong-link share f shrinks the difference to (1 - f) x 0.20: attenuation toward zero. The cause is a consistency failure, since for a wrongly linked person the recorded outcome is not that person's outcome under the treatment received.",
      hint: "Each arm is a mixture: 80% true outcomes for that arm and 20% draws from the whole registry. Causal consistency is a different idea from the consistency dimension of data quality.",
      conceptsExplored: ["data-science-record-linkage-causal-bias-tradeoff","data-data-quality"],
    },
    {
      instruction:
        "Now make linkage strict, so that no link is wrong, at a price: 90% of distinctive profiles are linked but only 30% of common profiles, with linkage unrelated to treatment and outcome inside each group. Compute the share of the linked sample that is distinctive, the risk in each arm of the linked sample, and the risk difference.",
      expectedOutcome:
        "The linked groups are 0.5 x 0.9 = 0.45 and 0.5 x 0.3 = 0.15 of the baseline, so 60% of people are linked and 0.45/0.60 = 75% of them are distinctive, against 50% at baseline: a covariate shift. Treated risk is 0.75 x 0.40 + 0.25 x 0.20 = 0.35, untreated risk is 0.10, and the estimate is 0.25. It is a correct effect for the linked sample and is off by +0.05 for the baseline population.",
      hint: "The shift moves the estimate only because the effect differs between the groups (0.30 against 0.10); with equal effects in both groups it would not move.",
      conceptsExplored: ["data-science-record-linkage-causal-bias-tradeoff","data-sampling-bias"],
    },
    {
      instruction:
        "Generalise the strict-linkage estimate back to the baseline population. Distinctiveness D is recorded for everyone at baseline, so use it in two equivalent ways: (a) standardise the two stratum effects seen in the linked data to the baseline mix, and (b) weight each linked person by 1 divided by their group's linkage probability and recompute the mix of D.",
      expectedOutcome:
        "(a) 0.5 x 0.30 + 0.5 x 0.10 = 0.20, the baseline effect. (b) The weights are 1/0.9, about 1.11, and 1/0.3, about 3.33; the weighted group sizes are 0.45/0.9 = 0.5 and 0.15/0.3 = 0.5, which restores the 50/50 mix and with it the estimate 0.20. The repair works because linkage depended only on a covariate measured in the baseline sample; had recovery depended on something unrecorded that also changes the effect, neither calculation could be carried out.",
      hint: "This is the same reweighting used to correct a survey whose response rates differ between groups.",
      conceptsExplored: ["data-science-record-linkage-causal-bias-tradeoff","data-sampling-bias"],
    },
    {
      instruction:
        "Put the rules side by side and connect them to the cited paper. Fill a three-row table (lenient, strict, strict plus reweighting) with the share of wrong links, the share of distinctive profiles in the analysed sample, the estimate, and its error against the baseline effect 0.20. Then say what the strict estimate becomes if the effects are swapped, 0.10 for distinctive profiles and 0.30 for common ones.",
      expectedOutcome:
        "Lenient: 20% wrong links, 50% distinctive, estimate 0.16, error -0.04. Strict: 0% wrong, 75% distinctive, estimate 0.25, error +0.05. Strict plus reweighting: 0% wrong, 50% distinctive after weighting, estimate 0.20, error 0. With the effects swapped the baseline effect is still 0.20 but the strict estimate is 0.75 x 0.10 + 0.25 x 0.30 = 0.15, an error of -0.05: attenuation pulls toward zero, while the sampling error has no fixed direction. This is the pattern the paper (arXiv 2611.00760, 2026) examines: linkage errors primarily threaten consistency and lead to attenuation bias, more stringent linkage brings sampling bias from a covariate shift between the baseline and the linked samples, and the effect estimated on linked data can be generalised, with linkage decisions informed accordingly. The paper also identifies when inference on linked data should be treated with caution or even abandoned.",
      hint: "Ask two questions of each row: whose outcome is attached to each person, and who is in the analysed sample?",
      conceptsExplored: ["data-science-record-linkage-causal-bias-tradeoff","data-sampling-bias","data-science-target-trial-estimand-specification"],
    },
  ],
};
