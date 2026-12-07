/**
 * Bayesian Representer Theorem try-session (December-2026 arXiv).
 *
 * @module departments/data-science/try-sessions/bayesian-representer-theorem
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const bayesianRepresenterTheoremSession: TrySessionDefinition = {
  id: "data-science-bayesian-representer-theorem-first-steps",
  title: "Bayesian Representer Theorem: Where the Data Stop Reaching",
  description:
    "Using one design point and a squared-exponential kernel, split a Gaussian process prior into a kernel-span component and a residual, update only the first, and watch the posterior mean become the classical representer fit. Then push the prediction point away and the prior variance up, and see why the split needs a Gaussian prior.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take a Gaussian process prior with mean 0 and kernel k(x, x') = exp(-(x - x')^2 / 2), and a single design point x_1 = 0. Compute k(1, 0), the conditional expectation E[f(1) | f(0)] = k(1, 0) f(0), the residual r(1) = f(1) - k(1, 0) f(0), its variance, and its covariance with f(0).",
      expectedOutcome:
        "k(1, 0) = e^(-1/2) = 0.6065, so E[f(1) | f(0)] = 0.6065 f(0). The residual variance is 1 - e^(-1) = 0.6321, and Cov(r(1), f(0)) = 0.6065 - 0.6065 x 1 = 0. Because f(1) and f(0) are jointly Gaussian, zero covariance means r(1) is independent of f(0).",
      hint: "Var(f(1) - a f(0)) = 1 - 2a^2 + a^2 = 1 - a^2 with a = k(1, 0) and k(0, 0) = 1.",
      conceptsExplored: ["data-science-bayesian-representer-theorem","data-science-disintegration-measure-zero-conditioning"],
    },
    {
      instruction:
        "Now observe y_1 = 2 with y_1 = f(0) + noise, noise variance 1. Update f(0) by the normal-normal rule, and ask what the observation can tell you about r(1).",
      expectedOutcome:
        "The posterior of f(0) is normal with mean 1/(1 + 1) x 2 = 1 and variance 1 - 1/2 = 0.5. The observation depends on f only through f(0), and r(1) is independent of f(0), so r(1) keeps its prior distribution: mean 0, variance 0.6321. Only the one-dimensional component was updated.",
      hint: "Write the joint law of (f(0), r(1), y_1) and note that y_1 is f(0) plus independent noise.",
      conceptsExplored: ["data-science-bayesian-representer-theorem"],
    },
    {
      instruction:
        "Reassemble f(1) = 0.6065 f(0) + r(1) from the two independent pieces. Compute its posterior mean and variance, then check the variance against the usual Gaussian process formula k(1, 1) - k(1, 0)^2 / (k(0, 0) + noise variance).",
      expectedOutcome:
        "Posterior mean = 0.6065 x 1 = 0.6065. Posterior variance = e^(-1) x 0.5 + (1 - e^(-1)) = 1 - e^(-1)/2 = 0.8161. The usual formula gives 1 - k(1, 0)^2 / 2 = 1 - e^(-1)/2 = 0.8161, the same number, so the factorized posterior is the ordinary one written in two independent parts.",
      hint: "Variances of independent terms add; k(1, 0)^2 = e^(-1) = 0.3679.",
      conceptsExplored: ["data-science-bayesian-representer-theorem"],
    },
    {
      instruction:
        "Solve the penalized least-squares problem in the kernel's reproducing kernel Hilbert space with penalty equal to the noise variance: the representer theorem says the minimizer is alpha k(x, 0) with alpha = (K + 1)^(-1) y. Compute alpha and the fit at x = 1, and compare with the posterior mean from the previous step.",
      expectedOutcome:
        "K = k(0, 0) = 1, so alpha = 2 / 2 = 1 and the fit is exp(-x^2 / 2), which equals 0.6065 at x = 1: the posterior mean. With n design points the posterior mean is the sum of alpha_i k(x, x_i) with alpha = (K + sigma^2 I)^(-1) y, the classical representer form recovered by taking posterior means.",
      hint: "The posterior mean of the kernel-span component is k(x, X) K^(-1) E[f(X) | y], which simplifies to k(x, X)(K + sigma^2 I)^(-1) y.",
      conceptsExplored: ["data-science-bayesian-representer-theorem","math-mapped-basis-approximation"],
    },
    {
      instruction:
        "Move the prediction point to x = 3 with the same single observation. Compute k(3, 0), the posterior mean, the residual variance, and the posterior variance of f(3).",
      expectedOutcome:
        "k(3, 0) = e^(-4.5) = 0.0111, so the posterior mean is 0.0111. The residual variance is 1 - e^(-9) = 0.99988, and the posterior variance is 1 - e^(-9)/2 = 0.99994. Far from the data almost all of f(3) is residual, so the posterior there is nearly the prior.",
      hint: "The kernel-span component shrinks with k(x, 0); the residual, which the data never update, takes over.",
      conceptsExplored: ["data-science-bayesian-representer-theorem"],
    },
    {
      instruction:
        "Scale the prior: use kernel c k with c = 9 and then c = 99, keeping noise variance 1 and y_1 = 2. Compute the posterior mean and variance of f(0) and the residual variance at x = 1, which is c(1 - e^(-1)).",
      expectedOutcome:
        "For c = 9: posterior mean of f(0) = 9/10 x 2 = 1.8, variance 9/10 = 0.9, residual variance 5.689. For c = 99: mean 1.98, variance 0.99, residual variance 62.58. As c grows the updated component tends to interpolate the data with variance near the noise variance, while the residual variance grows without bound.",
      hint: "Posterior of f(0): mean c/(c + 1) x y_1 and variance c/(c + 1); the residual is never updated, so it scales with c.",
      conceptsExplored: ["data-science-bayesian-representer-theorem","data-science-improper-prior-proper-approximation"],
    },
    {
      instruction:
        "Why must the prior be Gaussian? Take a scale mixture f = s g, with g the Gaussian process above and s a random positive scale, independent of g, with finite second moment and not constant. The conditional expectation is still linear in f(0), but ask whether the residual r = s r_g is independent of f(0) = s g(0). Then state what the cited paper adds.",
      expectedOutcome:
        "The residual is uncorrelated with f(0) but not independent of it: a large |f(0)| makes a large s more likely, which in turn makes a large residual more likely, so the data would change the residual's distribution. Jointly Gaussian variables that are uncorrelated are independent; in general zero covariance does not give independence. The cited paper (arXiv 2612.00717) proves that, under mild conditions, the Bayesian representer theorem holds for every design if and only if the prior is a Gaussian process.",
      hint: "E[r^2 | f(0)] = E[s^2 | f(0)] Var(r_g(1)), and E[s^2 | f(0)] depends on f(0) unless s is constant.",
      conceptsExplored: ["data-science-bayesian-representer-theorem"],
    },
  ],
};
