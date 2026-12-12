/**
 * Predictively Oriented Posterior try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/data-science/try-sessions/predictively-oriented-posterior
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const predictivelyOrientedPosteriorSession: TrySessionDefinition = {
  id: "data-science-predictively-oriented-posterior-first-steps",
  title: "Predictively Oriented Posteriors: Keeping Spread When the Model Is Wrong",
  description:
    "Work a Gaussian toy by hand to see why an ordinary posterior collapses onto one wrong model, why a spread of parameters can predict better, and why that spread vanishes only when the model is right. End by matching the toy to what the cited paper proves.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with a correct model. Data come from N(0.5, 1) and the model is N(theta, 1) with known variance 1 and a flat prior on theta. After n = 100 observations with sample mean xbar, write down the posterior for theta and the posterior predictive for the next observation.",
      expectedOutcome:
        "The posterior is N(xbar, 1/100), so its standard deviation is 0.1; the predictive is N(xbar, 1 + 1/100), variance 1.01. As n grows the posterior concentrates and the predictive approaches a single model, here the true one.",
      hint: "With known variance sigma^2 and a flat prior, the posterior for a normal mean is N(xbar, sigma^2/n), and the predictive adds the noise variance: sigma^2 + sigma^2/n.",
      conceptsExplored: ["data-science-predictively-oriented-posterior"],
    },
    {
      instruction:
        "Now misspecify. The truth is the equal mixture 0.5 N(-1, 1) + 0.5 N(+1, 1), but the model is still N(theta, 1). Compute the truth's mean and variance, then find the theta whose model is closest to the truth in Kullback-Leibler divergence. Where does an ordinary posterior go as n grows?",
      expectedOutcome:
        "The truth has mean 0 and variance 2 (within-component variance 1 plus between-component variance 1). Minimizing KL(truth || N(theta, 1)) means maximizing the expected log density, i.e. minimizing E(X - theta)^2, so theta = 0. The ordinary posterior concentrates near 0 (standard deviation about 0.1 at n = 100) and its predictive has variance about 1.01, half the true 2.",
      hint: "The expected log density of N(theta, 1) is a constant minus E(X - theta)^2 / 2, which is maximized at theta = E X.",
      conceptsExplored: ["data-science-predictively-oriented-posterior","adaptive-systems-berk-nash-misspecified-model-equilibrium"],
    },
    {
      instruction:
        "Compare the collapsed predictive N(0, 1) with the true mixture density at x = 0 and at x = 2, using phi(0) = 0.3989, phi(1) = 0.2420, phi(2) = 0.0540 and phi(3) = 0.0044 for the standard normal density. Does collecting more data repair the mismatch?",
      expectedOutcome:
        "At x = 0 the truth is 0.5(phi(1) + phi(1)) = 0.242 while N(0, 1) gives 0.399; at x = 2 the truth is 0.5(phi(3) + phi(1)) = 0.123 while N(0, 1) gives 0.054. The collapsed predictive is overconfident in the middle and too thin in the tails, and more data only narrow the posterior further around the same wrong model.",
      hint: "The density of N(-1, 1) at x is phi(x + 1), and of N(+1, 1) is phi(x - 1).",
      conceptsExplored: ["data-science-predictively-oriented-posterior"],
    },
    {
      instruction:
        "Allow the distribution over theta to spread. First put mass 1/2 on theta = -1 and 1/2 on theta = +1 and write the resulting predictive. Then try theta ~ N(0, 1) instead. Can any point mass on a single theta match the truth?",
      expectedOutcome:
        "The two-point distribution reproduces the truth exactly, so its KL divergence from the truth is 0. The Gaussian spread gives predictive N(0, 2), which matches the variance but not the two humps: numerically KL(truth || N(0, 2)) is about 0.010 nats against about 0.163 nats for N(0, 1). No point mass can match, because every N(theta, 1) has variance 1, not 2, so the best predictive average over this class needs a non-degenerate distribution over theta.",
      hint: "A predictive is a mixture of model densities weighted by the distribution over theta; mixtures can have more variance than any single member.",
      conceptsExplored: ["data-science-predictively-oriented-posterior"],
    },
    {
      instruction:
        "Apply the law of total variance to the two-point distribution: split the predictive variance into E[Var(Y | theta)] and Var(E[Y | theta]). Then compare the between-parameter term with the one an ordinary posterior gives at sample size n.",
      expectedOutcome:
        "E[Var(Y | theta)] = 1 and Var(E[Y | theta]) = Var(theta) = 1, so the total is 2, the true variance. For the ordinary posterior the between-parameter term is 1/n, which goes to 0. Under the spread distribution it stays at 1 however much data arrive: it measures misspecification, not a shortage of data.",
      hint: "For theta equal to -1 or +1 with equal probability, E theta = 0 and E theta^2 = 1.",
      conceptsExplored: ["data-science-predictively-oriented-posterior","data-science-epistemic-aleatoric-uncertainty"],
    },
    {
      instruction:
        "Return to the correct model, truth N(0.5, 1). Spread theta ~ N(0.5, tau^2), so the predictive is N(0.5, 1 + tau^2), and compute KL(N(0.5, 1) || N(0.5, 1 + tau^2)) = 0.5[1/(1 + tau^2) + ln(1 + tau^2) - 1] at tau^2 = 1. Which distribution over theta predicts best here?",
      expectedOutcome:
        "At tau^2 = 1 the divergence is 0.5[0.5 + 0.693 - 1], about 0.097 nats, and it is positive for every tau^2 > 0. The best choice is the point mass at 0.5: when the model can recover the data-generating distribution, predicting well itself says concentrate.",
      hint: "For two normals with equal means, KL depends only on the variance ratio r = 1 + tau^2: 0.5[1/r + ln r - 1], which is zero only at r = 1.",
      conceptsExplored: ["data-science-predictively-oriented-posterior"],
    },
    {
      instruction:
        "Connect the toy to arXiv 2510.01915. Using its abstract, state what predictively oriented posteriors do in the correctly specified case, what they do under non-trivial misspecification, how they compare with classical and generalised Bayes, and how the authors sample them. Contrast this with robust generalised Bayes.",
      expectedOutcome:
        "You state that PrO posteriors concentrate around the true model in the same way as classical and generalised Bayesian strategies when the model can recover the data-generating distribution (step 6); under non-trivial misspecification they do not concentrate around a single model but stabilise towards a non-degenerate predictively optimal posterior representing irreducible misspecification uncertainty (steps 4 and 5); they converge to the predictively optimal model average and predictively dominate classical and generalised Bayes posterior predictive distributions; and the authors sample them with an algorithm based on mean field Langevin dynamics. Robust generalised Bayes, by contrast, limits outlier influence but still concentrates on one parameter.",
      hint: "The toy shows the shape of the behaviour; it is not the paper's construction, which the abstract does not spell out.",
      conceptsExplored: ["data-science-predictively-oriented-posterior","data-science-robust-bayes-contamination-inference","math-wasserstein-gradient-flow-langevin"],
    },
  ],
};
