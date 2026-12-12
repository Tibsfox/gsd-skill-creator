/**
 * Average Accuracy Masks Local Error try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/average-accuracy-masks-local-error
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const averageAccuracyMasksLocalErrorSession: TrySessionDefinition = {
  id: "data-science-average-accuracy-masks-local-error-first-steps",
  title: "Average Accuracy Masks Local Error: Where Causal Trees Go Wrong",
  description:
    "Compare integrated and uniform error on toy effect estimates, then trace how greedy splits create tiny leaves whose variance an average hides and honesty cannot remove.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Let x be uniform on [0, 1] and the true treatment effect be the constant 2. An estimate equals 2 everywhere except on an interval of width 0.01, where it equals 7. Compute its integrated squared error (the squared error averaged over x) and its uniform error (the largest absolute error). Repeat with the interval shrunk to width 0.0001.",
      expectedOutcome:
        "Width 0.01: integrated squared error 0.01 × 25 = 0.25 and uniform error 5. Width 0.0001: integrated squared error 0.0025, while the uniform error stays 5. The average can shrink toward zero while the worst-case error does not move.",
      hint: "Integrated error weights each region by its probability, so a large error on a small region contributes little.",
      conceptsExplored: ["data-science-average-accuracy-masks-local-error"],
    },
    {
      instruction:
        "In one leaf of a tree under randomized treatment, the effect estimate is the mean outcome of the treated units minus the mean of the control units. With outcome noise variance 1, compute the variance and standard deviation of that estimate for a leaf with 2 treated and 2 control units, and for one with 200 of each.",
      expectedOutcome:
        "The variance is 1/m1 + 1/m0: for 2 and 2 it is 1 (standard deviation 1), and for 200 and 200 it is 0.01 (standard deviation 0.1). A leaf with a handful of points carries an error as large as the noise itself.",
      hint: "The two group means are independent, so their variances add.",
      conceptsExplored: ["data-science-average-accuracy-masks-local-error","data-measures-of-spread"],
    },
    {
      instruction:
        "A tree fitted to n = 10,000 points has one leaf with 4 points (2 treated, 2 control) covering about 0.0004 of the covariate mass, and every other leaf has 500 treated and 500 control units. With the true effect constant and noise variance 1, estimate the integrated mean squared error and the typical error in the tiny leaf.",
      expectedOutcome:
        "The large leaves have variance 1/500 + 1/500 = 0.004 and contribute about 0.9996 × 0.004 ≈ 0.0040; the tiny leaf contributes 0.0004 × 1 = 0.0004, for a total near 0.0044. Yet the tiny leaf's error has standard deviation 1, so the uniform error is of order 1 while the integrated error looks excellent.",
      hint: "With a constant effect there is no real heterogeneity to find, so every bit of error here is variance.",
      conceptsExplored: ["data-science-average-accuracy-masks-local-error"],
    },
    {
      instruction:
        "See why greedy splitting makes tiny leaves. Simulate n = 1,000 pure-noise outcomes in covariate order, and for every cut point k compute the squared-error reduction k(n - k)/n × (left mean - right mean)^2. Record the k that maximizes it and repeat a few thousand times. How often does the best cut leave 10 or fewer points on one side, compared with a cut chosen uniformly at random?",
      expectedOutcome:
        "The best cut lands within 10 points of an end roughly a quarter of the time (about 25 to 26 percent in simulation, up to sampling noise), against 20/999 ≈ 2% for a uniform cut. With no signal to find, the maximum of the criterion gravitates to the edges and peels off a few observations, CART's known end-cut preference.",
      hint: "Near the ends the standardized differences in means at neighbouring cuts, whose squares are the criterion, are much less correlated than in the middle (about 0.71 between k = 1 and k = 2, about 0.998 between k = 500 and k = 501), so the edges offer many separate chances for noise to win.",
      conceptsExplored: ["data-science-average-accuracy-masks-local-error"],
    },
    {
      instruction:
        "Add honesty: split the sample in half, choose the cuts on one half and estimate each leaf's effect on the other. Suppose the cut-choosing half peeled off a sliver holding about 0.0004 of the covariate mass. How many estimation points does the sliver hold on average when the estimation half has 5,000 points, and what does that mean for the leaf's variance?",
      expectedOutcome:
        "About 0.0004 × 5,000 = 2 points on average, so the estimate rests on one or two observations, sometimes with an arm empty, and its variance stays of order 1 or worse. Honesty removes the dependence between the chosen cuts and the leaf estimates, but it cannot add observations to a leaf the partition made tiny.",
      hint: "Selection effects and small-leaf variance are different problems; sample splitting addresses the first only.",
      conceptsExplored: ["data-science-average-accuracy-masks-local-error","data-science-selective-inference-pvalue-fission"],
    },
    {
      instruction:
        "Impose balance: require every split to leave at least a quarter of its parent's points in each child. For n = 10,000 and a tree of depth 4, what is the smallest possible leaf size, and why do theoretical guarantees for forests lean on a rule like this?",
      expectedOutcome:
        "At least 0.25^4 × 10,000 ≈ 39 points per leaf (ignoring rounding), so every leaf mean averages dozens of observations and no single leaf can carry a variance of order 1. A balanced-partition assumption rules out exactly the imbalanced splits that greedy CART makes with nonvanishing probability.",
      hint: "0.25^4 = 1/256, and 10,000/256 ≈ 39.06.",
      conceptsExplored: ["data-science-average-accuracy-masks-local-error"],
    },
    {
      instruction:
        "Connect to Cattaneo, Klusowski and Yu (arXiv 2509.11381). State their lower-bound result for causal trees, its mechanism, what honesty does not fix, and the lesson for reporting the accuracy of individualized treatment effects.",
      expectedOutcome:
        "Even in a constant-effect benchmark with randomized treatment assignment, causal trees built with standard CART-type splitting rules can have uniform-norm errors that decrease more slowly than any power of the sample size, because greedy recursive partitioning selects highly imbalanced splits with nonvanishing probability, leaving terminal nodes with very few observations. Honesty does not remove this, yet integrated mean squared error can be small, so average accuracy can mask local inaccuracy: a claim about one subgroup needs a local or uniform guarantee, not an average one.",
      hint: "The paper also says its results clarify the role of balanced partition assumptions in existing theoretical guarantees for causal forests and related ensemble methods.",
      conceptsExplored: ["data-science-average-accuracy-masks-local-error","data-science-claim-design-guarantee-alignment","data-science-target-trial-estimand-specification"],
    },
  ],
};
