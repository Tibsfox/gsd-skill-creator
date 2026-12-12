/**
 * E-Closure Principle try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/data-science/try-sessions/e-closure-principle
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const eClosurePrincipleSession: TrySessionDefinition = {
  id: "data-science-e-closure-principle-first-steps",
  title: "E-Closure: One Closed Test Behind Every Error Rate",
  description:
    "Work four e-values by hand, from the single-test Markov bound through closed testing for familywise error to a closed check that controls the false discovery rate and admits more than e-Benjamini-Hochberg does.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take four hypotheses with e-values e1 = 50, e2 = 30, e3 = 8, e4 = 1 and alpha = 0.1. An e-value has expectation at most 1 under its null. Use Markov's inequality to find the threshold an e-value must reach for a level-alpha test, and say which of the four hypotheses pass it individually.",
      expectedOutcome:
        "The threshold is 1/alpha = 10, because P(E >= 10) <= E[E]/10 <= 0.1 under the null. H1 (50) and H2 (30) pass; H3 (8) and H4 (1) do not.",
      hint: "Markov's inequality: P(E >= c) <= E[E]/c for a non-negative E.",
      conceptsExplored: ["data-science-e-closure-principle","data-science-sequential-testing-by-betting"],
    },
    {
      instruction:
        "An intersection hypothesis says that every hypothesis in a subset S is true. Show that the mean of the e-values in S is an e-value for that intersection, then compute it for S = {1,3,4}, S = {2,3,4} and S = {3,4}.",
      expectedOutcome:
        "Under the intersection each e-value has expectation at most 1, so their mean does too. The means are 59/3 = 19.67 for {1,3,4}, 39/3 = 13 for {2,3,4}, and 9/2 = 4.5 for {3,4}.",
      hint: "Expectation is linear, so no independence between the e-values is needed.",
      conceptsExplored: ["data-science-e-closure-principle","data-science-multiple-testing-coherence"],
    },
    {
      instruction:
        "Run classical closed testing for familywise error at alpha = 0.1: reject H_i only if every subset S containing i has mean e-value at least 10. Check the eight subsets containing 1, the eight containing 2, and the singleton {3}.",
      expectedOutcome:
        "Subsets containing 1 have means 50, 40, 29, 25.5, 29.33, 27, 19.67 and 22.25, all at least 10, so H1 is rejected. Subsets containing 2 have means 30, 40, 19, 15.5, 29.33, 27, 13 and 22.25, so H2 is rejected. The singleton {3} has e-value 8 < 10, so H3 is not rejected, and neither is H4. The familywise rejection set is {1, 2}.",
      hint: "The subsets containing 1 are {1}, {1,2}, {1,3}, {1,4}, {1,2,3}, {1,2,4}, {1,3,4} and {1,2,3,4}.",
      conceptsExplored: ["data-science-e-closure-principle","data-science-multiple-testing-coherence","stat-multiple-testing"],
    },
    {
      instruction:
        "Now apply e-Benjamini-Hochberg at alpha = 0.1 with m = 4: sort the e-values in decreasing order and reject the k* largest, where k* is the largest k with the k-th largest e-value at least m/(k*alpha).",
      expectedOutcome:
        "The thresholds m/(k*alpha) are 40, 20, 13.33 and 10 for k = 1, 2, 3, 4. The sorted e-values 50, 30, 8, 1 satisfy 50 >= 40 and 30 >= 20, but 8 < 13.33 and 1 < 10, so k* = 2 and e-Benjamini-Hochberg rejects {1, 2}.",
      hint: "k* is the largest k that passes, not the first k that fails; here the two coincide.",
      conceptsExplored: ["data-science-e-closure-principle"],
    },
    {
      instruction:
        "Consider this closed check for a false discovery rate: a rejected set R is admissible if, for every non-empty subset S, the fraction |R and S|/|R| is at most alpha times the mean e-value of S. Let N be the unknown set of true nulls. Argue from the case S = N that every admissible R has expected false discovery proportion at most alpha, and that the bound holds for all admissible R at once.",
      expectedOutcome:
        "For S = N the fraction |R and N|/|R| is the false discovery proportion of R, so it is at most alpha times the mean e-value of N for every admissible R simultaneously. Taking expectations, the largest false discovery proportion over all admissible sets has expectation at most alpha times 1 = alpha. Because the bound is on the maximum, the researcher may pick any admissible set after seeing the data.",
      hint: "You do not know N, which is why the check must pass for every S; one of them is N.",
      conceptsExplored: ["data-science-e-closure-principle","data-science-multiple-testing-coherence"],
    },
    {
      instruction:
        "Test R = {1, 2, 3} and then R = {1, 2, 3, 4} against the closed check of the previous step with alpha = 0.1. For {1, 2, 3} check for example the subsets {3}, {3,4} and {2,3,4}; for {1, 2, 3, 4} try S = {4}.",
      expectedOutcome:
        "For R = {1, 2, 3}: S = {3} needs 1/3 <= 0.1*8 = 0.8, S = {3,4} needs 1/3 <= 0.1*4.5 = 0.45, and S = {2,3,4} needs 2/3 <= 0.1*13 = 1.3; these and the remaining subsets all pass, so {1, 2, 3} is admissible, one more rejection than e-Benjamini-Hochberg made. For R = {1, 2, 3, 4}: S = {4} needs 1/4 <= 0.1*1 = 0.1, which fails, so rejecting all four is not admissible.",
      hint: "A subset disjoint from R needs 0 <= something and always passes; subsets with large e-values pass easily.",
      conceptsExplored: ["data-science-e-closure-principle"],
    },
    {
      instruction:
        "Connect the hand calculation to the cited paper (arXiv 2509.02517). List what its abstract claims about (a) which methods are closed testing procedures on e-values, (b) which existing methods it improves, and (c) what may be chosen post hoc.",
      expectedOutcome:
        "(a) Every multiple testing method controlling an expected loss is a special case of a general closed testing procedure based on e-values, and the principle is necessary and sufficient. (b) Uniform improvements are demonstrated for the e-Benjamini-Hochberg and Benjamini-Yekutieli procedures and the self-consistent method of Su (2018). (c) Error is generally controlled simultaneously over many rejected sets, the error metric may be chosen post hoc, and under certain conditions so may the nominal error rate. The four-hypothesis example is this session's own illustration, not a result taken from the paper.",
      hint: "Steps 5 and 6 showed simultaneity and a gain over e-Benjamini-Hochberg on one small data set; the paper states the general principle.",
      conceptsExplored: ["data-science-e-closure-principle","data-science-multiple-testing-coherence"],
    },
  ],
};
