/**
 * Severity: Probative Test Capacity try-session (arXiv 18-month scan 2025-2026).
 *
 * @module departments/data-science/try-sessions/severity-probative-test-capacity
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const severityProbativeTestCapacitySession: TrySessionDefinition = {
  id: "data-science-severity-probative-test-capacity-first-steps",
  title: "Severity: Which Claims Did This Test Actually Probe?",
  description:
    "Compute severity by hand for a one-sided test of a normal mean, after a rejection and after a non-rejection, and see how confidence bounds and power enter.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Set up a one-sided test of H0: mu <= 0 against mu > 0 with known sigma = 10 and n = 100, rejecting when the sample mean exceeds 1.96 standard errors. Compute the standard error and the cutoff. The observed mean is 2.5: find z and decide.",
      expectedOutcome:
        "The standard error is 10/sqrt(100) = 1, so the cutoff for the sample mean is 1.96. The observed mean 2.5 gives z = 2.5 > 1.96, so H0 is rejected (one-sided p-value about 0.006).",
      hint: "Standard error = sigma/sqrt(n).",
      conceptsExplored: ["data-science-severity-probative-test-capacity","data-hypothesis-testing","data-normal-distribution"],
    },
    {
      instruction:
        "After the rejection, ask how well the result warrants the claim mu > mu1 for several mu1. The severity is the probability of a sample mean no larger than the observed 2.5 if mu were exactly mu1: SEV = Phi((2.5 - mu1)/1). Compute it for mu1 = 0, 1, 2, 2.5 and 3.",
      expectedOutcome:
        "SEV(mu > 0) = Phi(2.5) = 0.994, SEV(mu > 1) = Phi(1.5) = 0.933, SEV(mu > 2) = Phi(0.5) = 0.691, SEV(mu > 2.5) = Phi(0) = 0.5, SEV(mu > 3) = Phi(-0.5) = 0.309. The rejection warrants 'mu is positive' strongly, 'mu exceeds 2' only weakly, and gives no warrant for 'mu exceeds 3'.",
      hint: "If mu were only mu1, how often would the test have given a mean this large or larger? One minus that is the severity.",
      conceptsExplored: ["data-science-severity-probative-test-capacity","data-hypothesis-testing"],
    },
    {
      instruction:
        "Find the mu1 for which the claim mu > mu1 has severity exactly 0.975, and compare it with the lower bound of a one-sided 97.5% confidence interval for mu.",
      expectedOutcome:
        "Phi((2.5 - mu1)/1) = 0.975 requires 2.5 - mu1 = 1.96, so mu1 = 0.54. That is the lower confidence bound 2.5 - 1.96*1 = 0.54: the claim that mu lies above the bound, ruling out values outside the interval, passes with severity 0.975.",
      hint: "Phi(1.96) = 0.975.",
      conceptsExplored: ["data-science-severity-probative-test-capacity","data-confidence-intervals"],
    },
    {
      instruction:
        "Repeat with a different study that gives the same z. Keep sigma = 10 but take n = 10,000 and observed mean 0.25. Compute z, then the severity of the claims mu > 1 and mu > 0.1, and compare with step 2.",
      expectedOutcome:
        "The standard error is 10/sqrt(10000) = 0.1 and z = 0.25/0.1 = 2.5, the same p-value as before. But SEV(mu > 1) = Phi((0.25 - 1)/0.1) = Phi(-7.5), essentially 0, against 0.933 in the first study, while SEV(mu > 0.1) = Phi(1.5) = 0.933. Equal p-values warrant different claims: the large study supports only a small effect.",
      hint: "Severity depends on the observed mean and the standard error, not on z alone.",
      conceptsExplored: ["data-science-severity-probative-test-capacity","data-hypothesis-testing"],
    },
    {
      instruction:
        "Return to n = 100 and suppose the observed mean had been 1.0, so z = 1 and H0 is not rejected. For a non-rejection the claims of interest are mu <= mu1, with SEV = 1 - Phi((1.0 - mu1)/1). Compute it for mu1 = 0.5, 1, 2 and 3.",
      expectedOutcome:
        "SEV(mu <= 0.5) = 1 - Phi(0.5) = 0.309, SEV(mu <= 1) = 0.5, SEV(mu <= 2) = Phi(1) = 0.841, SEV(mu <= 3) = Phi(2) = 0.977. Failing to reject does not warrant 'no effect', but it does warrant 'mu is at most 3' strongly.",
      hint: "If mu were as large as mu1, how often would the test have produced a mean larger than the one observed?",
      conceptsExplored: ["data-science-severity-probative-test-capacity","data-hypothesis-testing"],
    },
    {
      instruction:
        "Compute the power of the test against mu = 3, that is the probability the sample mean exceeds the cutoff 1.96 when mu = 3. Compare it with SEV(mu <= 3) from step 5 and explain the ordering.",
      expectedOutcome:
        "Power = 1 - Phi(1.96 - 3) = Phi(1.04) = 0.851. The severity 0.977 is larger: after a non-rejection the observed mean lies below the cutoff, so the chance of exceeding the observed mean is at least the chance of exceeding the cutoff. Power is the pre-data lower bound on the severity with which a non-rejection warrants mu <= 3.",
      hint: "Power uses the cutoff 1.96; severity uses the observed mean 1.0.",
      conceptsExplored: ["data-science-severity-probative-test-capacity","data-hypothesis-testing"],
    },
    {
      instruction:
        "Connect to the cited article (arXiv 2612.12103). State in one or two sentences how its confidence procedure assigns warrant to claims outside and inside an interval, and which of your steps correspond to each direction.",
      expectedOutcome:
        "The article's confidence procedure evaluates confidence intervals to warrant claims outside the interval and pairs them with power intervals to warrant claims inside it, handling rejection and retention together. Step 3 is an instance of the first direction and steps 5 and 6 show how power bears on retained claims; the exact construction of a power interval is the article's and is not derived here.",
      hint: "The abstract describes inferences drawn from either error reduction or statistical power.",
      conceptsExplored: ["data-science-severity-probative-test-capacity","data-confidence-intervals","log-scientific-reasoning"],
    },
  ],
};
