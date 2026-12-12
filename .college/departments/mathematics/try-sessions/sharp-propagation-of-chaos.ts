/**
 * Sharp Propagation of Chaos try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/mathematics/try-sessions/sharp-propagation-of-chaos
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const sharpPropagationOfChaosSession: TrySessionDefinition = {
  id: "math-sharp-propagation-of-chaos-first-steps",
  title: "Propagation of Chaos: When N Particles Become One Law",
  description:
    "Use Gaussian toys solvable by hand to see particles coupled through their empirical mean decorrelate as N grows, why errors on laws shrink faster than pathwise errors, and why bounds that hold uniformly in time need confinement.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Write the N-particle system dX^i = b(X^i, mu^N) dt + dW^i with empirical measure mu^N = (1/N) sum_j delta_(X^j), and its McKean-Vlasov limit dX = b(X, Law(X_t)) dt + dW. Classify two drifts: b(x, mu) = -(x - integral of y mu(dy)) and b(x, mu) = -x + (integral of y mu(dy) + 1)^2. Which one is a pairwise interaction (1/N) sum_j K(x, X^j)?",
      expectedOutcome:
        "The first is the average over particles of K(x, y) = y - x, so it is pairwise and linear in mu. The second depends on the square of the mean, a quadratic functional of mu whose cross terms no single average of a kernel K(x, X^j) reproduces: it is non-linear in the measure argument, the setting the cited paper covers.",
      hint: "A pairwise drift is the integral of a fixed kernel against mu, hence linear in mu; a non-linear function of the mean is not.",
      conceptsExplored: ["math-sharp-propagation-of-chaos","math-wasserstein-gradient-flow-langevin"],
    },
    {
      instruction:
        "Static toy: draw Y^1, ..., Y^N independent standard normal, let m = (1/N) sum_j Y^j, and set Z^i = Y^i + m, so each output feels the empirical mean; its mean-field version is Y^i + E[Y] = Y^i. Compute Var(Z^1), Cov(Z^1, Z^2) and their correlation for N = 10.",
      expectedOutcome:
        "Cov(Y^1, m) = Var(m) = 1/N, so Var(Z^1) = 1 + 3/N and Cov(Z^1, Z^2) = 3/N. At N = 10 these are 1.3 and 0.3, a correlation of 3/13, about 0.23. The mean-field copies are independent, and the dependence between any two outputs vanishes like 1/N: chaos, meaning independence, returns as N grows.",
      hint: "Expand Cov(Y^1 + m, Y^2 + m) into four terms; only Cov(Y^1, Y^2) is zero.",
      conceptsExplored: ["math-sharp-propagation-of-chaos"],
    },
    {
      instruction:
        "Compare two error scales in the same toy. The pathwise error is the root-mean-square of Z^1 - Y^1; an error on laws is the gap E[(Z^1)^2] - E[(Y^1)^2]. Evaluate both at N = 100 and N = 400.",
      expectedOutcome:
        "Z^1 - Y^1 = m, so the pathwise RMS error is 1/sqrt(N): 0.1 at N = 100 and 0.05 at N = 400. The second-moment gap is 3/N: 0.03 and 0.0075. Quadrupling N halves the pathwise error but quarters the law-level error, the contrast between strong (pathwise) and weak (law-level) propagation of chaos.",
      hint: "m is normal with mean 0 and variance 1/N, and E[(Z^1)^2] = Var(Z^1) because Z^1 has mean 0.",
      conceptsExplored: ["math-sharp-propagation-of-chaos"],
    },
    {
      instruction:
        "Make the dependence non-linear in the measure: Z^i = Y^i + (m + 1)^2, whose mean-field version is Y^i + (E[Y] + 1)^2 = Y^i + 1. At N = 100 compute the bias E[Z^1] - E[Y^1 + 1] and the pathwise RMS error of Z^1 - (Y^1 + 1).",
      expectedOutcome:
        "Z^1 - (Y^1 + 1) = 2m + m^2. Its mean is E[m^2] = 1/N = 0.01, a bias produced by the curvature of the functional; its mean square is 4/N + 3/N^2 = 0.0403, an RMS error of about 0.20, close to 2/sqrt(N). The first-order fluctuation 2m averages out of the mean and only the second-order term survives, so coefficients non-linear in the measure bring second-order sensitivity to the measure into the error.",
      hint: "For m normal with mean 0 and variance s, E[m^3] = 0 and E[m^4] = 3 s^2.",
      conceptsExplored: ["math-sharp-propagation-of-chaos"],
    },
    {
      instruction:
        "Dynamics without confinement: dX^i = -(X^i - m_t) dt + dW^i, with X^i_0 independent standard normal and m_t the empirical mean. Show that m_t = m_0 + (1/N) sum_j W^j_t, that D = X^1 - m is an Ornstein-Uhlenbeck process with noise variance 1 - 1/N per unit time, independent of m, and deduce Var(X^1_t). Compare with the mean-field variance v(t) = e^(-2t) + (1 - e^(-2t))/2 at N = 100, t = 10.",
      expectedOutcome:
        "The drifts sum to zero, so the centre of mass only diffuses and Var(m_t) = (1 + t)/N. Var(D_t) = (1 - 1/N) v(t), so Var(X^1_t) = (1 + t)/N + (1 - 1/N) v(t), a gap of (1 + t - v(t))/N above the mean-field value that grows linearly in time. At N = 100, t = 10 one particle has variance about 0.605 against 0.5: the approximation holds on a bounded horizon but not uniformly in time.",
      hint: "Summing the N equations removes the drift. dW^1 - (1/N) sum_j dW^j has variance (1 - 1/N) dt and is uncorrelated with (1/N) sum_j dW^j; jointly Gaussian and uncorrelated means independent.",
      conceptsExplored: ["math-sharp-propagation-of-chaos"],
    },
    {
      instruction:
        "Add confinement: dX^i = -X^i dt - (X^i - m_t) dt + dW^i. This is mean field Langevin dynamics for the free energy F(mu) = integral of x^2/2 dmu + (1/4) double integral of (x - y)^2 dmu dmu + (1/2) integral of mu log mu. Find the stationary variance of one particle and of the mean-field law, and explain what the confining term changes.",
      expectedOutcome:
        "Now m is an Ornstein-Uhlenbeck process with stationary variance 1/(2N) and D has stationary variance (1 - 1/N)/4, so one particle has variance 1/4 + 1/(4N) against the mean-field 1/4: a gap of 1/(4N), 0.0025 at N = 100, that stays bounded for all time. The x^2/2 term makes F strongly displacement convex; without it F is unchanged when the whole configuration is translated, so it is convex but not strongly, and the centre of mass wanders as in the previous step.",
      hint: "dY = -a Y dt + sigma dW has stationary variance sigma^2/(2a). Translating every particle by the same amount leaves the interaction and entropy terms unchanged.",
      conceptsExplored: ["math-sharp-propagation-of-chaos","math-wasserstein-gradient-flow-langevin","math-entropic-curvature-displacement-convexity"],
    },
    {
      instruction:
        "Place your computations against the cited paper. Arnese and Lacker (arXiv 2603.10988, 2026) establish the sharp rate of propagation of chaos for McKean-Vlasov equations with coefficients non-linear in the measure argument, on bounded time horizon and uniform in time, and deduce the sharp rate for the convergence problem in mean field games and control and for mean field Langevin dynamics. Match each of their settings to one of your toy steps.",
      expectedOutcome:
        "The (m + 1)^2 coefficient of step 4 is non-linear in the measure, beyond pairwise interactions; step 5 shows an approximation that holds on bounded horizons but drifts with time; step 6 is the strongly displacement convex regime, where the paper's result for mean field Langevin dynamics is uniform in time. The convergence problem in mean field games and control asks the same N-to-limit question for optimizing agents. The toy rates only illustrate the idea; the paper's arguments combine the BBGKY hierarchy with techniques from the literature on weak propagation of chaos.",
      hint: "For pairwise interactions the BBGKY hierarchy writes the evolution of the k-particle marginal law in terms of the (k+1)-particle marginal, so estimates can be passed along the hierarchy.",
      conceptsExplored: ["math-sharp-propagation-of-chaos","math-wasserstein-gradient-flow-langevin"],
    },
  ],
};
