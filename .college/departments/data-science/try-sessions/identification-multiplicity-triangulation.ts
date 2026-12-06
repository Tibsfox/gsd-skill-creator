/**
 * Identification Multiplicity Triangulation try-session (November-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/identification-multiplicity-triangulation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const identificationMultiplicityTriangulationSession: TrySessionDefinition = {
  id: "data-science-identification-multiplicity-triangulation-first-steps",
  title: "Identification Multiplicity: What Agreement Between Analyses Can and Cannot Show",
  description:
    "Work through toy analyses of one causal question to see a shared bias cancel in every comparison, a gap split into target and bias differences, and when an average of analyses still means something causal.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Suppose the true effect of a program is 2.0. Analysis A adjusts for measured covariates; analysis B uses a different comparison group. Both assume there is no unmeasured confounder, and that shared assumption fails, adding +0.5 to each result. Ignoring sampling noise, what does each analysis report, and what is their difference?",
      expectedOutcome:
        "Both report 2.5 and their difference is 0. The two analyses agree exactly and both are wrong by 0.5. Agreement here says nothing about the assumption they share, because a bias common to all analyses cancels in every comparison among them.",
      hint: "Write each result as target plus bias. The difference of two results with the same target contains only the difference of their biases.",
      conceptsExplored: ["data-science-identification-multiplicity-triangulation","data-science-target-trial-estimand-specification"],
    },
    {
      instruction:
        "Add analysis C, an instrumental-variable analysis that does not need the no-unmeasured-confounder assumption but needs an exclusion restriction instead. Suppose its bias is 0, so it reports 2.0. Compute A minus C. Then give two different stories about which assumption failed that produce the same gap.",
      expectedOutcome:
        "A minus C is 2.5 - 2.0 = 0.5. Story one: the truth is 2.0, A is biased by +0.5 and C is right. Story two: the truth is 2.5, A is right and C is biased by -0.5 because exclusion fails. The gap shows that the assumptions on which A and C differ cannot all hold, a differential violation, but it cannot say which side is at fault.",
      hint: "A comparison is informative only about assumptions made by one analysis and not by the other.",
      conceptsExplored: ["data-science-identification-multiplicity-triangulation","data-science-invalid-instrument-plurality-identification"],
    },
    {
      instruction:
        "Now let the targets differ too. A targets the average effect in the whole population, 2.0, and is biased by +0.5, so it reports 2.5. C identifies the effect only among units whose treatment responds to the instrument, where the effect is 3.0, with no bias, so it reports 3.0. Split the observed gap C minus A into a difference of targets and a difference of biases.",
      expectedOutcome:
        "The gap is 3.0 - 2.5 = 0.5. The difference of targets is 3.0 - 2.0 = 1.0 and the difference of biases is 0 - 0.5 = -0.5; they sum to 0.5. The previous step produced a gap of the same size from bias alone, so a gap by itself does not show whether analyses disagree about one answer or are answering different questions.",
      hint: "The paper gives a single decomposition that separates identification discrepancies from differences in causal targets and makes both terms explicit in fourteen examples.",
      conceptsExplored: ["data-science-identification-multiplicity-triangulation","data-science-target-trial-estimand-specification"],
    },
    {
      instruction:
        "Two analyses that identify the same target give independent estimates 2.4 (standard error 0.2) and 1.8 (standard error 0.4). Compute the inverse-variance weights, the combined estimate and its standard error. Then suppose the two estimates share data and have correlation 0.5, and compute the true variance of that same weighted average.",
      expectedOutcome:
        "The variances are 0.04 and 0.16, so the weights are 25 / 31.25 = 0.8 and 0.2. The combined estimate is 0.8 x 2.4 + 0.2 x 1.8 = 2.28 with variance 1 / 31.25 = 0.032, standard error about 0.179. With correlation 0.5 the covariance is 0.04 and the same average has variance 0.64 x 0.04 + 0.04 x 0.16 + 2 x 0.8 x 0.2 x 0.04 = 0.0448, standard error about 0.212: worse than the first estimate alone (0.2).",
      hint: "Efficient combination needs the sampling dependence among the estimates, the third structure in the paper's description of a collection. With this covariance the best weights are 1 and 0.",
      conceptsExplored: ["data-science-identification-multiplicity-triangulation","data-confidence-intervals"],
    },
    {
      instruction:
        "Return to different targets: the first analysis identifies an effect of 2.0 and the second an effect of 3.0, with the same standard errors 0.2 and 0.4. What number does the precision-weighted average converge to? Recompute after the second study doubles its sample so that its variance halves to 0.08.",
      expectedOutcome:
        "With weights 0.8 and 0.2 the average converges to 0.8 x 2.0 + 0.2 x 3.0 = 2.2. After the second variance falls to 0.08 the weights are 25 / 37.5 = 2/3 and 1/3, and the limit is 2/3 x 2.0 + 1/3 x 3.0, about 2.33. The quantity being estimated moved because a study got larger, not because any population or effect changed, so these weights define no causal target.",
      hint: "The paper states that precision weights, regression-implied weights and hierarchical models do not supply a causal interpretation of an average by themselves.",
      conceptsExplored: ["data-science-identification-multiplicity-triangulation"],
    },
    {
      instruction:
        "Use a weaker premise. Form 95% intervals (multiplier 1.96) for the two estimates of step 4, 2.4 with standard error 0.2 and 1.8 with standard error 0.4, and take their union. Then, assuming only that the first analysis cannot underestimate the effect, give a one-sided 95% upper bound from it with the multiplier 1.645.",
      expectedOutcome:
        "The intervals are 2.4 +/- 0.392 = [2.008, 2.792] and 1.8 +/- 0.784 = [1.016, 2.584]; their union is [1.016, 2.792]. If at least one analysis is valid, the union covers the common target with probability at least 95%, whichever one it is. With a bias known to be non-negative, the target is at most 2.4 + 1.645 x 0.2 = 2.729 with 95% confidence. Both statements are less sharp than an efficient combination but rest on weaker premises.",
      hint: "These illustrate one of the three ways in which, according to the paper, averaging retains a causal interpretation: inference under weaker premises such as validity of at least one analysis or a known sign of its bias. The other two are efficient combination of analyses that identify one target and a projection of a causal curve with a declared approximating family and weighting measure.",
      conceptsExplored: ["data-science-identification-multiplicity-triangulation","data-confidence-intervals"],
    },
  ],
};
