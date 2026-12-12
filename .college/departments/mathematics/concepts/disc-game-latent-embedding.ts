/**
 * Disc Game Latent Embedding -- mathematics concept (arXiv 18-month scan 3 2025-2026, Algebra wing).
 *
 * Source: arXiv:2511.19346 (2025).
 *
 * @module departments/mathematics/concepts/disc-game-latent-embedding
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 90 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const discGameLatentEmbedding: RosettaConcept = {
  id: "math-disc-game-latent-embedding",
  name: "Disc Game Latent Embedding",
  domain: 'mathematics',
  description:
    "A symmetric zero-sum game between two players drawn from one population has a payout f(x, y) with f(y, x) = -f(x, y); over finitely many types it is a skew-symmetric matrix. The disc game is the simplest such game: each agent is a point in the plane and x beats y by the signed area x1*y2 - x2*y1, so advantage is cyclic, as in rock-paper-scissors. A real skew-symmetric matrix has purely imaginary eigenvalues, the nonzero ones in pairs plus or minus i*w, and its real spectral decomposition writes it as a sum of disc games, one per pair, weighted by w. In disc coordinates the gradient of x's payout against y depends only on y. The paper derives this representation axiomatically from exactly that property (arXiv 2511.19346, 2025) and shows that the continuous replicator equation reduces to a Hamiltonian system of coupled oscillators that exhibit Poincaré recurrence, with exact, finite-dimensional closure when the underlying game is finite-rank and optimal approximation otherwise. Distinct from proximal regret and correlated equilibria, which say where time-averaged play ends up, this concept supplies coordinates in which selection and learning dynamics become explicit oscillators.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy a finite symmetric zero-sum game is a payoff array A with A + A.T equal to zero. scipy.linalg.schur(A, output='real') returns an orthogonal Q and a block-diagonal T whose 2-by-2 blocks [[0, w], [-w, 0]] are the disc games; paired columns of Q scaled by sqrt(w) give each type's latent coordinates, and scipy.integrate.solve_ivp runs the replicator equation to draw its recurrent orbits.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the payoff matrix is an Eigen::MatrixXd checked for A.transpose() == -A within a tolerance; Eigen::RealSchur exposes the 2-by-2 rotation blocks, each a disc game with weight w. Latent coordinates sit in a std::vector of Eigen::Vector2d, one per disc, so a payout is a sum of 2-D cross products, and a fixed-step Runge-Kutta loop integrates the replicator flow on the frequency vector.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp an agent is a list of coordinate pairs, one per disc game, and the payout is (reduce #'+ (mapcar #'disc-payout xs ys)), where disc-payout returns (- (* x1 y2) (* x2 y1)). A property test asserts antisymmetry, (= (payout a b) (- (payout b a))), on random agents, and a closure-based stepper advances the replicator equation on a frequency alist while tracking the product of frequencies.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-proximal-regret-correlated-equilibria",
      description: "Proximal regret identifies the equilibrium class that time-averaged no-regret play reaches; the disc-game embedding instead follows the trajectory itself, showing replicator play in a zero-sum game orbiting rather than settling.",
    },
    {
      type: "dependency",
      targetId: "math-polynomial-spectral-projectors",
      description: "Each disc plane lies in the range of the summed spectral projectors for a conjugate eigenvalue pair plus or minus i*w of the skew-symmetric payoff matrix, where the game acts as w times a quarter-turn.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-exact-oscillator-population-reduction",
      description: "Both reduce the dynamics of a large population exactly to a few ordinary differential equations: here a rank-2k game closes in 2k latent coordinates, there identical coupled oscillators close in a few collective variables.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-equilibrium-guarantees-versus-learning-dynamics",
      description: "Rock-paper-scissors in disc coordinates is the textbook case of that gap: the uniform mix is an equilibrium, yet replicator dynamics circle it forever on closed orbits instead of converging to it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
