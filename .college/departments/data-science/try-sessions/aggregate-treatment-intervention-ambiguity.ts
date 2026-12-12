/**
 * Aggregate Treatment Intervention Ambiguity try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/aggregate-treatment-intervention-ambiguity
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const aggregateTreatmentInterventionAmbiguitySession: TrySessionDefinition = {
  id: "data-science-aggregate-treatment-intervention-ambiguity-first-steps",
  title: "Aggregate Treatments: When Raising X by One Is Not One Intervention",
  description:
    "Work out by hand how an aggregate treatment hides several component-level interventions, why a linear IV ratio then answers a question chosen by the instrument, and what that means for the exclusion restriction.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with the smallest case: an outcome Y = 2*X1 + 0*X2 that depends on two components, while only the aggregate X = X1 + X2 is observed. Compute the change in Y when X rises by one unit in three ways: all through X1, all through X2, and half through each.",
      expectedOutcome:
        "The changes are 2, 0 and 1. Raising X by one unit has no single effect; the effect depends on how the unit is split across components, so 'the effect of X' is not yet a well-posed question.",
      hint: "Write each intervention as a pair (change in X1, change in X2) that sums to 1, then apply the coefficients 2 and 0.",
      conceptsExplored: ["data-science-aggregate-treatment-intervention-ambiguity","data-science-target-trial-estimand-specification"],
    },
    {
      instruction:
        "Add an instrument Z that moves the components: X1 = 1*Z + V1 and X2 = 3*Z + V2, with Y = 2*X1 + 0*X2 + U and V1, V2, U independent of Z. Raise Z by one and compute the change in X, the change in Y and the Wald ratio (change in Y)/(change in X).",
      expectedOutcome:
        "X rises by 1 + 3 = 4, Y rises by 2*1 + 0*3 = 2, and the ratio is 2/4 = 0.5. It equals (a1*b1 + a2*b2)/(a1 + a2) = (1*2 + 3*0)/4: the component effects weighted by how strongly Z moves each component.",
      hint: "In a linear model the population IV estimand Cov(Z,Y)/Cov(Z,X) equals this ratio of changes, because every term moves linearly with Z.",
      conceptsExplored: ["data-science-aggregate-treatment-intervention-ambiguity","data-science-invalid-instrument-plurality-identification"],
    },
    {
      instruction:
        "Keep the outcome equation but use a second instrument with the loadings swapped, X1 = 3*Z + V1 and X2 = 1*Z + V2, and then a third with loadings 2 and -1. Compute each Wald ratio and compare it with the component effects 2 and 0.",
      expectedOutcome:
        "Swapped loadings change X by 4 and Y by 6, ratio 1.5. Loadings 2 and -1 change X by 1 and Y by 4, ratio 4, outside the range 0 to 2 spanned by the component effects. Each ratio answers a different question set by how its instrument moves the components, and with opposite-signed loadings it is not even an average of the effects.",
      hint: "The weights are a_k/(a1 + a2); in the last case they are 2 and -1, and an average needs non-negative weights.",
      conceptsExplored: ["data-science-aggregate-treatment-intervention-ambiguity"],
    },
    {
      instruction:
        "Look for cases where the ambiguity disappears in this linear setting. Recompute the ratio for loadings 1 and 3 when both components have the same effect, Y = 1.5*X1 + 1.5*X2 + U, and then for an instrument that moves only X1 in the original model Y = 2*X1 + 0*X2 + U.",
      expectedOutcome:
        "With equal effects the ratio is (1*1.5 + 3*1.5)/4 = 1.5 whatever the loadings, because Y depends on the components only through their sum. An instrument that moves only X1 returns 2, which is the aggregate effect only for interventions made entirely through X1.",
      hint: "Treat these as consequences of the algebra above, not as a statement of the conditions in the cited paper.",
      conceptsExplored: ["data-science-aggregate-treatment-intervention-ambiguity","data-science-interference-exposure-mapping-estimands"],
    },
    {
      instruction:
        "Put the instruments from steps 2 and 3 side by side. Each moves Y only through X1 and X2, so neither breaks exclusion at the component level, yet their estimates are 0.5 and 1.5. Ask what a method that reads disagreement among instruments as a sign that some are invalid would conclude.",
      expectedOutcome:
        "It would flag at least one instrument as invalid although both respect exclusion for the components. With an aggregate treatment, instruments can disagree because they induce different component mixes, so the aggregate-level claim 'Z affects Y only through X' is stronger than the component-level story and needs its own justification.",
      hint: "Write Y = 0.5*X + (1.5*X1 - 0.5*X2) + U. The bracket does not move when the first instrument rises by one (1.5*1 - 0.5*3 = 0) but moves by 4 under the second (1.5*3 - 0.5*1), so read against 0.5 the second instrument seems to reach Y outside X.",
      conceptsExplored: ["data-science-aggregate-treatment-intervention-ambiguity","data-science-invalid-instrument-plurality-identification"],
    },
    {
      instruction:
        "Read the result through the cited paper. Model 'raise X by one' as a distribution over component-level ways of doing it, constrained to change the aggregate by one: as a stand-in, put weight w on 'all through X1' and 1 - w on 'all through X2'. Find the w at which the expected effect matches each estimate from steps 2 and 3.",
      expectedOutcome:
        "The expected effect is 2w, so it equals 0.5 at w = 0.25 and 1.5 at w = 0.75, the shares X1 takes of each instrument's push; no w between 0 and 1 gives 4, which would need w = 2. Tsao, Muandet, Eberhardt and Perković (arXiv 2601.12120, 2026) formalize this dependence with the aggregate-constrained component intervention distribution (ACID) and identify two key conditions under which standard IV estimators identify the aggregate effect, conditions they find contrived.",
      hint: "The two-point weighting is only an illustration of the idea; ACID is the paper's own formal object.",
      conceptsExplored: ["data-science-aggregate-treatment-intervention-ambiguity","data-science-bipartite-graphical-causal-models"],
    },
  ],
};
