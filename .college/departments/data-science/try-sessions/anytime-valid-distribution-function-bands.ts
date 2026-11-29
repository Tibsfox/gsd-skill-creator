/**
 * Anytime-Valid Distribution Function Bands try-session (October-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/anytime-valid-distribution-function-bands
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const anytimeValidDistributionFunctionBandsSession: TrySessionDefinition = {
  id: "data-science-anytime-valid-distribution-function-bands-first-steps",
  title: "Anytime-Valid CDF Bands: Covering a Whole Distribution Function at Every Moment",
  description:
    "A guided pass from a five-value stream and the fixed-sample CDF band, through the cost of peeking and the failure of the marginal CDF under dependence, to the time-averaged conditional CDF and the price of covering every point at once.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the stream 3, 1, 4, 1, 5 arriving one value at a time. After each arrival t = 1, ..., 5 compute the empirical CDF at the single point x = 3: the fraction of the values seen so far that are at most 3. Write the five fractions in a row.",
      expectedOutcome:
        "The running values are 1/1 = 1, 2/2 = 1, 2/3 (about 0.667), 3/4 = 0.75 and 3/5 = 0.6. The empirical CDF at a point is not one number but a path over time, and a band that will be watched as data arrive has to be right along the whole path, at x = 3 and at every other x.",
      hint: "Count how many of the first t values are less than or equal to 3, then divide by t.",
      conceptsExplored: ["data-science-anytime-valid-distribution-function-bands"],
    },
    {
      instruction:
        "Recall the fixed-sample band. For n independent draws from one distribution, the Dvoretzky-Kiefer-Wolfowitz inequality says the empirical CDF stays within eps = sqrt(ln(2/alpha) / (2n)) of the true CDF at all points at once with probability at least 1 - alpha. Compute eps for alpha = 0.05 at n = 100 and at n = 400.",
      expectedOutcome:
        "eps = sqrt(ln(40)/200) = 0.136 at n = 100 and sqrt(ln(40)/800) = 0.068 at n = 400: four times the data halves the width. You note the two things this band assumes: independent, identically distributed data, and a single n fixed before looking.",
      hint: "ln(40) is about 3.689.",
      conceptsExplored: ["data-science-anytime-valid-distribution-function-bands","data-confidence-intervals"],
    },
    {
      instruction:
        "Now peek. If you recompute the band after every new observation and stop when it looks interesting, every look has its own chance of failure. Pay for all looks with a union bound: give time t the error budget alpha / (t(t+1)) and recompute the half-width sqrt(ln(2 t(t+1) / alpha) / (2t)) at t = 100 and t = 400 for alpha = 0.05. Check that the budgets add up to alpha over t = 1, 2, 3, ...",
      expectedOutcome:
        "The half-widths are 0.254 at t = 100 and 0.140 at t = 400, against 0.136 and 0.068 for a single planned look. Because 1/(t(t+1)) = 1/t - 1/(t+1), the budgets telescope and sum to exactly alpha, so for independent, identically distributed data the wider band holds at every time simultaneously. Validity over all times costs width; this crude version roughly doubles it.",
      hint: "At t = 100 the argument of the logarithm is 2 x 100 x 101 / 0.05 = 404000.",
      conceptsExplored: ["data-science-anytime-valid-distribution-function-bands","data-science-sequential-testing-by-betting","stat-multiple-testing"],
    },
    {
      instruction:
        "Break independence completely. Let X_1 be 0 or 1 with probability 1/2 each, and let every later observation copy X_1. The marginal chance that any X_t is at most 0 is 1/2. Suppose X_1 = 0. At t = 10 compute (a) the empirical CDF at x = 0 and (b) the time-averaged conditional CDF at x = 0, meaning the average over i = 1, ..., 10 of P(X_i <= 0 given the observations before i).",
      expectedOutcome:
        "(a) is 10/10 = 1, nowhere near the marginal value 0.5, and it never will be, so no shrinking band around the marginal CDF can be valid here. (b) is (0.5 + 9 x 1)/10 = 0.95: the first term is 0.5 because nothing was known yet, and the other nine are 1 because the past already fixes the value. The gap between (a) and (b) is 0.05. The time-averaged conditional CDF is the target the data still track under dependence.",
      hint: "Given X_1 = 0, the conditional probability that X_i <= 0 is 1 for every i from 2 onward.",
      conceptsExplored: ["data-science-anytime-valid-distribution-function-bands"],
    },
    {
      instruction:
        "Find the reason that gap is small. For a fixed x define the surprise at step i as D_i = 1{X_i <= x} - P(X_i <= x given the past). Explain why its conditional mean is zero whatever the dependence, and why the empirical CDF minus the time-averaged conditional CDF at time t equals (D_1 + ... + D_t)/t. Evaluate the surprises for the copycat stream at x = 0 and give the size of the gap at t = 100.",
      expectedOutcome:
        "The conditional mean of the indicator is exactly the conditional probability subtracted from it, so each D_i averages to zero given the past and lies in an interval of length 1. In the copycat stream D_1 is +0.5 or -0.5 and every later D_i is 0, so the gap has size 0.5/t: 0.05 at t = 10 and 0.005 at t = 100. Running sums of such fair, bounded surprises are martingales; applied to a nonnegative wealth process built from them, Ville's inequality bounds the chance of ever crossing a boundary, at all times at once, for one fixed x.",
      hint: "A bettor who wagers on the event X_i <= x at the conditional odds plays a fair game; that is the link to testing by betting.",
      conceptsExplored: ["data-science-anytime-valid-distribution-function-bands","data-science-sequential-testing-by-betting"],
    },
    {
      instruction:
        "Now pay for many points, not one. Arrange seven thresholds fixed in advance as a binary search tree: 4 at the root (depth 0), 2 and 6 at depth 1, and 1, 3, 5, 7 at depth 2. Give a node at depth d the error budget alpha / 2^(2d+1). With alpha = 0.05 find the budget at each depth, check the total, and for n = 100 independent draws compute the two-sided Hoeffding half-width sqrt(ln(2/budget) / (2n)) at depth 0 and at depth 2. This allocation is only an illustration of how a depth can set a width; it is not the paper's construction.",
      expectedOutcome:
        "The budgets are 0.025 at depth 0, 0.00625 at depth 1 and 0.0015625 at depth 2; with 1, 2 and 4 nodes the total is 0.025 + 0.0125 + 0.00625 = 0.04375, within 0.05, and the same rule over an endless tree sums to exactly 0.05. The half-widths at n = 100 are 0.148 at the root and 0.189 at depth 2. Each extra level adds 2 ln 2, about 1.386, to the logarithm, so in this toy scheme the price of covering a point is read from how deep it sits in the tree.",
      hint: "At depth 2 the ratio 2/budget is 1280, and ln(1280) is about 7.155.",
      conceptsExplored: ["data-science-anytime-valid-distribution-function-bands","stat-multiple-testing","math-generic-chaining-majorizing-measures"],
    },
    {
      instruction:
        "Depth depends on shape. Insert the keys 4, 2, 6, 1, 3, 5, 7 one at a time into an empty binary search tree and record the depth of the deepest node, counting the root as depth 0; repeat with the order 1, 2, 3, 4, 5, 6, 7. Apply the toy budget of the previous step to the deepest node of the second tree at n = 100. Finally, list the limits of this session's toy bands (independent data, one fixed time, thresholds fixed in advance) and say which of them the cited paper's result removes.",
      expectedOutcome:
        "The first order gives a balanced tree whose deepest nodes sit at depth 2; the sorted order gives a chain whose deepest node sits at depth 6, the worst case for seven keys. A depth-6 node would get the toy half-width 0.252 against 0.148 at the root. The paper (arXiv 2610.36149, 2026) removes all three limits: it develops bands that are valid simultaneously over all times and all points even when each observation may depend arbitrarily on the past. It begins with the time-averaged conditional CDF, shows how the widths are determined by the depth of a binary search tree, and then gives a framework for any indexed family of time-averaged distribution functions, illustrated on importance-weighted and right-censored CDFs and on multivariate CDFs. The abstract states no formula, so the toy numbers here are intuition only.",
      hint: "With seven keys the deepest node of a binary search tree lies between depth 2 (balanced) and depth 6 (a chain).",
      conceptsExplored: ["data-science-anytime-valid-distribution-function-bands"],
    },
  ],
};
