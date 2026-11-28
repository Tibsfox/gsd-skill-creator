/**
 * Finsler Directed Data Embedding try-session (September-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/finsler-directed-data-embedding
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const finslerDirectedDataEmbeddingSession: TrySessionDefinition = {
  id: "math-finsler-directed-data-embedding-first-steps",
  title: "Finsler Embedding: Splitting a Directed Kernel into Geometry and Drift",
  description:
    "Start from a one-dimensional distance that is cheaper downstream than upstream, split the distance and its kernel into symmetric and antisymmetric parts by hand, and watch the two parts act as a second-order and a first-order operator.",
  estimatedMinutes: 23,
  prerequisites: [],
  steps: [
    {
      instruction:
        "On the real line let the cost of a displacement v be F(v) = |v| - 0.5 v, so moving in the positive direction (downstream) is cheap and moving in the negative direction (upstream) is dear. Define d(x, y) = F(y - x). Compute d(0, 1) and d(1, 0), then their average and half their difference (d(0, 1) - d(1, 0)) / 2.",
      expectedOutcome:
        "d(0, 1) = 0.5 and d(1, 0) = 1.5, so the distance is asymmetric. The average is 1, the ordinary distance, and half the difference is -0.5, which is minus the drift strength 0.5 times the displacement 1.",
      hint: "F(1) = 1 - 0.5 and F(-1) = 1 + 0.5. This F is a Randers norm: a symmetric norm plus a linear term whose coefficient has size below one.",
      conceptsExplored: ["math-finsler-directed-data-embedding"],
    },
    {
      instruction:
        "Take the three points 0, 1, 2 and write the 3 by 3 matrix D with D[i][j] = d(x_i, x_j). Split it as D = Dsym + Danti with Dsym = (D + D^T) / 2 and Danti = (D - D^T) / 2. Check the triangle inequality for d(0, 2) against d(0, 1) + d(1, 2), and say what would go wrong if the coefficient 0.5 were replaced by 1.",
      expectedOutcome:
        "D has rows (0, 0.5, 1), (1.5, 0, 0.5), (3, 1.5, 0). Dsym has rows (0, 1, 2), (1, 0, 1), (2, 1, 0), the Euclidean distances, and Danti has rows (0, -0.5, -1), (0.5, 0, -0.5), (1, 0.5, 0), which is -0.5 (x_j - x_i). The triangle inequality holds with equality, 1 = 0.5 + 0.5. With coefficient 1 downstream travel would cost 0, so distinct points would sit at distance zero.",
      hint: "Symmetrising a directed data set keeps only Dsym; everything about direction is in Danti.",
      conceptsExplored: ["math-finsler-directed-data-embedding","math-geometric-graph-manifold-recovery"],
    },
    {
      instruction:
        "Turn distance into similarity with a Gaussian kernel of bandwidth 1: K[i][j] = exp(-d(x_i, x_j)^2). For the points 0 and 1 compute K[0][1] and K[1][0], then the symmetric part (K[0][1] + K[1][0]) / 2 and the antisymmetric part (K[0][1] - K[1][0]) / 2.",
      expectedOutcome:
        "K[0][1] = exp(-0.25) = 0.7788 and K[1][0] = exp(-2.25) = 0.1054. The symmetric part is 0.4421 and the antisymmetric part is 0.3367 for the pair taken downstream, and -0.3367 taken upstream. The antisymmetric entry is positive in the cheap direction, so its sign points downstream.",
      hint: "0.5^2 = 0.25 and 1.5^2 = 2.25. The Gaussian kernel is a textbook choice made for illustration; any decreasing function of the distance splits the same way.",
      conceptsExplored: ["math-finsler-directed-data-embedding"],
    },
    {
      instruction:
        "Picture the whole integer lattice with the same kernel and keep only nearest neighbours: node i has weight 0.7788 to node i+1 and 0.1054 to node i-1. The antisymmetric part then acts on a function f by (A f)(i) = 0.3367 (f(i+1) - f(i-1)). Evaluate it for f = 1, f(x) = x and f(x) = x^2.",
      expectedOutcome:
        "A f = 0 for the constant, 0.6734 for f(x) = x, and 1.3468 i for f(x) = x^2, which is 0.6734 times the derivative 2i. In each case A f = 0.6734 f'(i): the antisymmetric part is a centred difference, a first-order derivative taken along the downstream direction.",
      hint: "(i+1)^2 - (i-1)^2 = 4i. An antisymmetric translation-invariant stencil pairs f(i+m) with -f(i-m). This needs an interior node; the end rows of a short path have no such pairing.",
      conceptsExplored: ["math-finsler-directed-data-embedding","math-perron-frobenius-flow-semigroup"],
    },
    {
      instruction:
        "Treat the symmetric part the same way after subtracting its row sum, as a graph Laplacian does: (L f)(i) = 0.4421 (f(i+1) + f(i-1) - 2 f(i)). Evaluate it for f = 1, f(x) = x and f(x) = x^2.",
      expectedOutcome:
        "L f = 0 for the constant and for f(x) = x, and 0.8842 for f(x) = x^2, which is 0.4421 times the second derivative 2. The symmetric part sees no direction and acts as a second difference, a discrete Laplacian. Geometry sits in the even part of the kernel and direction in the odd part.",
      hint: "(i+1)^2 + (i-1)^2 - 2 i^2 = 2.",
      conceptsExplored: ["math-finsler-directed-data-embedding","data-science-density-evolution"],
    },
    {
      instruction:
        "In a few lines of code place 60 equally spaced points on a circle at angles theta_i. For each ordered pair let delta be the counter-clockwise angle from i to j, in [0, 2 pi), and set d(i, j) = min(0.5 delta, 1.5 (2 pi - delta)), the cheaper of the two ways round. Build K = exp(-d^2 / 0.05), split it into S = (K + K^T) / 2 and A = (K - K^T) / 2, find the three leading eigenvectors of S, and apply A to the vector cos(theta).",
      expectedOutcome:
        "S is a symmetric circulant matrix: its top eigenvector is constant and the next two span cos(theta) and sin(theta), so plotting them against each other draws a circle and the manifold is recovered from the symmetric part. A applied to cos(theta) is a positive multiple of -sin(theta), so A acts as c d/dtheta with c positive, which exposes the counter-clockwise drift.",
      hint: "numpy.linalg.eigh returns eigenvalues in ascending order, so take the last three columns. Counter-clockwise is the cheaper way round up to three quarters of the loop.",
      conceptsExplored: ["math-finsler-directed-data-embedding","math-geometric-graph-manifold-recovery"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2609.37649 against your experiment. Which of your observations does it turn into a theorem, in what limit, and what does it add for Randers metrics?",
      expectedOutcome:
        "The paper models directed data as sampled from a Finsler manifold and shows, through a moment expansion of the kernel operator, that as the bandwidth of the kernel vanishes the symmetric part converges to a weighted Laplacian, recovering diffusion maps in the Riemannian case, while the antisymmetric part converges to a first-order transport operator that encodes the directionality. It proves that the graph operators built from finitely many samples converge uniformly and almost surely to these limits, and for Randers metrics the vector field is explicit and yields an embedding algorithm recovering both the manifold structure, from the spectrum of the symmetric part, and the underlying drift.",
      hint: "Steps 4 and 5 are lattice toys for the two limits and step 6 imitates the idea on a ring; the kernel, normalisation and algorithm of the paper itself are not reproduced here.",
      conceptsExplored: ["math-finsler-directed-data-embedding","math-geometric-graph-manifold-recovery"],
    },
  ],
};
