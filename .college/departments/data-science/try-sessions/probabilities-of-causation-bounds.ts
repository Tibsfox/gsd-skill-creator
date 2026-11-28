/**
 * Probabilities of Causation Bounds try-session (August-2026 arXiv scan).
 *
 * @module departments/data-science/try-sessions/probabilities-of-causation-bounds
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const probabilitiesOfCausationBoundsSession: TrySessionDefinition = {
  id: "data-science-probabilities-of-causation-bounds-first-steps",
  title: "Probabilities of Causation: Bounding What No Individual Can Reveal",
  description:
    "Work a binary treatment example by hand: list the four response types, bound the probability of necessity and sufficiency from trial data, then tighten the interval with observational data and with a covariate. Finish by counting response types in the multivalued setting the cited paper addresses.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A treatment X is given (x) or withheld (x'), and each person recovers (y) or does not (y'). Every person carries two potential outcomes: Y_x, what happens if treated, and Y_x', what happens if untreated. List the possible pairs (Y_x, Y_x'), name each type of person, and say which type the probability of necessity and sufficiency (PNS) counts. How many of the two potential outcomes can be seen for one person?",
      expectedOutcome:
        "Four response types: (y, y) always recovers, (y, y') helped, (y', y) harmed, (y', y') never recovers. PNS = P(Y_x = y, Y_x' = y') is the share of helped people. Only one potential outcome per person is ever observed, the one for the treatment actually received, so no dataset shows directly who belongs to the helped type.",
      hint: "Two binary potential outcomes give 2 x 2 = 4 combinations.",
      conceptsExplored: ["data-science-probabilities-of-causation-bounds","log-causal-reasoning"],
    },
    {
      instruction:
        "A randomized trial reports P(y_x) = 0.7, the recovery rate when treated, and P(y_x') = 0.3, the recovery rate when untreated. Let a, b, c, d be the shares of the always, helped, harmed and never types. Write the equations the trial imposes, express b in terms of c, and find the range of b.",
      expectedOutcome:
        "a + b = 0.7, a + c = 0.3 and a + b + c + d = 1. Subtracting gives b = 0.4 + c, and then a = 0.3 - c and d = 0.3 - c, so c can be anything from 0 to 0.3. PNS = b therefore lies between 0.4 and 0.7. This is the general pattern: PNS is at least max{0, P(y_x) - P(y_x')} and at most min{P(y_x), P(y'_x')}, here max{0, 0.4} = 0.4 and min{0.7, 0.7} = 0.7.",
      hint: "Three equations and four unknowns leave one free parameter, and it is the share of harmed people.",
      conceptsExplored: ["data-science-probabilities-of-causation-bounds"],
    },
    {
      instruction:
        "Show that the interval from step 2 is sharp: write one full set of type shares (a, b, c, d) for each endpoint and check that both reproduce the trial rates 0.7 and 0.3. Then assume monotonicity, meaning nobody is harmed by treatment (c = 0). What does PNS become?",
      expectedOutcome:
        "Lower endpoint: (a, b, c, d) = (0.3, 0.4, 0, 0.3), giving a + b = 0.7 and a + c = 0.3. Upper endpoint: (0, 0.7, 0.3, 0), again a + b = 0.7 and a + c = 0.3. The two populations produce identical trial results, so the trial alone cannot narrow the interval from 0.4 to 0.7. Under monotonicity c = 0 and PNS is point-identified as P(y_x) - P(y_x') = 0.4.",
      hint: "Sharp means each endpoint is attained by some population consistent with the data, so no narrower interval is valid without more information.",
      conceptsExplored: ["data-science-probabilities-of-causation-bounds"],
    },
    {
      instruction:
        "Add observational data from people who chose for themselves whether to take the treatment: P(x, y) = 0.4, P(x, y') = 0.1, P(x', y) = 0.1, P(x', y') = 0.4, so P(y) = 0.5. Evaluate the Tian-Pearl bounds that combine both data sources. Lower: max{0, P(y_x) - P(y_x'), P(y) - P(y_x'), P(y_x) - P(y)}. Upper: min{P(y_x), P(y'_x'), P(x, y) + P(x', y'), P(y_x) - P(y_x') + P(x, y') + P(x', y)}.",
      expectedOutcome:
        "Lower = max{0, 0.4, 0.2, 0.2} = 0.4. Upper = min{0.7, 0.7, 0.8, 0.4 + 0.1 + 0.1} = min{0.7, 0.7, 0.8, 0.6} = 0.6. PNS now lies between 0.4 and 0.6: the observational table cuts the width from 0.3 to 0.2 by lowering the upper bound, even though observational data alone identify no causal effect.",
      hint: "A treated person who recovered has Y_x = y, an untreated person who recovered has Y_x' = y, and so on. The table therefore restricts how the four types can be split between those who chose treatment and those who did not.",
      conceptsExplored: ["data-science-probabilities-of-causation-bounds","data-science-causal-density-ratio"],
    },
    {
      instruction:
        "Bound the probability of necessity, PN = P(Y_x' = y' given x and y): among treated people who recovered, the share who would not have recovered untreated. Use lower = max{0, [P(y) - P(y_x')] / P(x, y)} and upper = min{1, [P(y'_x') - P(x', y')] / P(x, y)} with the numbers from steps 2 and 4.",
      expectedOutcome:
        "Lower = (0.5 - 0.3) / 0.4 = 0.5. Upper = (0.7 - 0.4) / 0.4 = 0.75. PN lies between 0.5 and 0.75: for a treated person who recovered, the probability that the recovery would not have happened without treatment is at least one half and at most three quarters.",
      hint: "PN conditions on what actually happened to the person, which is why the observational cell P(x, y) sits in the denominator.",
      conceptsExplored: ["data-science-probabilities-of-causation-bounds"],
    },
    {
      instruction:
        "Return to trial data alone and add a pre-treatment covariate Z with two equally likely levels. Running the trial within each level gives P(y_x | z1) = 0.9 and P(y_x' | z1) = 0.5, and P(y_x | z2) = 0.5 and P(y_x' | z2) = 0.1. Confirm that these average to 0.7 and 0.3, apply the step 2 bounds inside each level, and average the endpoints with weights 0.5 and 0.5.",
      expectedOutcome:
        "Averages: 0.5 x 0.9 + 0.5 x 0.5 = 0.7 and 0.5 x 0.5 + 0.5 x 0.1 = 0.3. Level z1: lower max{0, 0.4} = 0.4, upper min{0.9, 0.5} = 0.5. Level z2: lower max{0, 0.4} = 0.4, upper min{0.5, 0.9} = 0.5. Averaged, PNS lies between 0.4 and 0.5, inside the unstratified interval from 0.4 to 0.7: the covariate cuts the width from 0.3 to 0.1.",
      hint: "PNS is the weighted average of the within-level PNS values. An average of minima is never larger than the minimum of the averages, and an average of maxima is never smaller than the maximum of the averages, so stratifying never loosens the bounds.",
      conceptsExplored: ["data-science-probabilities-of-causation-bounds"],
    },
    {
      instruction:
        "Move to the multivalued setting of arXiv 2608.12657. Suppose the treatment has three levels and the outcome has three values. How many response types are there, how many free shares, and how many free numbers does a trial supply? Compare with the binary case and say what the comparison implies about the need for extra causal knowledge.",
      expectedOutcome:
        "A response type is a triple (Y_x1, Y_x2, Y_x3) with three possible values in each slot, so there are 3^3 = 27 types and 26 free shares, against 4 types and 3 free shares in the binary case. A trial supplies three outcome distributions with 2 free numbers each, 6 in all, against 2 in the binary case. The trial leaves 26 - 6 = 20 dimensions of the type distribution undetermined instead of 3 - 2 = 1, so far more is left to be pinned down by other information. The paper derives tighter bounds for multivalued probabilities of causation by incorporating causal information encoded in covariates and mediators, and its simulation studies show the proposed bounds are tighter than existing nonbinary bounds.",
      hint: "Step 6 used a covariate in the binary case. The paper's abstract names covariates and mediators as the two carriers of the extra causal information.",
      conceptsExplored: ["data-science-probabilities-of-causation-bounds"],
    },
  ],
};
