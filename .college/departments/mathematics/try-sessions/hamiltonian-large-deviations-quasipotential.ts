/**
 * Hamiltonian Large Deviations Quasipotential try-session (October-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/hamiltonian-large-deviations-quasipotential
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const hamiltonianLargeDeviationsQuasipotentialSession: TrySessionDefinition = {
  id: "math-hamiltonian-large-deviations-quasipotential-first-steps",
  title: "Large Deviations: From Coin Flips to the Quasipotential",
  description:
    "Start with the exponential rarity of lopsided coin-flip averages, find the Hamiltonian hidden in the backward Kolmogorov equation of a small-noise diffusion, and compute the quasipotential that sets escape times from a double well.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Flip a fair coin n times and let x be the fraction of heads. The probability of all heads is exactly 2^(-n) = exp(-n ln 2), so the decay rate at x = 1 is ln 2. For general x the rate function is I(x) = x ln(2x) + (1 - x) ln(2(1 - x)). Evaluate I at x = 0.5, 0.75 and 1 (taking 0 ln 0 = 0), and give the exponent n I(0.75) for n = 100.",
      expectedOutcome:
        "I(0.5) = 0, I(0.75) is about 0.1308 and I(1) = ln 2, about 0.6931. For n = 100 the exponent is about 13.1, so a fraction of heads near 0.75 has probability of exponential order exp(-13.1). Rarity is exponential in n, and the rate is zero only at the typical value 0.5.",
      hint: "I(0.75) = 0.75 ln 1.5 + 0.25 ln 0.5.",
      conceptsExplored: ["math-hamiltonian-large-deviations-quasipotential"],
    },
    {
      instruction:
        "Find the same rate by a Legendre transform. Let H(k) = ln((1 + e^k)/2), the logarithm of the average of e^(k X) for one flip X in {0, 1}. Maximise k x - H(k) over k at x = 0.75.",
      expectedOutcome:
        "The maximum is where e^k/(1 + e^k) = 0.75, that is k = ln 3, about 1.0986, and there H = ln 2. The value is 0.75 ln 3 - ln 2, about 0.1308, matching I(0.75). The rate function is the Legendre transform of H, the role a Hamiltonian plays for dynamics.",
      hint: "Differentiate k x - H(k) in k and set the result to zero: x = e^k/(1 + e^k).",
      conceptsExplored: ["math-hamiltonian-large-deviations-quasipotential","adaptive-systems-risk-sensitive-control-renyi-divergence"],
    },
    {
      instruction:
        "Take the diffusion dX = b(X) dt + sqrt(eps) dW. The expectation u(t, x) of a function of X_t, started from x, solves the backward Kolmogorov equation u_t = b u_x + (eps/2) u_xx. Substitute the WKB form u = exp(S/eps), multiply through by eps, and keep the terms that survive as eps tends to 0.",
      expectedOutcome:
        "You get S_t = b S_x + (S_x)^2/2 + (eps/2) S_xx, and dropping the last term leaves the Hamilton-Jacobi equation S_t = H(x, S_x) with H(x, p) = b(x) p + p^2/2.",
      hint: "u_x = (S_x/eps) u and u_xx = (S_xx/eps + (S_x)^2/eps^2) u.",
      conceptsExplored: ["math-hamiltonian-large-deviations-quasipotential","math-perron-frobenius-flow-semigroup"],
    },
    {
      instruction:
        "Turn the Hamiltonian into a Lagrangian: L(x, v) is the maximum over p of p v - H(x, p). Compute it, write the action of a path as the time integral of L(x, x'), and say which paths have zero action.",
      expectedOutcome:
        "The maximum is at p = v - b(x) and L(x, v) = (v - b(x))^2/2, so the action is half the time integral of (x' - b(x))^2. It vanishes exactly on solutions of x' = b(x), the deterministic limit; any other path has probability of exponential order exp(-action/eps).",
      hint: "p v - b p - p^2/2 is a downward parabola in p with its vertex at p = v - b.",
      conceptsExplored: ["math-hamiltonian-large-deviations-quasipotential"],
    },
    {
      instruction:
        "Use the double well U(x) = x^4/4 - x^2/2 with drift b = -U'(x) = x - x^3: stable states at x = -1 and x = 1, barrier top at x = 0. The quasipotential V(x) relative to x = -1 is the least action needed to reach x; for x at most 0 it solves H(x, V') = 0 with the root V' that is not identically zero. Solve for V' and compute V(0).",
      expectedOutcome:
        "b V' + (V')^2/2 = 0 gives V' = -2b = 2U', so V(x) = 2 (U(x) - U(-1)) for x at most 0. Since U(-1) = -1/4 and U(0) = 0, the barrier height of U is 1/4 and V(0) = 1/2. The minimising path climbs along x' = +U'(x), the time-reverse of the relaxation path.",
      hint: "Check with the action: on x' = U'(x) the integrand (x' - b)^2/2 equals 2 U'(x) x', whose time integral is 2 (U(0) - U(-1)).",
      conceptsExplored: ["math-hamiltonian-large-deviations-quasipotential","math-wasserstein-gradient-flow-langevin"],
    },
    {
      instruction:
        "Escape from the left well takes a time of exponential order exp(V(0)/eps). Evaluate this factor for eps = 0.1 and eps = 0.05, and compare with the stationary density, which for this gradient system is proportional to exp(-2U(x)/eps).",
      expectedOutcome:
        "exp(5) is about 148 and exp(10) is about 22026, so halving eps multiplies the time scale by about 148. In the left well the stationary density is a constant times exp(-V(x)/eps), so one quasipotential governs both where the process sits and how long it takes to leave. Prefactors are not captured at this order.",
      hint: "V(0)/eps is 0.5/0.1 = 5 and 0.5/0.05 = 10.",
      conceptsExplored: ["math-hamiltonian-large-deviations-quasipotential","math-wasserstein-gradient-flow-langevin"],
    },
    {
      instruction:
        "Place your work on the map given by the abstract of arXiv 2610.27179. Which of its three regimes do steps 3 to 4 and steps 5 to 6 belong to, which regime have you not touched, and which computational approaches does the abstract list?",
      expectedOutcome:
        "Steps 3 to 4 are the small-noise limit for stochastic differential equations, which the abstract pairs with the large-volume limit for Markov jump processes. Steps 5 to 6 are the long-time limit combined with small noise, the quasipotential formalism for metastability and transition rates in both equilibrium and nonequilibrium systems. Untouched is the long-time limit at finite noise, which the notes connect to spectral methods via tilted generators. The approaches surveyed are minimum action methods, their geometric variants for quasipotential calculations, and neural network techniques, with the Schlögl model of chemical bistability as the running example.",
      hint: "The double well is a gradient system, which is why V could be written down from U; for a drift that is not a gradient the action has to be minimised numerically.",
      conceptsExplored: ["math-hamiltonian-large-deviations-quasipotential"],
    },
  ],
};
