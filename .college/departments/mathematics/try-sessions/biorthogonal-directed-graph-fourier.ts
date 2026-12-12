/**
 * Biorthogonal Directed Graph Fourier try-session (arXiv 18-month scan 3 2025-2026).
 *
 * @module departments/mathematics/try-sessions/biorthogonal-directed-graph-fourier
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const biorthogonalDirectedGraphFourierSession: TrySessionDefinition = {
  id: "math-biorthogonal-directed-graph-fourier-first-steps",
  title: "Directed Graph Fourier: Pairing Left and Right Eigenvectors",
  description:
    "Start from a directed cycle where the ordinary discrete Fourier transform still works, break normality with an unequal two-way edge, and see how biorthogonal left and right eigenvectors restore exact analysis and synthesis while condition numbers decide stability.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the directed 3-cycle 1 -> 2 -> 3 -> 1 with A[i][j] = 1 when there is an edge from i to j, so A = [[0,1,0],[0,0,1],[1,0,0]]. Check whether A is symmetric and whether A A^T = A^T A. Then verify that v_k = (1, w^k, w^(2k)) with w = e^(2 pi i/3) is an eigenvector for k = 0, 1, 2.",
      expectedOutcome:
        "A is not symmetric, yet A A^T = A^T A = I, so A is normal. (A v_k)_i is the next entry of v_k, which gives eigenvalue w^k: the eigenvalues are 1, w and w^2, and the eigenvectors are the discrete Fourier vectors, mutually orthogonal under the Hermitian inner product. Scaled by 1/sqrt(3) they form a unitary matrix with condition number 1.",
      hint: "A is a permutation matrix, so A^T is its inverse. To test orthogonality, sum w^((j-l)k) over k = 0, 1, 2.",
      conceptsExplored: ["math-biorthogonal-directed-graph-fourier","math-cayley-graph-fourier-embedding"],
    },
    {
      instruction:
        "Now join two vertices by unequal edges: 1 -> 2 with weight 1 and 2 -> 1 with weight 1/4, so A = [[0,1],[1/4,0]]. Compute A A^T and A^T A, the eigenvalues, the right eigenvectors (A v = lambda v) and the left eigenvectors (w^T A = lambda w^T). Find the angle between the two right eigenvectors and all four inner products w_i . v_j.",
      expectedOutcome:
        "A A^T = diag(1, 1/16) while A^T A = diag(1/16, 1), so A is non-normal. The eigenvalues are 1/2 and -1/2 with right eigenvectors v1 = (1, 1/2) and v2 = (1, -1/2); their cosine is (3/4)/(5/4) = 3/5, an angle of about 53 degrees instead of 90. The left eigenvectors w1 = (1/2, 1) and w2 = (1/2, -1) give w1 . v1 = w2 . v2 = 1 and w1 . v2 = w2 . v1 = 0: the biorthogonal pairing.",
      hint: "Put v1 and v2 as the columns of V; the rows of V^(-1) are left eigenvectors already scaled so that V^(-1) V = I.",
      conceptsExplored: ["math-biorthogonal-directed-graph-fourier"],
    },
    {
      instruction:
        "Use the pair as a transform: analysis x_hat = (w1 . x, w2 . x), synthesis x = x_hat_1 v1 + x_hat_2 v2. Transform x = (0, 1) and x = (2, 0) and compare ||x_hat|| with ||x||. Compute cond(V) for V = [[1,1],[1/2,-1/2]] from the eigenvalues of V^T V, and Henrici's departure from normality sqrt(||A||_F^2 - sum of |lambda_i|^2).",
      expectedOutcome:
        "x = (0, 1) gives x_hat = (1, -1), and synthesis returns (0, 1) exactly, with ||x_hat||/||x|| = sqrt(2); x = (2, 0) gives x_hat = (1, 1), a ratio of 1/sqrt(2), so Parseval fails. V^T V = [[5/4, 3/4],[3/4, 5/4]] has eigenvalues 2 and 1/2, the singular values are sqrt(2) and 1/sqrt(2), and cond(V) = 2, exactly the spread between the two ratios. The departure from normality is sqrt(17/16 - 1/2) = 3/4, while the directed 3-cycle scores 0.",
      hint: "||V^(-1) x||/||x|| ranges from 1/sigma_max(V) to 1/sigma_min(V); for an orthonormal basis both ends equal 1. Henrici's measure is zero exactly for normal matrices.",
      conceptsExplored: ["math-biorthogonal-directed-graph-fourier"],
    },
    {
      instruction:
        "Build the ideal filter that keeps the lambda = 1/2 mode and removes the other: P1 = v1 w1^T. Compare it with the Lagrange form (A - (-1/2) I)/(1/2 - (-1/2)), check that P1^2 = P1, and compute its operator norm as ||v1|| ||w1||.",
      expectedOutcome:
        "Both give P1 = [[1/2, 1],[1/4, 1/2]], an idempotent spectral projector that is not symmetric, so it projects obliquely. Its norm is (sqrt(5)/2)(sqrt(5)/2) = 5/4, greater than 1: the ideal filter amplifies some signals, which an orthogonal projector of norm 1 never does. Any filter is h(A) = h(1/2) P1 + h(-1/2) P2 with P2 = v2 w2^T and P1 + P2 = I.",
      hint: "A rank-one matrix u v^T has operator norm ||u|| ||v||. With distinct eigenvalues the Lagrange polynomial in A is the spectral projector.",
      conceptsExplored: ["math-biorthogonal-directed-graph-fourier","math-polynomial-spectral-projectors"],
    },
    {
      instruction:
        "Call a signal bandlimited to the first mode when x = c v1 for an unknown c. Recover it from a single vertex sample, once from x_1 and once from x_2. If the sample carries an error e, how large is the error in the reconstructed signal in each case?",
      expectedOutcome:
        "From x_1 = c the error in c is e and the signal error is e ||v1|| = (sqrt(5)/2) e, about 1.118 e. From x_2 = c/2 the error in c is 2e and the signal error is sqrt(5) e, about 2.236 e. Both samples reconstruct exactly without noise, but the noise amplification depends on the sampled rows of V, the conditioning that governs sampling of bandlimited signals in general.",
      hint: "Reconstruction solves V_(S,K) c = x_S for the sampled rows S and kept columns K; small singular values of that submatrix amplify noise.",
      conceptsExplored: ["math-biorthogonal-directed-graph-fourier"],
    },
    {
      instruction:
        "Shrink the return weight t in A = [[0,1],[t,0]]. Show that the eigenvalues are +-sqrt(t), the right eigenvectors are (1, +-sqrt(t)), cond(V) = 1/sqrt(t) and the departure from normality is 1 - t for 0 < t < 1. Evaluate at t = 1/100, then set t = 0.",
      expectedOutcome:
        "At t = 1/100 the eigenvalues are +-0.1, the right eigenvectors have cosine (1 - t)/(1 + t) = 0.99/1.01, about 0.98, cond(V) = 10 and the departure is 0.99; the left eigenvectors, the rows of V^(-1) = [[1/2, 5],[1/2, -5]], have grown long to stay biorthogonal. At t = 0, A = [[0,1],[0,0]] has the double eigenvalue 0 with a single eigenvector, so it is not diagonalizable and the transform no longer exists, which is why the exact identities assume diagonalizability.",
      hint: "V^T V = [[1+t, 1-t],[1-t, 1+t]] has eigenvalues 2 and 2t. A Jordan block is the limit of matrices whose eigenvectors merge.",
      conceptsExplored: ["math-biorthogonal-directed-graph-fourier"],
    },
    {
      instruction:
        "Switch to the random-walk operator P = D_out^(-1) A. On the directed 3-cycle, find the stationary distribution pi (the left eigenvector for lambda = 1), test detailed balance pi_i P_ij = pi_j P_ji, and list the decay rates Re(1 - lambda) of the modes of L_rw = I - P. Then row-normalize the weighted 2-cycle and inspect P. Relate both to the cited papers.",
      expectedOutcome:
        "On the 3-cycle P = A and pi = (1/3, 1/3, 1/3) pairs with the right eigenvector (1, 1, 1) at inner product 1; detailed balance fails (pi_1 P_12 = 1/3 but pi_2 P_21 = 0), yet P is normal and perfectly conditioned. The decay rates are 0, 3/2 and 3/2, the diffusion-consistent frequency ordering proposed in arXiv 2512.21770, whose simulations find that asymmetry alone does not dictate instability. Row-normalizing [[0,1],[1/4,0]] gives P = [[0,1],[1,0]], symmetric, so the choice of operator changes the conditioning. arXiv 2512.12226 proves exact synthesis/analysis identities under diagonalizability, sampling-and-reconstruction guarantees for BGFT-bandlimited signals and perturbation/stability bounds for non-normal directed graphs.",
      hint: "Every out-degree on a cycle is 1. Under continuous diffusion dx/dt = -L_rw x, a mode with eigenvalue lambda of P decays like exp(-Re(1 - lambda) t).",
      conceptsExplored: ["math-biorthogonal-directed-graph-fourier","math-markov-chain-tree-theorem"],
    },
  ],
};
