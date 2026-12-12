/**
 * Time-Varying Complexity Stability Bound try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/adaptive-systems/try-sessions/time-varying-complexity-stability-bound
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const timeVaryingComplexityStabilityBoundSession: TrySessionDefinition = {
  id: "adaptive-systems-time-varying-complexity-stability-bound-first-steps",
  title: "Time-Varying Interactions: When a Frozen Jacobian Misleads",
  description:
    "Compute May's complexity threshold for fixed random interactions, then build small switching systems whose every snapshot is unstable yet whose trajectories decay, the phenomenon Ferraro and coauthors turn into exact stability bounds (arXiv 2603.28464, 2026).",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take S = 100 units, connectance C = 0.25 and self-regulation -1 on the diagonal, with each present off-diagonal interaction of mean zero and standard deviation sigma. Compute May's complexity sigma*sqrt(S*C) for sigma = 0.1 and sigma = 0.3, and find the critical sigma.",
      expectedOutcome:
        "sqrt(S*C) = 5, so the complexity is 0.5 for sigma = 0.1 (below 1, stable) and 1.5 for sigma = 0.3 (above 1, unstable); the critical value is sigma = 1/5 = 0.2. More units, more connections or stronger interactions all push a fixed random system toward instability.",
      hint: "The eigenvalues of the random part fill a disk of radius sigma*sqrt(S*C), and the diagonal shifts that disk to be centred at -1.",
      conceptsExplored: ["adaptive-systems-time-varying-complexity-stability-bound","adaptive-systems-community-stability-regime-inference"],
    },
    {
      instruction:
        "Build one such matrix with numpy: diagonal -1, each off-diagonal entry present with probability 0.25 and then drawn normal with standard deviation sigma. Compute the largest real part of its eigenvalues for sigma = 0.1 and sigma = 0.3.",
      expectedOutcome:
        "The largest real part comes out near -1 + 5*sigma: about -0.5 for sigma = 0.1 and about +0.5 for sigma = 0.3, with small finite-size deviations from one draw to the next. Fixed random interactions reproduce May's threshold.",
      hint: "Use np.linalg.eigvals and take the maximum of the real parts; repeat with a few seeds to see the spread.",
      conceptsExplored: ["adaptive-systems-time-varying-complexity-stability-bound"],
    },
    {
      instruction:
        "Now let the Jacobian switch. A1 = diag(1, -3) and A2 = diag(-3, 1) each have eigenvalue +1, so each frozen system is unstable. Starting from x = (1, 1), follow dx/dt = A1 x for one time unit and then dx/dt = A2 x for one time unit, and compare with staying on A1 for both units.",
      expectedOutcome:
        "After A1 the state is (e^1, e^-3), about (2.718, 0.0498); after A2 it is (e^-2, e^-2), about (0.135, 0.135), so the switched system shrinks by e^-2 every two units and decays to zero. Frozen on A1 the first component reaches e^2, about 7.39, after two units. Every instantaneous Jacobian is unstable, yet the time-varying system is stable, because the variation moves the unstable direction before it can grow.",
      hint: "Diagonal matrices commute, so each component simply accumulates the exponent of its own diagonal entry over time; this shortcut fails for matrices that do not commute.",
      conceptsExplored: ["adaptive-systems-time-varying-complexity-stability-bound"],
    },
    {
      instruction:
        "Let the system spend a fraction f of each period on A1 and 1 - f on A2. Write the average growth exponent of each component and find the range of f for which both are negative.",
      expectedOutcome:
        "The first component grows at f*1 + (1 - f)*(-3) = 4f - 3 and the second at f*(-3) + (1 - f)*1 = 1 - 4f; both are negative exactly when 1/4 < f < 3/4. At f = 0.5 both equal -1, while at f = 0.8 the first exponent is 0.2 and the system is unstable: variability stabilizes only when it spreads time across the directions that would otherwise grow.",
      hint: "Average each diagonal entry over the period, weighting by the time spent on each matrix.",
      conceptsExplored: ["adaptive-systems-time-varying-complexity-stability-bound"],
    },
    {
      instruction:
        "Make the switching random: for each time unit pick A1 or A2 with probability 1/2. Find the average exponent per unit of the first component, what a typical trajectory does over many units, and what happens to the mean of the first component.",
      expectedOutcome:
        "Its exponent per unit is +1 or -3 with equal chance, averaging -1, so by the law of large numbers a typical trajectory decays roughly like e^-n after n units (e^-10, about 4.5e-5, when 5 of 10 units go each way). The mean, however, is multiplied each unit by (e^1 + e^-3)/2, about 1.384, and grows. Random variation stabilizes almost every trajectory here, so a claim of stability under random interactions must name the sense in which it holds.",
      hint: "The typical path follows the average of the exponents; the mean follows the average of the exponentials, which rare runs of A1 dominate.",
      conceptsExplored: ["adaptive-systems-time-varying-complexity-stability-bound"],
    },
    {
      instruction:
        "Set your toy beside arXiv 2603.28464 and beside gain-bounded online controller updates: what does the paper establish for random interactions that evolve as stochastic processes, and why does a frozen snapshot fail as a verdict in both directions?",
      expectedOutcome:
        "The paper derives exact stability bounds that generalize complexity-stability theory to dynamically varying systems and finds that temporal variability allows systems to remain stable even when their instantaneous Jacobian would predict instability; it compares this against a non-linear neural network model, where the theory applies exactly, and finds numerically that time-varying interactions systematically postpone the onset of replica-symmetry breaking in the generalized Lotka-Volterra equations. The converse also exists: switching between individually stable loops can destabilize, so neither stable nor unstable frozen spectra settle the stability of a time-varying system.",
      hint: "Your switching example shows variability rescuing stability; the controller-update concept shows variability breaking it.",
      conceptsExplored: ["adaptive-systems-time-varying-complexity-stability-bound","adaptive-systems-gain-bounded-online-controller-updates"],
    },
  ],
};
