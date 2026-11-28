/**
 * Empirical Bayes F-G Modeling try-session (September-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/empirical-bayes-f-g-modeling
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const empiricalBayesFGModelingSession: TrySessionDefinition = {
  id: "data-science-empirical-bayes-f-g-modeling-first-steps",
  title: "Empirical Bayes Two Ways: Fit the Prior or Differentiate the Marginal",
  description:
    "Shrink a handful of normal means by estimating the prior (g-modeling) and by Tweedie's formula on the marginal density (f-modeling), then use a two-stage sampling rule to see why the first survives adaptive data collection and the second need not.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with a prior you know. Let theta ~ N(0, 1) and z | theta ~ N(theta, 1). Use Bayes' theorem (complete the square, or take the precision-weighted average) to find the posterior mean E[theta | z] and the marginal distribution of z. Evaluate the posterior mean at z = 3.",
      expectedOutcome:
        "The posterior is N(z/2, 1/2), so E[theta | z] = z/2 and the estimate at z = 3 is 1.5: the observation is pulled halfway back to the prior mean 0. The marginal distribution of z is N(0, 2), because the prior variance 1 and the noise variance 1 add.",
      hint: "With prior variance A and unit noise the posterior mean is z * A / (A + 1); here A = 1.",
      conceptsExplored: ["data-science-empirical-bayes-f-g-modeling","stat-conditional-probability","data-normal-distribution"],
    },
    {
      instruction:
        "Now get the same answer without touching the prior. Tweedie's formula says E[theta | z] = z + sigma^2 * d/dz log f(z), where f is the marginal density of z and sigma^2 the noise variance. Take f to be the N(0, 2) density from step 1, differentiate its logarithm, and evaluate the formula at z = 3.",
      expectedOutcome:
        "log f(z) = -z^2/4 + constant, so its derivative is -z/2 and Tweedie gives z - z/2 = z/2, which is 1.5 at z = 3, matching step 1. The prior never appeared: the marginal density of the observations alone determined the posterior mean. That is the opening for f-modeling.",
      hint: "The formula needs z given theta to be exactly normal with known variance; remember that condition for step 6.",
      conceptsExplored: ["data-science-empirical-bayes-f-g-modeling","data-normal-distribution"],
    },
    {
      instruction:
        "Make it empirical. You observe five problems with z = -3, -1, 0, 1, 3 and unit noise, and you do not know the prior. g-modeling: assume theta ~ N(0, A), so the marginal is N(0, A + 1); choose A to maximize the marginal likelihood, then shrink. f-modeling: fit the marginal directly as N(0, v) by maximum likelihood and apply Tweedie's formula. Compute both sets of estimates.",
      expectedOutcome:
        "The mean of z^2 is (9 + 1 + 0 + 1 + 9)/5 = 4. g-modeling: A + 1 = 4, so A = 3 and the shrinkage factor is A/(A + 1) = 0.75, giving -2.25, -0.75, 0, 0.75, 2.25. f-modeling: v = 4, the derivative of log f is -z/4, and Tweedie gives z - z/4 = 0.75 z, the same five numbers. In this normal family the two strategies coincide, and both learned the amount of shrinkage from the ensemble.",
      hint: "The maximum likelihood estimate of the variance of a zero-mean normal is the average of the squares.",
      conceptsExplored: ["data-science-empirical-bayes-f-g-modeling","data-normal-distribution"],
    },
    {
      instruction:
        "Change the prior to see nonlinear shrinkage. Let theta be -1 or +1 with probability 1/2 each, with z | theta ~ N(theta, 1). Compute P(theta = 1 | z) and E[theta | z] by Bayes' theorem, evaluate the posterior mean at z = 0.5, 1 and 3, and then confirm the result with Tweedie's formula using the marginal density f(z) proportional to exp(-z^2/2) * cosh(z).",
      expectedOutcome:
        "The likelihood ratio of theta = 1 to theta = -1 is exp(2z), so P(theta = 1 | z) = e^z / (e^z + e^-z) and E[theta | z] = tanh(z): about 0.462, 0.762 and 0.995. Tweedie agrees, since d/dz log f = -z + tanh(z). The rule is no longer a straight line and never leaves the interval from -1 to 1. A g-model with atoms on a grid and weights fitted by marginal likelihood can learn such a prior; an f-model would have to learn the curved marginal density instead.",
      hint: "exp(-(z-1)^2/2) divided by exp(-(z+1)^2/2) equals exp(2z).",
      conceptsExplored: ["data-science-empirical-bayes-f-g-modeling","stat-conditional-probability"],
    },
    {
      instruction:
        "Now collect data adaptively. For one arm with mean theta and unit noise, draw X1. If X1 > 0, stop and report the mean xbar = X1 with n = 1. Otherwise draw X2 and report xbar = (X1 + X2)/2 with n = 2. For theta = 0, compute the expected value of the reported mean. Use E[X | X > 0] = sqrt(2/pi), about 0.798, for a standard normal X.",
      expectedOutcome:
        "Each branch has probability 1/2. The first contributes (1/2) * sqrt(2/pi). In the second, X1 averages -sqrt(2/pi) and X2 averages 0, so the mean averages -sqrt(2/pi)/2 and the branch contributes -(1/4) * sqrt(2/pi). The total is sqrt(2/pi)/4, about 0.199, not 0. Under this rule the reported mean is biased for theta and is not N(theta, 1/n) given theta, so the condition behind Tweedie's formula fails.",
      hint: "The sample size n now depends on the data; that is what an endogenous sample size means.",
      conceptsExplored: ["data-science-empirical-bayes-f-g-modeling"],
    },
    {
      instruction:
        "Keep the rule from step 5 and suppose a run ended with n = 2. Write the likelihood of theta from the two draws, including the indicator that X1 <= 0, and note which factors involve theta. With prior theta ~ N(0, 1), what is the posterior mean at xbar = 0? Then compare with naive Tweedie: the density of the two-draw means actually observed is proportional to f2(xbar) * Phi(-sqrt(2) * xbar), where f2 is the N(0, 3/2) marginal a fixed n = 2 would give and Phi is the standard normal distribution function.",
      expectedOutcome:
        "The indicator has no theta in it, so the likelihood is proportional to exp(-(xbar - theta)^2), exactly as if n = 2 had been fixed in advance; the posterior mean is (2/3) * xbar, which is 0 at xbar = 0. Naive Tweedie differentiates the observed density, and the selection factor adds (1/2) * d/dxbar log Phi(-sqrt(2) * xbar), which at xbar = 0 equals -1/sqrt(pi), about -0.564. It reports -0.564 where the Bayes answer is 0, and that error term does not depend on the prior.",
      hint: "phi(0)/Phi(0) = 0.3989/0.5 = 0.798, and (1/2) * sqrt(2) * 0.798 = 0.564. A marginal likelihood for the prior built from the fixed-n normal likelihood is the same function of the prior under this rule, because the dropped factor is parameter-free.",
      conceptsExplored: ["data-science-empirical-bayes-f-g-modeling","data-science-birnbaum-likelihood-principle"],
    },
    {
      instruction:
        "Connect to the papers. Read the abstract of arXiv 2609.17158 against steps 5 and 6: which strategy does it say stays valid under adaptive sampling, and what does it say about Tweedie's formula? Then read the abstract of arXiv 2609.11136: what object does it estimate, and which posterior quantities does that object determine?",
      expectedOutcome:
        "The first paper shows g-modeling continues to be a valid empirical Bayes procedure even when it incorrectly assumes the data were collected exogenously, with validity that does not depend on the sampling algorithm or on whether sample sizes are endogenous, and it extends regret guarantees to adaptively generated data; naively applying the Tweedie formula to the marginal density of the observed data can produce biased rules under adaptive sampling. The second treats the conditional marginal score as the primary object, estimated with Hyvärinen score matching; that score determines the posterior mean and the posterior moment-generating function.",
      hint: "Steps 5 and 6 are a toy illustration made for this session, not the paper's experiment; the paper's own evidence is simulations with widely used adaptive algorithms and a real-world dataset consisting of multiple sequential experiments.",
      conceptsExplored: ["data-science-empirical-bayes-f-g-modeling"],
    },
  ],
};
