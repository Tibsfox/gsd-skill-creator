/**
 * Disc Game Latent Embedding try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/mathematics/try-sessions/disc-game-latent-embedding
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const discGameLatentEmbeddingSession: TrySessionDefinition = {
  id: "math-disc-game-latent-embedding-first-steps",
  title: "Disc Games: Rock-Paper-Scissors as a Point in the Plane",
  description:
    "Decompose rock-paper-scissors into a single disc game, place the three strategies on a circle, and watch the replicator equation collapse onto a two-dimensional latent point that orbits instead of converging.",
  estimatedMinutes: 20,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Write the rock-paper-scissors payoff matrix A for the row player in the order (Rock, Paper, Scissors), with +1 for a win, -1 for a loss and 0 for a tie. Check that A is skew-symmetric, find its eigenvalues from the characteristic polynomial, and find the vector that A sends to zero.",
      expectedOutcome:
        "A = [[0, -1, 1], [1, 0, -1], [-1, 1, 0]] with A transpose = -A. The characteristic polynomial is lambda^3 + 3 lambda, so the eigenvalues are 0 and plus or minus i*sqrt(3), about 1.732i. A sends (1, 1, 1) to zero, and the rank is 2: exactly one disc game, of weight sqrt(3).",
      hint: "For a 3-by-3 skew-symmetric matrix with upper entries a, b, c the characteristic polynomial is lambda^3 + (a^2 + b^2 + c^2) lambda.",
      conceptsExplored: ["math-disc-game-latent-embedding","math-polynomial-spectral-projectors"],
    },
    {
      instruction:
        "Define the disc game on points of the plane by f(x, y) = x1*y2 - x2*y1. Verify that f(y, x) = -f(x, y) and f(x, x) = 0, then compute f((1, 0), (0, 1)) and f((0, 1), (1, 0)). In polar form, show that f(x, y) = r_x * r_y * sin(theta_y - theta_x).",
      expectedOutcome:
        "f((1, 0), (0, 1)) = 1 and f((0, 1), (1, 0)) = -1. The polar form shows x beats y exactly when y lies less than half a turn counterclockwise from x, so wins go around the circle cyclically.",
      hint: "Expand cos(a)sin(b) - sin(a)cos(b) = sin(b - a).",
      conceptsExplored: ["math-disc-game-latent-embedding","math-trig-functions"],
    },
    {
      instruction:
        "Place Rock at angle 0 degrees, Scissors at 120 degrees and Paper at 240 degrees, all at the same radius r. Compute the disc-game payout of Rock against Scissors, and choose r so that it equals 1. Check that Scissors beats Paper and Paper beats Rock by the same amount.",
      expectedOutcome:
        "f(Rock, Scissors) = r^2 * sin(120 degrees) = r^2 * sqrt(3)/2, so r^2 = 2/sqrt(3), about 1.155, and r is about 1.075. Every winning pair is 120 degrees apart, so each payout is +1 and each reverse payout is -1: the three points reproduce A exactly.",
      hint: "The weight sqrt(3) from step 1 times 2/3, the squared length of each standard basis vector projected off (1, 1, 1), also gives 2/sqrt(3).",
      conceptsExplored: ["math-disc-game-latent-embedding"],
    },
    {
      instruction:
        "Compute the gradient of f(x, y) with respect to x. Evaluate it for the opponent y = Scissors = r(-1/2, sqrt(3)/2), and ask whether the answer changes as x moves around the plane.",
      expectedOutcome:
        "The gradient is (y2, -y1), which is y turned a quarter turn clockwise. For Scissors it is r(sqrt(3)/2, 1/2), pointing at 30 degrees, and it is the same for every x: the best direction to improve against an opponent depends only on the opponent's coordinates.",
      hint: "f is linear in x, so its gradient in x cannot contain x.",
      conceptsExplored: ["math-disc-game-latent-embedding"],
    },
    {
      instruction:
        "Evaluate the replicator vector field dp_i/dt = p_i((Ap)_i - p^T A p) at p = (1/2, 1/4, 1/4) for (Rock, Paper, Scissors). Then show that d/dt of log(p_Rock * p_Paper * p_Scissors) is zero for every interior p.",
      expectedOutcome:
        "Ap = (0, 1/4, -1/4) and p^T A p = 0, so dp/dt = (0, 1/16, -1/16): Paper grows, Scissors shrinks, Rock holds. The log-product changes at rate (Ap)_R + (Ap)_P + (Ap)_S = 0, so the product stays at 1/32 = 0.03125, below its maximum 1/27 (about 0.0370) at the uniform mix, and the orbit circles the equilibrium forever.",
      hint: "p^T A p = 0 for any skew-symmetric A, and the rows of A sum to zero.",
      conceptsExplored: ["math-disc-game-latent-embedding","adaptive-systems-equilibrium-guarantees-versus-learning-dynamics"],
    },
    {
      instruction:
        "Form the population's mean latent point z = sum of p_i x_i for p = (1/2, 1/4, 1/4) with the embedding of step 3, and compute f(x_i, z) for each strategy. Then use bilinearity to write log p_i(t) - log p_i(0) in terms of the time integral Z(t) of z, and read what the paper adds about this reduction.",
      expectedOutcome:
        "z = r(1/4, 0) and f(x_i, z) = (0, 1/4, -1/4), matching Ap: the population acts on every type only through one point of the plane. Integrating gives log p_i(t) - log p_i(0) = f(x_i, Z(t)), so the 2-D point Z(t) determines all frequencies. The paper shows that the continuous replicator equation reduces to a Hamiltonian system of coupled oscillators with Poincaré recurrence, with exact, finite-dimensional closure for finite-rank games and optimal approximation otherwise.",
      hint: "(Ap)_i = sum_j p_j f(x_i, x_j) = f(x_i, sum_j p_j x_j) because f is linear in its second argument.",
      conceptsExplored: ["math-disc-game-latent-embedding","adaptive-systems-exact-oscillator-population-reduction"],
    },
  ],
};
