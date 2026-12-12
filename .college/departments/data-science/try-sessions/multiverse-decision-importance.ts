/**
 * Multiverse Decision Importance try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/multiverse-decision-importance
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const multiverseDecisionImportanceSession: TrySessionDefinition = {
  id: "data-science-multiverse-decision-importance-first-steps",
  title: "Which Judgment Call Moved the Result? Reading Importance off a Multiverse",
  description:
    "Build a tiny multiverse by hand, score each decision from its outcomes, and see how a surrogate model fitted to the outcomes can miss a decision that matters.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "An analysis has two binary judgment calls: A, keep or drop outliers, and B, adjust for a covariate or not. Count the universes in the multiverse, then count them again after adding a third decision with three options.",
      expectedOutcome:
        "Two binary decisions give 2*2 = 4 universes; adding a three-option decision gives 2*2*3 = 12. The multiverse grows as the product of the option counts.",
      hint: "Each universe is one full combination of choices.",
      conceptsExplored: ["data-science-multiverse-decision-importance"],
    },
    {
      instruction:
        "Suppose the four universes give effect estimates (A0,B0) = 0.10, (A0,B1) = 0.30, (A1,B0) = 0.12 and (A1,B1) = 0.32. Describe the distribution of outcomes: its range and its mean.",
      expectedOutcome:
        "The estimates run from 0.10 to 0.32 with mean 0.21. The distribution shows the conclusion's sensitivity to the choices but does not say which choice is responsible.",
      hint: "This distribution is what multiverse and specification curve analyses display.",
      conceptsExplored: ["data-science-multiverse-decision-importance","data-science-specification-agreement-band"],
    },
    {
      instruction:
        "Score each decision from the outcomes alone: for B, compare universes that differ only in B and average the absolute differences; do the same for A.",
      expectedOutcome:
        "For B: |0.30 - 0.10| = 0.20 and |0.32 - 0.12| = 0.20, mean 0.20. For A: |0.12 - 0.10| = 0.02 and |0.32 - 0.30| = 0.02, mean 0.02. The covariate decision moves the estimate ten times as much as the outlier rule.",
      hint: "A matched pair holds every other decision fixed, so the difference is due to the switched decision alone.",
      conceptsExplored: ["data-science-multiverse-decision-importance"],
    },
    {
      instruction:
        "Cross-check with a variance view. Compute the variance of the four outcomes, then the variance of the B-group means and of the A-group means, and express each as a share of the total.",
      expectedOutcome:
        "The total variance is 0.0101. The B-group means are 0.11 and 0.31, giving variance 0.0100, about 99% of the total; the A-group means are 0.20 and 0.22, giving 0.0001, about 1%. Here the two shares add up to the whole because the decisions do not interact.",
      hint: "Use population variance, dividing by the number of universes; with two equal groups the variance of the group means is the squared half-difference.",
      conceptsExplored: ["data-science-multiverse-decision-importance","data-science-generalizability-theory-benchmark-reliability"],
    },
    {
      instruction:
        "Now let the decisions interact: outcomes (A0,B0) = 0, (A0,B1) = 1, (A1,B0) = 1, (A1,B1) = 0. Fit the additive surrogate outcome = c + a*A + b*B by least squares and read its coefficients, then compute the matched-pair scores from step 3 again.",
      expectedOutcome:
        "The surrogate gives a = 0 and b = 0 with c = 0.5; it predicts 0.5 everywhere and explains none of the variance. The matched-pair scores are 1 for A and 1 for B, since switching either decision alone always changes the outcome by 1. Coefficients of a misspecified surrogate can declare decisive choices irrelevant, and the main-effect variance shares of step 4 are zero here too.",
      hint: "With a balanced 2-by-2 design the least-squares coefficient of A is the difference between the A1 and A0 means: 0.5 - 0.5.",
      conceptsExplored: ["data-science-multiverse-decision-importance"],
    },
    {
      instruction:
        "Relate the exercise to the cited paper and to the scope of the multiverse. Suppose the combination (A1,B1) had instead come out at 0.60, with the other three outcomes unchanged. Compute both matched-pair scores over all four universes, then again after removing (A1,B1) as implausible.",
      expectedOutcome:
        "Over all four universes B scores the mean of 0.20 and 0.48, which is 0.34, and A scores the mean of 0.02 and 0.30, which is 0.16. Without (A1,B1) only one matched pair is left for each: B scores 0.20 and A scores 0.02. Importance depends on which universes count as plausible. Rewolinski, Simson, Kreuter, Kern and Yu (arXiv 2610.38797, 2026) introduce DECIDE, a model-free framework that quantifies each decision's importance from the actual outcomes across the plausible decision space, avoiding issues of predictability by design, and give what is, to their knowledge, the first formal definition of the multiverse.",
      hint: "The hand scores here illustrate a model-free reading of a multiverse; they are not the paper's own definitions.",
      conceptsExplored: ["data-science-multiverse-decision-importance","data-science-identification-multiplicity-triangulation"],
    },
  ],
};
