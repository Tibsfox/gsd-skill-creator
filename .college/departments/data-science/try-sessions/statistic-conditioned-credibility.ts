/**
 * Statistic-Conditioned Credibility try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/statistic-conditioned-credibility
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const statisticConditionedCredibilitySession: TrySessionDefinition = {
  id: "data-science-statistic-conditioned-credibility-first-steps",
  title: "Statistic-Conditioned Credibility: Bayes Factors Without a Nuisance Prior",
  description:
    "Compute Bayes factors and a credible set from a single statistic, first a test's verdict and then a sign count, and see why no prior over nuisance parameters is needed. Finish by matching each step to the claims of the cited paper.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A test has size 0.05 and power 0.80 against a specific alternative. All you are told is that it rejected. Treat the verdict as the observed statistic and compute the Bayes factor P(reject | H1) / P(reject | H0). Then compute P(H1 | reject) at even prior odds and at prior probability P(H1) = 0.2.",
      expectedOutcome:
        "The Bayes factor is 0.80 / 0.05 = 16. At even prior odds the posterior odds are 16, so P(H1 | reject) = 16/17, about 0.941. At P(H1) = 0.2 the prior odds are 1:4, the posterior odds 16/4 = 4, so P(H1 | reject) = 0.8.",
      hint: "Posterior odds = Bayes factor times prior odds; probability = odds / (1 + odds).",
      conceptsExplored: ["data-science-statistic-conditioned-credibility","data-hypothesis-testing"],
    },
    {
      instruction:
        "Now the same test did not reject. Compute the Bayes factor for H1 against H0 from the non-rejection and P(H1 | no rejection) at even prior odds. Why did neither calculation need a prior over anything except the two hypotheses?",
      expectedOutcome:
        "The Bayes factor is (1 - 0.80) / (1 - 0.05) = 0.20 / 0.95 = 4/19, about 0.211, so at even odds P(H1 | no rejection) = 4/23, about 0.174. Only the distribution of the verdict under each hypothesis entered Bayes' theorem, and the test's size and power fix that distribution.",
      hint: "If the null is composite and every null parameter rejects with probability at most 0.05, any mixture over the null also rejects with probability at most 0.05, so 0.80 / 0.05 is a lower bound on the Bayes factor for a rejection.",
      conceptsExplored: ["data-science-statistic-conditioned-credibility"],
    },
    {
      instruction:
        "Move to a nonparametric problem. Let p = P(X > m0) for an unknown continuous distribution, and let S count how many of n observations exceed m0. What is the distribution of S, and which features of the data distribution does it depend on? With n = 10 and S = 8, compute P(S = 8) under H0: p = 1/2.",
      expectedOutcome:
        "S is Binomial(n, p): it depends on the distribution only through p, so its shape, spread and every other nuisance feature drop out. Under p = 1/2, P(S = 8) = C(10, 8) / 2^10 = 45/1024, about 0.0439.",
      hint: "Each observation independently exceeds m0 with probability p, whatever the rest of the distribution looks like.",
      conceptsExplored: ["data-science-statistic-conditioned-credibility"],
    },
    {
      instruction:
        "Put a uniform prior on p alone and condition on S = 8 of 10. Find the posterior, its mean, and P(p > 0.5 | S = 8). Then compute the Bayes factor for the uniform-p alternative against H0: p = 1/2.",
      expectedOutcome:
        "The posterior is Beta(9, 3) with mean 9/12 = 0.75. P(p <= 0.5) = P(Binomial(11, 0.5) >= 9) = (55 + 11 + 1)/2048 = 67/2048, about 0.033, so P(p > 0.5 | S = 8) is about 0.967. Under a uniform prior every count has marginal probability 1/11, so the Bayes factor is (1/11) / (45/1024) = 1024/495, about 2.07. No prior was placed on the shape of the distribution.",
      hint: "For integer a and b, P(Beta(a, b) <= x) = P(Binomial(a + b - 1, x) >= a).",
      conceptsExplored: ["data-science-statistic-conditioned-credibility"],
    },
    {
      instruction:
        "Use the sign test that rejects H0: p = 1/2 when S >= 9 of 10. Compute its size, its power at p = 0.8, and the Bayes factor that a rejection carries.",
      expectedOutcome:
        "Size = P(S >= 9 | p = 1/2) = 11/1024, about 0.01074. Power at p = 0.8 is 10(0.8^9)(0.2) + 0.8^10, about 0.3758. A rejection therefore carries a Bayes factor of 0.3758 / 0.01074, about 35.0.",
      hint: "0.8^9 is about 0.1342 and 0.8^10 is about 0.1074.",
      conceptsExplored: ["data-science-statistic-conditioned-credibility","data-hypothesis-testing"],
    },
    {
      instruction:
        "Someone shows you only S = 8 and you hold P(p > 0.5) = 0.967. Then you inspect the raw observations. Compare the belief each kind of set licenses: a Bayesian credible set, a frequentist confidence set, and a set built from the statistic alone. What changes once you have seen the full dataset?",
      expectedOutcome:
        "A p% Bayesian credible set earns p% belief after observing both the dataset and the interval; a p% frequentist set generally only before observing either; a statistic-conditioned set earns it after observing the set, but not necessarily after inspecting the full dataset. Once you have read the raw data you may hold information beyond S, so the 0.967 is no longer guaranteed to be your coherent belief.",
      hint: "The coherence is relative to the information conditioned on; more information can change what a coherent agent should believe.",
      conceptsExplored: ["data-science-statistic-conditioned-credibility","data-confidence-intervals","data-science-birnbaum-likelihood-principle"],
    },
    {
      instruction:
        "Connect to arXiv 2601.17621. From its abstract, name what the choice of a conditioning statistic buys, the result about frequentist tests, and the result about E-processes.",
      expectedOutcome:
        "Choosing a conditioning statistic whose distribution is known or can be bounded for each value of the parameter of interest gives prior-free Bayes factors even for composite hypotheses and non-parametric credible sets with priors only over the parameter of interest (steps 3 and 4). Any frequentist test gives a Bayes factor of the power over the size of the test (steps 1, 2 and 5), and anytime-validity of E-process-based tests can be carried over to this Bayes factor.",
      hint: "An e-process is the betting-based evidence process behind anytime-valid sequential tests.",
      conceptsExplored: ["data-science-statistic-conditioned-credibility","data-science-sequential-testing-by-betting","data-science-e-closure-principle"],
    },
  ],
};
