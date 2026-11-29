/**
 * Stochastic Controllability Kalman Rank Test try-session (October-2026 arXiv).
 *
 * @module departments/adaptive-systems/try-sessions/stochastic-controllability-kalman-rank-test
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const stochasticControllabilityKalmanRankTestSession: TrySessionDefinition = {
  id: "adaptive-systems-stochastic-controllability-kalman-rank-test-first-steps",
  title: "Stochastic Controllability: From the Kalman Rank Test to Four Notions",
  description:
    "Run the Kalman rank test by hand, steer a system at minimum energy, then add multiplicative noise to a scalar system and watch reaching zero, reaching a nonzero target and reaching a random target come apart. The last step sets these examples beside the classification in the cited paper.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the double integrator x1' = x2, x2' = u, so A = [[0, 1], [0, 0]] and B = [0, 1]^T. Compute AB, form the Kalman matrix [B, AB] and find its rank.",
      expectedOutcome:
        "AB = [1, 0]^T, so [B, AB] = [[0, 1], [1, 0]] with determinant -1 and rank 2 = n. The system is controllable: u pushes only x2 directly, but x2 in turn drives x1, and the column AB records that second-hand influence.",
      hint: "Each further column A^k B shows the directions the input reaches after passing through the dynamics k times.",
      conceptsExplored: ["adaptive-systems-stochastic-controllability-kalman-rank-test"],
    },
    {
      instruction:
        "Break the test. Two tanks drain at the same rate and share one inflow: A = [[-1, 0], [0, -1]], B = [1, 1]^T. Compute the Kalman matrix and its rank, and find a combination of states the input cannot influence. Then change the second rate to -2 and repeat.",
      expectedOutcome:
        "With equal rates AB = [-1, -1]^T and [B, AB] = [[1, -1], [1, -1]] has determinant 0 and rank 1. The difference d = x1 - x2 obeys d' = -d whatever u does, so at time T it is fixed at e^(-T)*d(0) and any target with another difference is unreachable. With rates -1 and -2, AB = [-1, -2]^T and the determinant is 1*(-2) - (-1)*1 = -1, so the rank is 2 and controllability returns. The mirror statement: a single sensor reading x1 + x2 on the equal-rate tanks could not tell their two initial levels apart.",
      hint: "Subtract the two state equations: the common input always cancels, but only with equal rates is what remains an equation in the difference alone.",
      conceptsExplored: ["adaptive-systems-stochastic-controllability-kalman-rank-test","adaptive-systems-nonlinear-filter-stability-duality"],
    },
    {
      instruction:
        "Steer the double integrator from (0, 0) to (1, 0) in time T = 1 at minimum energy. Use e^(At) B = [t, 1]^T to compute the Gramian W, the integral over [0, 1] of [[t^2, t], [t, 1]], invert it, and form u(s) = [1 - s, 1] W^(-1) [1, 0]^T. Then redo the energy for a general time T.",
      expectedOutcome:
        "W = [[1/3, 1/2], [1/2, 1]] with determinant 1/12 and inverse [[12, -6], [-6, 4]]. The input is u(s) = 12(1 - s) - 6 = 6 - 12s; it gives x2(t) = 6t - 6t^2, so x2(1) = 0 and x1(1) = 3 - 2 = 1. Its energy, the integral of u^2, is 36 - 72 + 48 = 12, the top-left entry of W^(-1). For a general T that entry is 12/T^3, so T = 0.1 costs 12000: the target is reachable in any positive time, but the cost grows polynomially as the time shrinks.",
      hint: "The Gramian is invertible exactly when the Kalman matrix has full rank; for a general T it is [[T^3/3, T^2/2], [T^2/2, T]] with determinant T^4/12.",
      conceptsExplored: ["adaptive-systems-stochastic-controllability-kalman-rank-test"],
    },
    {
      instruction:
        "Add noise that multiplies the state: dx = u dt + c*x dW, with scalar x and W a Brownian motion. Apply the linear feedback u = -x/(1 - t) on [0, 1). Solve the resulting linear equation, find x(1), and compute the expected energy, the integral over [0, 1] of E[u^2], for c = 1.",
      expectedOutcome:
        "The closed loop dx = -x/(1 - t) dt + c*x dW has solution x(t) = x_0*(1 - t)*exp(c*W(t) - c^2*t/2), which reaches 0 at t = 1 on almost every noise path. E[x(t)^2] = x_0^2*(1 - t)^2*exp(c^2*t), so E[u^2] = x_0^2*exp(c^2*t) and the energy is x_0^2*(exp(c^2) - 1)/c^2: (e - 1)*x_0^2, about 1.718*x_0^2, for c = 1, falling to the noise-free value x_0^2 as c goes to 0. In this one example a linear state feedback with a deterministic time-dependent gain drives every start to zero with finite energy, which is exact null controllability.",
      hint: "The noise-free loop dx = -x/(1 - t) dt has solution x_0*(1 - t); the noise multiplies it by the exponential martingale exp(c*W - c^2*t/2), whose square has mean exp(c^2*t).",
      conceptsExplored: ["adaptive-systems-stochastic-controllability-kalman-rank-test"],
    },
    {
      instruction:
        "Keep dx = u dt + c*x dW and aim at the target 1 instead of 0. First use the constant-gain feedback u = -k*(x - 1): with e = x - 1, once the mean error has died out V = E[e^2] obeys dV/dt = -2k*V + c^2*(V + 1); find its steady state and evaluate it for c = 1, k = 50. Then ask whether any finite-energy control can make x(1) = 1 exactly, by comparing over a final stretch of length s the noise variance, about c^2*s near x = 1, with the squared drift contribution, at most s times the energy spent in that stretch.",
      expectedOutcome:
        "The steady state is V = c^2/(2k - c^2), which is 1/99, about 0.0101, for c = 1 and k = 50; raising k shrinks the miss toward 0, so the target can be approached as closely as desired. It cannot be hit exactly: the noise injects variance about c^2*s in the last stretch, and cancelling it by drift needs energy at least about c^2 inside every final stretch, while a finite-energy control spends vanishing energy there as s shrinks. The target 0 escaped this because the noise c*x switches itself off at 0. Approximate reachability holds and exact reachability fails for the same target.",
      hint: "By the Cauchy-Schwarz inequality the square of the integral of u over a stretch of length s is at most s times the integral of u^2 over that stretch.",
      conceptsExplored: ["adaptive-systems-stochastic-controllability-kalman-rank-test"],
    },
    {
      instruction:
        "Let a second control enter the diffusion: dx = u1 dt + (c*x + u2) dW, from x(0) = 0. Choose u1 and u2 so that x(1) equals the random target W(1) exactly. Then say what the choice u2 = z - c*x does to the noise term in general.",
      expectedOutcome:
        "Take u1 = 0 and u2 = 1 - c*x: the equation becomes dx = dW, so x(1) = W(1) exactly. In general u2 = z - c*x replaces the diffusion coefficient by any chosen process z, so the control writes the target's randomness directly into the state while u1 moves the mean. In this scalar example the map from u2 to the diffusion term is onto and a random target becomes reachable; without u2, in the previous step, even a constant nonzero target was out of reach.",
      hint: "A random target known only at time 1 has to be built from the noise as it arrives, so look at the term that multiplies dW.",
      conceptsExplored: ["adaptive-systems-stochastic-controllability-kalman-rank-test"],
    },
    {
      instruction:
        "Match the four notions classified in the cited paper (arXiv 2610.14975) to the three scalar experiments above, then state what the paper says decides each notion in general.",
      expectedOutcome:
        "The feedback to zero exhibited exact null controllability, and with it approximate null controllability; the target 1 was approached but not hit, which is approximate without exact reachability; and the random target was reached once a control entered the diffusion, which is what exact controllability asks of every target. The paper classifies approximate, approximate null, exact null and exact controllability: a finite decreasing sequence of subspaces defines a common geometric obstruction, its vanishing characterizes the two approximate properties and exact null controllability, and exact controllability to arbitrary random targets additionally requires the joint diffusion-control matrix to be surjective. The codimension of the obstruction is given by a rank difference of explicit polynomial block matrices, yielding finite tests in the original coefficients; if the obstruction vanishes, a linear state feedback with a deterministic time-dependent gain drives every initial state to zero at any prescribed positive time with finite energy and polynomial small-time cost (arXiv 2610.14975, 2026).",
      hint: "Sort the four notions along two axes: exact versus approximate, and zero target versus arbitrary target.",
      conceptsExplored: ["adaptive-systems-stochastic-controllability-kalman-rank-test"],
    },
  ],
};
