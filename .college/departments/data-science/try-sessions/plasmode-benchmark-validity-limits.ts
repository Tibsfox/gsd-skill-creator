/**
 * Plasmode Benchmark Validity Limits try-session (August-2026 arXiv scan).
 *
 * @module departments/data-science/try-sessions/plasmode-benchmark-validity-limits
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const plasmodeBenchmarkValidityLimitsSession: TrySessionDefinition = {
  id: "data-science-plasmode-benchmark-validity-limits-first-steps",
  title: "Build a Plasmode by Hand and See What It Can Prove",
  description:
    "Build a six-person plasmode with pencil and paper, watch the injected outcome model decide which estimator wins, see how fine covariates remove overlap, and work out why a benchmark failure refutes while a benchmark success does not certify.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take a six-person cohort with a binary covariate X and treatment A: (X, A) = (0,0), (0,0), (0,1), (1,0), (1,1), (1,1). Keep X and A as observed and regenerate the outcome with an injected effect of 2: Y = 1 + 2A + 3X, with no noise for now. List the six outcomes, then compute the plain difference in means between treated and untreated people and the difference within each level of X.",
      expectedOutcome:
        "The outcomes are 1, 1, 3, 4, 6, 6. Treated mean (3 + 6 + 6)/3 = 5 and untreated mean (1 + 1 + 4)/3 = 2, so the plain difference is 3, off by +1 from the injected effect because treatment is more common when X = 1. Within X = 0 the difference is 3 - 1 = 2 and within X = 1 it is 6 - 4 = 2, so the stratified estimate is 2. Because the effect was injected, the truth is known and each estimator can be scored.",
      hint: "This is the appeal of a plasmode: real covariate and treatment structure, with a known answer.",
      conceptsExplored: ["data-science-plasmode-benchmark-validity-limits"],
    },
    {
      instruction:
        "Change only the injected outcome model to Y = 1 + 2A, so X no longer matters, and add independent noise with variance 1 to each outcome. Both estimators are now unbiased, so compare their variances: the plain difference compares 3 treated with 3 untreated people, and the stratified estimate averages two strata that each compare 1 person with 2. Then return to Y = 1 + 2A + 3X with the same noise and compare mean squared errors.",
      expectedOutcome:
        "Without X in the outcome, the plain difference has variance 1/3 + 1/3 = 0.667; each stratum difference has variance 1 + 1/2 = 1.5 and the average of the two has variance (1.5 + 1.5)/4 = 0.75, so the plain difference wins. With 3X in the outcome, the plain difference has bias 1 and mean squared error 1 + 0.667 = 1.667 while the stratified estimate stays at 0.75, so the ranking reverses. Nothing about the cohort changed; the injected outcome model picked the winner.",
      hint: "An estimator whose working model matches the injected outcome model is handed the right answer by construction. That is the projection hazard, and here it operates with overlap fully intact.",
      conceptsExplored: ["data-science-plasmode-benchmark-validity-limits"],
    },
    {
      instruction:
        "Check overlap in the six-person cohort. Compute the propensity e(X) = P(A = 1 given X) at each level of X and the inverse-probability weights, 1/e for treated and 1/(1 - e) for untreated people. Then compute the weighted estimate (1/6) x [sum of Y/e over treated] - (1/6) x [sum of Y/(1 - e) over untreated] with the outcomes of step 1.",
      expectedOutcome:
        "e(0) = 1/3 and e(1) = 2/3. The weights are 3 for the treated person with X = 0, 1.5 for the two untreated people with X = 0, 1.5 for the two treated people with X = 1, and 3 for the untreated person with X = 1. The weighted estimate is (9 + 9 + 9)/6 - (1.5 + 1.5 + 12)/6 = 4.5 - 2.5 = 2, the injected effect. The largest weight is 3: both levels of X contain treated and untreated people, so overlap holds.",
      hint: "Overlap means every covariate value has a propensity strictly between 0 and 1, so no weight is unbounded.",
      conceptsExplored: ["data-science-plasmode-benchmark-validity-limits","data-science-causal-density-ratio"],
    },
    {
      instruction:
        "Now add a fine-grained covariate: each person's exact age, all six different. A plasmode that resamples whole rows of covariates and treatment from the cohort draws from a law in which a given age always arrives with the same treatment. What is the propensity given age in that simulated law, what happens to the weights, and what are two ways to restore overlap?",
      expectedOutcome:
        "Given age, the simulated propensity is exactly 0 or 1 for every person, so 1/e or 1/(1 - e) is unbounded and the simulated law has no overlap, whatever was true of the real population. Two repairs: regenerate treatment as a coin flip with a bounded propensity, for example one clipped to lie between 0.1 and 0.9 so that no weight exceeds 10; or coarsen the covariates, as in step 3 where the largest weight was 3.",
      hint: "The resampled law is the empirical distribution of six rows. With all covariate values distinct, treatment is a deterministic function of the covariates.",
      conceptsExplored: ["data-science-plasmode-benchmark-validity-limits","data-science-causal-density-ratio"],
    },
    {
      instruction:
        "Suppose a method claims 95% interval coverage for every data law with overlap. You run 1,000 replicates of a plasmode that has overlap, and its intervals cover the injected effect 800 times. Compute the Monte Carlo standard error of a coverage estimate when true coverage is 0.95, and how many standard errors 0.80 lies below 0.95. Then suppose instead the intervals covered 950 times: what has been shown?",
      expectedOutcome:
        "The standard error is sqrt(0.95 x 0.05 / 1000), about 0.0069, and the shortfall of 0.15 is about 22 standard errors, so the failure is not simulation noise. Because the simulated law has overlap it lies inside the class the claim covers, and the universal claim is refuted. Covering 950 times shows only that the method works on this one simulated law. It says nothing about other laws in the class, including the real target population, whose difficulty may differ in ways the analyst cannot verify.",
      hint: "A universal claim falls to one counterexample inside its scope and is not established by any finite list of favorable cases. The counterexample must lie inside the scope, which is why step 4 matters for refutation too.",
      conceptsExplored: ["data-science-plasmode-benchmark-validity-limits","log-inductive-reasoning","data-confidence-intervals"],
    },
    {
      instruction:
        "Connect to the paper. From the abstract of arXiv 2609.26186, state which estimators the coverage failure of an overlap-destroying plasmode falls on, what makes that failure disappear, what cross-fitting does, and which hazard remains after overlap is repaired. Match each statement to the earlier step that illustrates the mechanism.",
      expectedOutcome:
        "The abstract reports that when the real treatment is resampled with fine-grained covariates, the coverage failure falls on flexible, machine-learning-based estimators, while parametric-nuisance estimators, including inverse-probability weighting, stay near nominal; the failure disappears once the treatment is regenerated from a bounded propensity or the covariates are coarsened (step 4), and cross-fitting removes only part of it. Projection survives the regularity fix and can reverse estimator rankings even when overlap is intact (step 2). The paper also gives a regular-plasmode algorithm, and its summary is that a plasmode is a filter against estimators, not a warrant for them (step 5).",
      hint: "Mind the direction: the abstract does not say weighting fails in the overlap-destroying plasmode. It places the failure on flexible, machine-learning-based estimators and says parametric-nuisance ones stay near nominal.",
      conceptsExplored: ["data-science-plasmode-benchmark-validity-limits"],
    },
  ],
};
