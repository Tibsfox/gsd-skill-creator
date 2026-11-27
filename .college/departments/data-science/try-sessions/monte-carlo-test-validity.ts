/**
 * Monte Carlo Test Validity try-session (July-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/monte-carlo-test-validity
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const monteCarloTestValiditySession: TrySessionDefinition = {
  id: "data-science-monte-carlo-test-validity-first-steps",
  title: "Monte Carlo Tests: What a p-Value Is Worth When the Copies Are Not Exchangeable",
  description:
    "Compute an empirical p-value by hand, see why joint exchangeability makes it exactly valid, break that property with a two-state Markov chain, and see with a toy average how a factor of two like the one in the cited guarantee can arise.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "You observe a statistic T and simulate m = 19 copies of the data under the null. Suppose 2 of the 19 simulated statistics are at least as large as T. Compute the empirical p-value (1 + count)/(m + 1). What is the smallest p-value this test can ever report?",
      expectedOutcome:
        "p = (1 + 2)/20 = 0.15. The smallest possible value is 1/20 = 0.05, reached when no simulated statistic is at least as large as the observed one.",
      hint: "The +1 in numerator and denominator counts the observed dataset itself as one of the m + 1 datasets.",
      conceptsExplored: ["data-science-monte-carlo-test-validity","data-hypothesis-testing"],
    },
    {
      instruction:
        "Assume the 20 statistics (1 observed, 19 simulated) are jointly exchangeable under the null and have no ties. What is the probability that the observed statistic is the largest of the 20? Use it to find P(p <= 0.05) and P(p <= 0.10), then P(p <= 0.12).",
      expectedOutcome:
        "By exchangeability the observed statistic is equally likely to hold each of the 20 ranks, so it is the largest with probability 1/20. Hence P(p <= 0.05) = 1/20 = 0.05 and P(p <= 0.10) = 2/20 = 0.10. For 0.12 the attainable p-values not exceeding it are still 0.05 and 0.10, so P(p <= 0.12) = 0.10, which is below 0.12. In general P(p <= alpha) = floor(alpha(m + 1))/(m + 1) <= alpha.",
      hint: "This is the same rank argument that gives split conformal prediction its coverage: one score among n + 1 exchangeable scores has a uniform rank.",
      conceptsExplored: ["data-science-monte-carlo-test-validity","data-science-conformal-prediction"],
    },
    {
      instruction:
        "Break joint exchangeability. Let the data X be a fair coin (0 or 1) and let a Markov chain flip the current state with probability 0.1 at each step. Make two copies X1 and X2 by running two independent chains, each for 2 steps, both started at X. Compute P(X1 = X) and P(X1 = X2).",
      expectedOutcome:
        "After 2 steps a chain ends in the other state with probability 2(0.9)(0.1) = 0.18, so P(X1 = X) = 0.82. X1 and X2 agree when both chains flipped or neither did: 0.82^2 + 0.18^2 = 0.6724 + 0.0324 = 0.7048. Each copy is a fair coin and each pair (X, Xi) is exchangeable, but joint exchangeability would require P(X1 = X2) = P(X = X1), and 0.7048 is not 0.82. The observation sits at the centre of the copies.",
      hint: "Swapping X with X2 must leave the joint law unchanged if the three are exchangeable; compare how often the first two entries agree before and after the swap.",
      conceptsExplored: ["data-science-monte-carlo-test-validity"],
    },
    {
      instruction:
        "Find the latent variable. Let M1 be the midpoint of the first chain (its state after 1 step). Given M1, how are X and X1 related, and what is P(X = X1) computed through M1? Then describe the hub-and-spoke alternative: take 1 step from X to a hub Z and start every copy with 1 step from Z. What is P(X1 = X2) now?",
      expectedOutcome:
        "The chain is reversible with a uniform stationary law, so given M1 both X and X1 are one independent step away from M1: they are conditionally i.i.d. given M1, and P(X = X1) = 0.9^2 + 0.1^2 = 0.82, matching step 3. Each copy has its own midpoint, so this holds copy by copy but not jointly. With a shared hub Z, the observation and all copies are conditionally i.i.d. given Z, every pair agrees with probability 0.82, and joint exchangeability is restored.",
      hint: "The hub-and-spoke layout is the Besag-Clifford construction named in the abstract, which notes it may suffer from high conditional Monte Carlo variability; everything then hangs on one random hub.",
      conceptsExplored: ["data-science-monte-carlo-test-validity"],
    },
    {
      instruction:
        "Use the cited guarantee P{p_m <= alpha} <= 2 alpha for the copy-by-copy layout of step 3. If you reject when p_m <= 0.05, what type-I error is guaranteed? What threshold guarantees 0.05, and what is the smallest m for which the test can then reject at all?",
      expectedOutcome:
        "Rejecting at p_m <= 0.05 guarantees type-I error at most 0.10. To guarantee 0.05, reject when p_m <= 0.025. The smallest attainable p-value is 1/(m + 1), so you need 1/(m + 1) <= 0.025, that is m >= 39; with m = 19 the smallest p-value is 0.05 and the test could never reject.",
      hint: "Halving the threshold is the price of not having joint exchangeability; it costs power, not validity.",
      conceptsExplored: ["data-science-monte-carlo-test-validity","data-hypothesis-testing"],
    },
    {
      instruction:
        "See where a factor of two can come from with a toy average. Let U be an exactly valid p-value, uniform on [0, 1]. You are told only whether U <= 0.10, and you report p = the average of U given what you were told. List the values of p with their probabilities and compute P(p <= 0.05).",
      expectedOutcome:
        "If U <= 0.10 (probability 0.10) the average is 0.05; otherwise (probability 0.90) it is 0.55. So P(p <= 0.05) = 0.10, exactly twice 0.05, even though p has the right mean: 0.10(0.05) + 0.90(0.55) = 0.5. Averaging a valid p-value over information you lack can double the type-I error.",
      hint: "A textbook bound shows it can do no worse: (0.10 - p)+ is at least 0.05 whenever p <= 0.05, and averaging cannot increase its mean beyond that of (0.10 - U)+, which is 0.10^2/2 = 0.005, so P(p <= 0.05) <= 0.005/0.05 = 0.10. A posterior predictive p-value is such an average, taken over the posterior of the unknown parameter.",
      conceptsExplored: ["data-science-monte-carlo-test-validity","data-hypothesis-testing"],
    },
    {
      instruction:
        "Connect the steps to the cited paper (arXiv 2607.23010). Using only its abstract, state the condition, the guarantee, what the guarantee does not need, and the other settings it is said to illuminate.",
      expectedOutcome:
        "You state: if, under the null, the observed data X and a copy X' drawn from P(. | X) are conditionally i.i.d. given a latent variable, then for any prespecified statistic and any finite number m of conditionally independent Monte Carlo copies, the empirical p-value obeys P{p_m <= alpha} <= 2 alpha. It requires no mixing conditions and holds for any number of copies m, and it explains finite-sample oscillatory behavior in inference via MCMC sampling. The abstract adds that it recovers a classical result showing validity up to a factor of 2 for posterior predictive p-values and gives insight into balanced permutation tests.",
      hint: "Step 4 is the condition, step 5 is the guarantee in use, and step 6 is the classical factor-of-two phenomenon the abstract says the guarantee recovers.",
      conceptsExplored: ["data-science-monte-carlo-test-validity","data-hypothesis-testing"],
    },
  ],
};
