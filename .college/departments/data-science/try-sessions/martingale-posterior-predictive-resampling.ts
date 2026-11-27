/**
 * Martingale Posterior Predictive Resampling try-session (July-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/martingale-posterior-predictive-resampling
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const martingalePosteriorPredictiveResamplingSession: TrySessionDefinition = {
  id: "data-science-martingale-posterior-predictive-resampling-first-steps",
  title: "Martingale Posteriors: Uncertainty from the Data You Have Not Seen Yet",
  description:
    "Work from a two-point Polya urn up to predictive resampling for any functional, see why convergence of the forward simulation is what licenses the credible intervals, and connect to the two 2026 papers that go beyond the martingale case.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the smallest sample: two observations, 0 and 10. Use the empirical predictive rule: the next observation equals one of the values seen so far, chosen uniformly. Draw one future value and add it to the sample. List the two possible samples, the probability the updated rule gives to the value 10 in each, and the average of those two probabilities.",
      expectedOutcome:
        "The sample becomes {0, 10, 0} or {0, 10, 10}, each with probability 1/2. The updated rule gives the value 10 probability 1/3 or 2/3. The average is 1/2, exactly the probability before the draw: on average the predictive does not move, which is the martingale property.",
      hint: "This is a Polya urn: one ball labelled 0, one labelled 10, and each drawn ball is returned together with a copy of itself.",
      conceptsExplored: ["data-science-martingale-posterior-predictive-resampling","data-probability-basics"],
    },
    {
      instruction:
        "Draw a second future value from the updated rule. Work out the probability of each count of 10s among the two imputed values (0, 1 or 2) and the mean of the completed four-point sample in each case. What is the average of those means?",
      expectedOutcome:
        "Two 10s: 1/2 x 2/3 = 1/3. Two 0s: 1/3. One of each: 1/3. The completed samples have means 7.5, 2.5 and 5, each with probability 1/3, and those average to 5, the mean of the observed data. Imputing the future spreads the mean out without shifting it.",
      hint: "One of each can happen in two orders: 0 then 10 has probability 1/2 x 1/3 = 1/6, and so does 10 then 0.",
      conceptsExplored: ["data-science-martingale-posterior-predictive-resampling"],
    },
    {
      instruction:
        "Keep going. After N imputed values the number of 10s among them is equally likely to be any of 0, 1, ..., N (check this against the previous step with N = 2). Let W be the long-run fraction of 10s in the completed population. What is the distribution of W, what is the resulting distribution of the population mean 10 W, and what is its central 95% interval?",
      expectedOutcome:
        "The fraction of 10s is (1 + k)/(N + 2) with k uniform on 0..N, so as N grows W becomes Uniform(0, 1). The population mean 10 W is Uniform(0, 10): posterior mean 5, variance 100/12 = 8.33, central 95% credible interval (0.25, 9.75). No prior or likelihood was written down; the uncertainty came entirely from imputing the unseen remainder of the population.",
      hint: "For a Uniform(0, 10) variable the 2.5% and 97.5% points are 0.25 and 9.75. Two observations leave almost everything uncertain, and the interval says so.",
      conceptsExplored: ["data-science-martingale-posterior-predictive-resampling","data-confidence-intervals"],
    },
    {
      instruction:
        "Now code it for the sample {1, 2, 6}. Start from the three values, append 1000 values each drawn uniformly from all values so far, and record two functionals of the completed sample: its mean, and the fraction of values at or below 2. Repeat 2000 times. Compare with the Bayesian bootstrap: weights drawn from Dirichlet(1, 1, 1) applied to the three observed values.",
      expectedOutcome:
        "The two methods agree up to simulation noise. The mean has posterior mean 3 and variance close to (14/3)/4 = 1.17 (standard deviation about 1.08). The fraction at or below 2 is the sum of two Dirichlet weights, a Beta(2, 1) variable: posterior mean 2/3 and central 95% interval about (0.16, 0.99). One set of simulated populations gives a posterior for every functional at once.",
      hint: "The population variance of {1, 2, 6} is 14/3, and with Dirichlet(1, ..., 1) weights on n points the weighted mean has variance equal to that divided by n + 1, so the posterior tightens as the sample grows. A Beta(2, 1) variable has distribution function x squared, so its 2.5% and 97.5% points are the square roots of 0.025 and 0.975.",
      conceptsExplored: ["data-science-martingale-posterior-predictive-resampling","data-science-epistemic-aleatoric-uncertainty"],
    },
    {
      instruction:
        "Pause to say what kind of interval you built. A conformal procedure and predictive resampling both start from a predictor. State in one sentence each what the resulting interval is an interval for, and what guarantee or interpretation it carries.",
      expectedOutcome:
        "A conformal interval is for the next observation and carries frequentist coverage under exchangeability. A martingale-posterior interval is for a functional of the whole population -- a mean, a quantile, the value of a distribution function -- and is a credible interval: the spread of that functional over imputed futures, meaningful as a posterior summary when the forward simulation converges.",
      hint: "With the sample {0, 10} the interval (0.25, 9.75) was for the population mean, not for the third observation, which under the empirical rule could only be 0 or 10.",
      conceptsExplored: ["data-science-martingale-posterior-predictive-resampling","data-science-conformal-prediction","data-confidence-intervals"],
    },
    {
      instruction:
        "Break the martingale on purpose. Replace the empirical rule on {1, 2, 6} by a smoothed one: pick one of the values so far uniformly and add Gaussian noise with standard deviation h = 1 (a kernel density estimate with a fixed bandwidth). Compute the variance of the current predictive, then the variance of the predictive you expect after one more draw, averaging over that draw.",
      expectedOutcome:
        "The current predictive has variance 14/3 + 1 = 5.67. The next predictive, averaged over the draw, is a mixture: weight 3/4 on the three old kernels (variance 14/3 + 1) and weight 1/4 on a kernel centred at the new, already noisy point (variance 14/3 + 2). Its variance is 14/3 + 1 + 1/4 = 5.92, not 5.67. The expected next predictive differs from the current one, so this sequence is not a martingale; with h fixed, the step at sample size N adds h squared/(N + 1) to the expected second moment, a harmonic sum that never settles.",
      hint: "Both mixture components have mean 3, so the mixture variance is the weighted average of the component variances. If the next predictive equalled the current one on average, the two variances would have to match.",
      conceptsExplored: ["data-science-martingale-posterior-predictive-resampling","data-science-density-evolution"],
    },
    {
      instruction:
        "Connect to the 2026 papers. The empirical rule converges because it is a martingale, and the fixed-bandwidth smoother fails. Read the two abstracts and state, for each, which convergence argument licenses its credible intervals and what the intervals are for.",
      expectedOutcome:
        "arXiv 2607.24143 uses predictive recursions based on a Dirichlet process mixture model and proves convergence of the martingale posterior inference using almost conditionally identically distributed random variables, giving uncertainty for counterfactual densities, distribution functions and quantiles. arXiv 2607.03927 proves that the predictive measures of classic kernel density estimation converge weakly almost surely although the resampling sequences are neither c.i.d. nor almost c.i.d.; for Gaussian kernels the limiting measure almost surely has a density, which enables credibility intervals for kernel density estimates.",
      hint: "Convergence of the predictive is what makes the functional of the limit well defined. The martingale (c.i.d.) condition is the classical route to it, the first paper works with the almost-c.i.d. condition, and the kernel density result shows that neither is necessary.",
      conceptsExplored: ["data-science-martingale-posterior-predictive-resampling","data-science-density-evolution"],
    },
  ],
};
