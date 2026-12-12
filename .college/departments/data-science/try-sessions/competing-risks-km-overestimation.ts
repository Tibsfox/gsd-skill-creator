/**
 * Competing Risks KM Overestimation try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/competing-risks-km-overestimation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const competingRisksKmOverestimationSession: TrySessionDefinition = {
  id: "data-science-competing-risks-km-overestimation-first-steps",
  title: "Competing Risks: When Kaplan-Meier Treats the Dead as Merely Censored",
  description:
    "Using a ten-person cohort small enough to do by hand, compute naive one-minus-Kaplan-Meier risks and cumulative incidences, watch the gap appear only after competing events, and see that event ordering, not frequency alone, decides which cause is overstated.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Ten patients are followed to time 5 with no other loss to follow-up. One dies at t = 1 (event B, the competing event), one relapses at t = 2 (event A, the event of interest), one dies at t = 3, one relapses at t = 4, and six are event-free at t = 5. Without any survival formula, what fraction relapsed by t = 5, what fraction died, and what is the all-cause survival?",
      expectedOutcome:
        "With complete follow-up the real-world risks are plain proportions: relapse 2/10 = 0.20, death 2/10 = 0.20, any event 0.40, so all-cause survival is 0.60. These cumulative incidences add up to the all-cause risk because the two events are mutually exclusive.",
      hint: "A patient who died cannot relapse later, so the two event counts never overlap.",
      conceptsExplored: ["data-science-competing-risks-km-overestimation","data-probability-basics"],
    },
    {
      instruction:
        "Now treat death as censoring and compute the Kaplan-Meier survival for relapse. List the risk set just before each relapse, multiply the factors (1 - relapses / at risk), and report one minus the result at t = 5.",
      expectedOutcome:
        "At t = 2 the risk set is 9 (the death at t = 1 was removed as if censored), factor 8/9. At t = 4 it is 7, factor 6/7. KM = 48/63, about 0.762, so the naive relapse risk is about 0.238, above the true 0.20 by about 0.038. The naive method divided by risk sets that excluded the dead as though they might still relapse later.",
      hint: "The death at t = 3 also shrinks the risk set before the second relapse: 10 - 1 - 1 - 1 = 7.",
      conceptsExplored: ["data-science-competing-risks-km-overestimation"],
    },
    {
      instruction:
        "Compute the Aalen-Johansen cumulative incidence of relapse instead. Track all-cause survival S just before each event time, and at each relapse add S_before x (relapses / at risk). Compare with step 1.",
      expectedOutcome:
        "All-cause survival falls 1 -> 0.9 at t = 1 -> 0.8 at t = 2 -> 0.7 at t = 3 -> 0.6 at t = 4. Relapse incidence = 0.9 x 1/9 + 0.7 x 1/7 = 0.1 + 0.1 = 0.20, exactly the plain proportion. Weighting by all-cause survival counts only patients still alive and event-free, so the dead are never credited with a later relapse.",
      hint: "The two methods agree at t = 2 only if no death has happened yet; the first death is what makes them part.",
      conceptsExplored: ["data-science-competing-risks-km-overestimation"],
    },
    {
      instruction:
        "Repeat the naive calculation for death, treating relapse as censoring, and add the two naive risks. Compare the sum with the all-cause risk of 0.40.",
      expectedOutcome:
        "Naive death risk = 1 - (9/10)(7/8) = 1 - 0.7875 = 0.2125, above 0.20. The naive risks sum to about 0.238 + 0.2125 = 0.451, more than the all-cause risk of 0.40, which is impossible for real-world probabilities of mutually exclusive events. Here the summed excess is about 0.051; this textbook summary is our own, not the paper's TOD, whose closed form is given in the paper.",
      hint: "Each naive curve answers 'what if the other event could not happen?', and those two hypothetical worlds are not the observed one.",
      conceptsExplored: ["data-science-competing-risks-km-overestimation","data-probability-basics","data-science-claim-design-guarantee-alignment"],
    },
    {
      instruction:
        "Keep the same counts, two relapses and two deaths at times 1 to 4, but reorder them: first relapses at t = 1, 2 and deaths at t = 3, 4; then deaths at t = 1, 2 and relapses at t = 3, 4. Compute the naive relapse and death risks for each ordering.",
      expectedOutcome:
        "Relapses first: naive relapse risk 1 - (9/10)(8/9) = 0.20, no overestimation; naive death risk 1 - (7/8)(6/7) = 0.25, over by 0.05. Deaths first: relapse 0.25 and death 0.20. With identical event frequencies, the relapse overestimation ranges from 0 to 0.05 depending only on when deaths fall relative to relapses. This matches the paper's finding that competing event frequency alone is insufficient to characterise KM overestimation, and its event ordering theory of how temporal event allocation influences it.",
      hint: "The naive risk for a cause is overstated only by competing events that occur before that cause's own events.",
      conceptsExplored: ["data-science-competing-risks-km-overestimation"],
    },
    {
      instruction:
        "Simulate larger cohorts in lifelines: draw relapse and death times, add independent random censoring at increasing rates, and fit KaplanMeierFitter (death as censored) and AalenJohansenFitter for relapse on each replicate. How do the average gap and the spread of the estimates change as censoring grows?",
      expectedOutcome:
        "Across replicates the average gap between naive and cumulative-incidence risk stays roughly where it was, while each estimate scatters more as censoring removes information. This agrees with the paper's simulations, which show that independent censoring primarily affects precision rather than overestimation magnitude.",
      hint: "Under independent censoring each estimator still targets its own quantity; censoring only reduces how many subjects inform it.",
      conceptsExplored: ["data-science-competing-risks-km-overestimation","data-confidence-intervals"],
    },
    {
      instruction:
        "Write a reporting rule for a study with a frequent competing event. Which estimand does each method target, when is the naive curve harmless, and what does the paper add for deciding when cumulative incidence is needed?",
      expectedOutcome:
        "Report the cumulative incidence when the claim is about real-world risk, and say what the naive curve represents if it is shown; it is harmless only when few competing events precede the events of interest. The paper derives a closed-form Total Overestimation Diagnostic (TOD) that quantifies total KM overestimation directly from routine survival analysis output, and its Product Limit Error Equivalence shows inference for TOD reduces exactly to ordinary overall survival estimation; across six benchmark datasets, cause-specific overestimation is characterised by both total overestimation and temporal event allocation.",
      hint: "Fix the estimand first, as a target trial protocol would, and choose the estimator second.",
      conceptsExplored: ["data-science-competing-risks-km-overestimation","data-science-target-trial-estimand-specification"],
    },
  ],
};
