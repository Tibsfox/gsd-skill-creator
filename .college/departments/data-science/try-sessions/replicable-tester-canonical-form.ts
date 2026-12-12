/**
 * Replicable Tester Canonical Form try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/replicable-tester-canonical-form
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const replicableTesterCanonicalFormSession: TrySessionDefinition = {
  id: "data-science-replicable-tester-canonical-form-first-steps",
  title: "Replicable Testing: The Same Decision on a Fresh Sample",
  description:
    "Work from the disagreement rate of an ordinary test, through a shared random threshold and a concentration bound, to the order- and label-invariant canonical form that the cited paper proves every replicable tester can take.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take any tester that rejects the null with probability q when the data come from a distribution D, and run it on two independent samples from D with its internal randomness drawn afresh each run. Compute the probability that the two decisions differ for q = 0.5, 0.9 and 0.99. Then argue why some D between null and alternative must have q = 0.5 when q varies continuously.",
      expectedOutcome:
        "The runs differ with probability 2q(1 - q): 0.5 at q = 0.5, 0.18 at q = 0.9 and 0.0198 at q = 0.99. An accurate test has q near 0 under the null and near 1 under the alternative, so if q moves continuously along a path of distributions it passes through 0.5 somewhere, and there two independent runs disagree half the time.",
      hint: "For a fixed sample size n, the rejection probability of a coin test is a polynomial in the heads probability p, hence continuous; the intermediate value theorem does the rest.",
      conceptsExplored: ["data-science-replicable-tester-canonical-form","data-hypothesis-testing"],
    },
    {
      instruction:
        "Now let both runs share one threshold u drawn uniformly from [0, 1], as the standard definition of replicability allows: the two runs share the tester's internal randomness. The tester computes a statistic T in [0, 1] and rejects when T > u. Given T1 = 0.58 on the first sample and T2 = 0.62 on the second, find the probability that the decisions differ, and compare with a fixed threshold at 0.6.",
      expectedOutcome:
        "The decisions differ exactly when u lands between T1 and T2, which has probability |T1 - T2| = 0.04. A fixed threshold at 0.6 accepts on the first sample and rejects on the second, so those two runs disagree with certainty. Given T, the rejection probability is P(u < T) = T, so the expected statistic is the rejection probability.",
      hint: "Draw the unit interval, mark 0.58 and 0.62, and shade the values of u that put the two runs on opposite sides.",
      conceptsExplored: ["data-science-replicable-tester-canonical-form"],
    },
    {
      instruction:
        "Build a coin tester: null p = 0.5, alternative p = 0.7, statistic T = clip((p_hat - 0.5)/0.2, 0, 1), where p_hat is the fraction of heads in n flips. Using that clipping never increases distances and that E|X| is at most the square root of E[X^2], bound the expected disagreement E|T1 - T2| when the true p is 0.6, for n = 100 and n = 10,000.",
      expectedOutcome:
        "|T1 - T2| is at most |p_hat1 - p_hat2|/0.2, and E[(p_hat1 - p_hat2)^2] = 2p(1 - p)/n = 0.48/n at p = 0.6. The upper bound is sqrt(0.0048)/0.2, about 0.346, at n = 100 and sqrt(0.000048)/0.2, about 0.0346, at n = 10,000: a hundred times more flips divides the bound by 10, even at p = 0.6, where a fixed threshold at p_hat = 0.6 disagrees with itself about half the time.",
      hint: "Since p(1 - p) is at most 0.25, the same reasoning bounds the disagreement for every p by about 0.354 at n = 100 and about 0.0354 at n = 10,000.",
      conceptsExplored: ["data-science-replicable-tester-canonical-form"],
    },
    {
      instruction:
        "Check accuracy with the same statistic at n = 10,000. Since the rejection probability equals E[T], approximate p_hat by a normal variable and use E[max(0, Z)] = 0.399 for a standard normal Z to estimate the rejection probability at p = 0.5 and at p = 0.7.",
      expectedOutcome:
        "At p = 0.5 the standard deviation of p_hat is 0.005, so by the normal approximation E[T] is about 0.005 x 0.399 / 0.2, roughly 0.010. At p = 0.7 it is sqrt(0.21/10,000), about 0.00458, so the rejection probability is about 1 - 0.00458 x 0.399 / 0.2, roughly 0.991. One statistic with known expectation and small variance gives accuracy and replicability together.",
      hint: "Under the null, T is zero whenever p_hat is at most 0.5, so only the upper half of the normal curve contributes; the cap at 1 is negligible.",
      conceptsExplored: ["data-science-replicable-tester-canonical-form","data-normal-distribution"],
    },
    {
      instruction:
        "Order invariance in the smallest case. With two Bernoulli(0.5) observations, compare T(x1, x2) = x1, which ignores the second observation, with its average over both orderings, S = (x1 + x2)/2, each used against a shared random threshold. Compute E[T] and E[S], which are the rejection probabilities, and the expected disagreements E|T1 - T2| and E|S1 - S2| across two independent samples.",
      expectedOutcome:
        "Both expectations are 0.5, so the rejection probability is unchanged. E|T1 - T2| is the probability that the two first observations differ, 0.5, while S takes 0, 0.5 and 1 with probabilities 1/4, 1/2 and 1/4 and E|S1 - S2| = 0.375. For i.i.d. samples every reordering has the same distribution, so averaging over orderings keeps the expectation and, by the triangle inequality, cannot raise the expected disagreement.",
      hint: "List the pairs (S1, S2) with different values and their probabilities: each of (0, 0.5), (0, 1) and (0.5, 1) contributes 1/16, and the reversed pairs double the total to 6/16.",
      conceptsExplored: ["data-science-replicable-tester-canonical-form","logic-without-loss-generality-equivariant-extension"],
    },
    {
      instruction:
        "Label invariance. Uniformity testing on the domain {a, b, c} is symmetric: renaming the elements does not change whether a distribution is uniform. Count colliding pairs (pairs of equal observations) in the samples (a, a, b), (c, c, a), (a, b, c) and (a, a, a), and find a renaming that turns the first sample into the second.",
      expectedOutcome:
        "The counts are 1, 1, 0 and 3. Renaming a to c, b to a and c to b sends (a, a, b) to (c, c, a), and the collision count, which depends only on the pattern of repeats, does not change. A statistic of this kind has the label invariance that the canonical form allows for symmetric problems.",
      hint: "Two equal observations give one colliding pair; three equal observations give 3 pairs, the number of ways to choose 2 of 3.",
      conceptsExplored: ["data-science-replicable-tester-canonical-form"],
    },
    {
      instruction:
        "Connect to the cited paper (arXiv 2507.02842, 2025). Restate its canonical form in your own words and list what the authors obtain from it.",
      expectedOutcome:
        "The authors prove that any replicable testing algorithm can be modified, without worsening accuracy or sample complexity, into one that computes a deterministic test statistic, thresholds it against a uniformly random value in [0, 1], ignores sample order and, for symmetric problems, ignores domain labels, resolving an open question by Liu and Ye. Reducing to this form gives new lower bounds for uniformity, identity and closeness testing, and their framework yields constant-factor optimal bounds for coin testing and closeness testing, replicability for free in a large parameter regime for uniformity testing, and polynomial-time replicable Gaussian mean testing.",
      hint: "Steps 2 to 4 combine the canonical form's shared random threshold with the basis of the design strategy the paper systematizes and improves: a test statistic with known expectation and bounded variance.",
      conceptsExplored: ["data-science-replicable-tester-canonical-form","data-hypothesis-testing"],
    },
  ],
};
