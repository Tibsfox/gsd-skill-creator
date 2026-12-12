/**
 * Bernstein-von Mises for Adaptive Data try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/bernstein-von-mises-adaptive-data
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const bernsteinVonMisesAdaptiveDataSession: TrySessionDefinition = {
  id: "data-science-bernstein-von-mises-adaptive-data-first-steps",
  title: "Bernstein-von Mises Under Adaptive Collection: When Agreement Is Not Coverage",
  description:
    "Watch a prior wash out on a Bernoulli arm, then build a two-stage adaptive rule under which the posterior and Wald intervals still agree yet both under-cover, and connect the stability condition to the cited extension of the theorem.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "A Bernoulli arm gives 7 successes in 10 independent pulls. Compute the posterior mean and standard deviation under a Beta(1,1) prior and under a Beta(5,5) prior, and the Wald estimate with its standard error sqrt(p_hat(1 - p_hat)/n). Repeat with 700 successes in 1000 pulls.",
      expectedOutcome:
        "At n = 10: Beta(8,4) has mean 0.667 and sd 0.131, Beta(12,8) has mean 0.600 and sd 0.107, and Wald gives 0.700 with SE 0.145, so the prior matters. At n = 1000: Beta(701,301) has mean 0.6996 and sd 0.0145, Beta(705,305) has mean 0.6980 and sd 0.0144, and Wald gives 0.700 with SE 0.0145. The prior has washed out.",
      hint: "A Beta(a, b) prior with s successes in n pulls gives Beta(a + s, b + n - s); its variance is ab/((a + b)^2 (a + b + 1)) with the updated a and b.",
      conceptsExplored: ["data-science-bernstein-von-mises-adaptive-data"],
    },
    {
      instruction:
        "At n = 1000 with the Beta(1,1) prior, write the approximate 95% credible interval as posterior mean plus or minus 1.96 posterior sd, and the Wald interval as p_hat plus or minus 1.96 SE. Compare the endpoints, then state what the Bernstein-von Mises theorem adds about coverage for i.i.d. data.",
      expectedOutcome:
        "Credible interval about [0.6712, 0.7280]; Wald interval about [0.6716, 0.7284]; the endpoints differ by about 0.0004. The theorem says the posterior is asymptotically normal around the maximum likelihood estimate with inverse-information variance, so the two intervals merge, and because the Wald interval has asymptotic 95% coverage for i.i.d. data, so does the credible interval.",
      hint: "1.96 x 0.01449 is about 0.0284 and 1.96 x 0.01448 is about 0.0284 too; the small gap between the intervals comes from the posterior mean 0.6996 sitting slightly below 0.700.",
      conceptsExplored: ["data-science-bernstein-von-mises-adaptive-data","data-confidence-intervals"],
    },
    {
      instruction:
        "Now collect adaptively with a rule built for this exercise: pull 100 times; if the Wald interval excludes 0.5, stop; otherwise pull 100 more. Write the probability of an observed sequence as a product of the rule's stop-or-continue decisions and the Bernoulli terms, and find the posterior under a Beta(1,1) prior for S successes in N pulls.",
      expectedOutcome:
        "Each decision is a fixed function of outcomes already seen, so its factor is 0 or 1 and contains no p. The likelihood is p^S (1 - p)^(N - S) and the posterior is Beta(1 + S, 1 + N - S), exactly as if N had been fixed in advance: the adaptive rule is invisible to the posterior, as the likelihood principle says.",
      hint: "Separate P(decision | past outcomes) from P(outcome | p); only the second factor involves p.",
      conceptsExplored: ["data-science-bernstein-von-mises-adaptive-data","data-science-birnbaum-likelihood-principle"],
    },
    {
      instruction:
        "Check stability, which here means that the number of pulls concentrates around a nonrandom sequence. With 100 pulls per stage and true p = 0.5, the rule stops at stage 1 exactly when there are 60 or more, or 40 or fewer, successes. Compute that probability exactly, then reason about N/n, where n is the number of pulls per stage, as n grows, for p = 0.5 and for p = 0.6.",
      expectedOutcome:
        "The exact binomial probability is about 0.0569 at 100 pulls per stage, and it tends to 0.05 in the large-sample limit. So at p = 0.5, N/n stays random, 1 with probability about 0.05 and 2 otherwise, however large n becomes: the design is unstable. At p = 0.6 the stage-1 interval excludes 0.5 with probability tending to 1, so N/n tends to 1 and the design is stable.",
      hint: "At p_hat = 0.60 the Wald half-width is 1.96 x 0.0490, about 0.096, below the 0.10 gap to 0.5; at p_hat = 0.59 it is about 0.096, above the 0.09 gap. That is why the stopping boundary falls at 60 and 40.",
      conceptsExplored: ["data-science-bernstein-von-mises-adaptive-data"],
    },
    {
      instruction:
        "Find the large-sample coverage at p = 0.5. Let Z1 be the stage-1 z-statistic and W = (Z1 + Z2)/sqrt(2) the pooled one, standard normals with correlation 1/sqrt(2). A stage-1 stop happens only when the interval excludes 0.5, so the final interval covers 0.5 only when |Z1| <= 1.96 and |W| <= 1.96. Compute that probability numerically.",
      expectedOutcome:
        "About 0.917, so the nominal 95% Wald interval covers only about 91.7% of the time, a miss rate of about 0.083. The Beta posterior interval matches the Wald interval asymptotically, so it also covers about 91.7%: the prior washed out and the two intervals agree, yet neither is valid. At p = 0.6, where the design is stable, coverage tends to 0.95.",
      hint: "Integrate phi(z)[Phi(2.772 - z) - Phi(-2.772 - z)] over z from -1.96 to 1.96, where 2.772 is about 1.96 x sqrt(2); or use scipy.stats.multivariate_normal.cdf on the box.",
      conceptsExplored: ["data-science-bernstein-von-mises-adaptive-data","data-confidence-intervals"],
    },
    {
      instruction:
        "Read the cited result (arXiv 2511.06639, 2025) and classify your two cases, p = 0.6 and p = 0.5.",
      expectedOutcome:
        "Du, Nair and Janson extend the Bernstein-von Mises theorem to adaptively collected data, proving asymptotic equivalence between Bayesian and Wald-type frequentist uncertainty quantification without the stability condition. Where stability holds, as at p = 0.6, that result combined with earlier frequentist studies implies frequentist validity of Bayesian intervals; where it fails, as at p = 0.5, Bayesian uncertainty quantification is not asymptotically frequentist valid even though the prior washes out. Your two-stage rule is a hand-built illustration of that negative case, not an example from the paper.",
      hint: "Before reading a posterior interval from a bandit or adaptive experiment as a confidence interval, ask whether the allocation of samples settles down; the same adaptivity also biases plain sample means.",
      conceptsExplored: ["data-science-bernstein-von-mises-adaptive-data","data-science-birnbaum-likelihood-principle","data-science-post-bandit-sample-mean-bias"],
    },
  ],
};
