/**
 * Support Restriction Joint Outcome Identification try-session (November-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/support-restriction-joint-outcome-identification
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const supportRestrictionJointOutcomeIdentificationSession: TrySessionDefinition = {
  id: "data-science-support-restriction-joint-outcome-identification-first-steps",
  title: "Support Restrictions: When Margins Pin Down the Joint Potential Outcomes",
  description:
    "A pencil-and-paper pass through a binary treatment and binary outcome: count unknowns against margins, see the interval that remains, then watch monotonicity and an invertible similarity matrix turn it into one answer.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take a randomized trial with a binary treatment and binary outcome. Each unit has a pair (Y(0), Y(1)). List the four possible pairs and name them. The trial gives P(Y(1)=1) = 0.7 and P(Y(0)=1) = 0.4. Count the free unknown probabilities of the joint distribution and the independent equations the trial supplies.",
      expectedOutcome:
        "The strata are (0,0) never, (0,1) helped, (1,0) hurt and (1,1) always. Four probabilities summing to 1 leave 3 free unknowns; the two margins give 2 independent equations. One degree of freedom is left, so the joint distribution is not identified.",
      hint: "Randomization makes treatment unconfounded, so each arm estimates one margin, but no unit is ever seen under both treatments.",
      conceptsExplored: ["data-science-support-restriction-joint-outcome-identification"],
    },
    {
      instruction:
        "Let d be the unknown probability of the hurt stratum (1,0). Using the margins 0.7 and 0.4, write the other three strata probabilities in terms of d, find the values of d that keep every probability non-negative, and give the resulting range for the helped stratum.",
      expectedOutcome:
        "always = 0.4 - d, helped = 0.3 + d, never = 0.3 - d. Non-negativity requires d between 0 and 0.3, so the probability of being helped is only known to lie between 0.3 and 0.6. The data give an interval, not a number.",
      hint: "P(Y(0)=1) = hurt + always and P(Y(1)=1) = helped + always.",
      conceptsExplored: ["data-science-support-restriction-joint-outcome-identification","data-science-probabilities-of-causation-bounds"],
    },
    {
      instruction:
        "Impose monotonicity: treatment never hurts, so the stratum (1,0) is removed from the support. Recompute the three remaining probabilities.",
      expectedOutcome:
        "With d = 0: never = 0.3, helped = 0.3, always = 0.4. Three strata leave 2 free unknowns, matched by the 2 margin equations, so the joint distribution is now a single point.",
      hint: "Removing a stratum is a restriction on the support, not on the margins: the trial data are unchanged.",
      conceptsExplored: ["data-science-support-restriction-joint-outcome-identification","data-science-probabilities-of-causation-bounds"],
    },
    {
      instruction:
        "Build the similarity matrix: for each pair of strata, count the treatments under which they give the same outcome (a stratum agrees with itself under both). Do it for all four strata in the order never, helped, hurt, always, then for the three monotone strata never, helped, always. Compute each determinant.",
      expectedOutcome:
        "Full support: rows (2,1,1,0), (1,2,0,1), (1,0,2,1), (0,1,1,2). Row 1 minus row 2 minus row 3 plus row 4 is zero, so the determinant is 0 and the matrix is not invertible. Monotone support: rows (2,1,0), (1,2,1), (0,1,2) with determinant 4, so it is invertible, matching steps 1 to 3.",
      hint: "Never (0,0) and always (1,1) agree under no treatment, so their entry is 0; never and helped agree only under control, so their entry is 1.",
      conceptsExplored: ["data-science-support-restriction-joint-outcome-identification"],
    },
    {
      instruction:
        "Use the monotone matrix to recover the answer by linear algebra. For each stratum add the observed margin probabilities of the outcomes it produces: never uses P(Y(0)=0) + P(Y(1)=0), helped uses P(Y(0)=0) + P(Y(1)=1), always uses P(Y(0)=1) + P(Y(1)=1). Solve the 3 by 3 system with these right-hand sides. (This is a direct linear-algebra reading for the session, not a formula quoted from the paper.)",
      expectedOutcome:
        "The right-hand sides are 0.9, 1.3 and 1.1. Solving 2a + b = 0.9, a + 2b + c = 1.3, b + 2c = 1.1 gives never a = 0.3, helped b = 0.3, always c = 0.4, the same point as step 3. With the singular 4 by 4 matrix the system has a line of solutions instead.",
      hint: "The similarity matrix is the indicator matrix that maps strata to margins, multiplied by its own transpose; it is invertible exactly when that map loses no information.",
      conceptsExplored: ["data-science-support-restriction-joint-outcome-identification"],
    },
    {
      instruction:
        "Test two estimands for an additive form g(y0, y1) = a(y0) + b(y1). First the average effect, with g = y1 - y0. Then the proportion helped, with g = 1 on (0,1) and 0 elsewhere: check the condition g(0,0) + g(1,1) = g(0,1) + g(1,0) on the full support, then compare g with y1 - y0 on the three monotone strata.",
      expectedOutcome:
        "y1 - y0 is additive on any support, so the average effect 0.7 - 0.4 = 0.3 needs no restriction. For the proportion helped the full-support condition reads 0 = 1 and fails, so it is not identified there; on the monotone support g equals y1 - y0 on all three strata (0, 1, 0), so it is additive and identified as 0.3.",
      hint: "An additive integrand is an average of one-arm quantities, and each arm of the trial identifies those.",
      conceptsExplored: ["data-science-support-restriction-joint-outcome-identification","data-science-probabilities-of-causation-bounds"],
    },
    {
      instruction:
        "Now suppose the trial had shown P(Y(1)=1) = 0.4 and P(Y(0)=1) = 0.7. Apply the monotone formulas (always = P(Y(0)=1), helped = P(Y(1)=1) - P(Y(0)=1), never = 1 - P(Y(1)=1)) and say what the result means. Then, with two treatments and three outcome levels, count the strata and compute the rank of their similarity matrix (a few lines of code). Finish by listing what the abstract of arXiv 2611.31900 says the paper adds.",
      expectedOutcome:
        "always = 0.7, helped = -0.3, never = 0.6: a negative probability, so the data refute monotonicity, which is a testable implication of the restriction. Three outcome levels give 9 strata; their 9 by 9 similarity matrix has rank 5, so at least 4 strata must be ruled out before the matrix can be invertible. The paper gives the criterion for any finite treatments and outcomes (identification under unconfoundedness if and only if the similarity matrix is invertible), an identification formula, the additive-representation condition for average estimands and sharp testable implications, and states that its results unify and generalize a broad range of identification results in the literature.",
      hint: "A restriction is checkable when it forces the identified strata probabilities to be non-negative; the criterion itself is read from the support alone, before any data arrive.",
      conceptsExplored: ["data-science-support-restriction-joint-outcome-identification"],
    },
  ],
};
