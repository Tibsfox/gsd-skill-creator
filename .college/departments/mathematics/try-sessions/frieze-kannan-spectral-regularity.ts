/**
 * Frieze-Kannan Spectral Regularity try-session (September-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/frieze-kannan-spectral-regularity
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const friezeKannanSpectralRegularitySession: TrySessionDefinition = {
  id: "math-frieze-kannan-spectral-regularity-first-steps",
  title: "Structure Plus Quasi-Randomness: A Spectral Regularity Lemma by Hand",
  description:
    "Split two small graphs and one small tensor into rank-one structure plus a remainder, and watch low discrepancy and a spectral gap succeed or fail together.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the 4-cycle with sides {1, 2} and {3, 4}: every vertex of one side is joined to both vertices of the other. Write its 4x4 adjacency matrix A, compute the density p as the sum of the entries divided by 16, and find the eigenvalues of A.",
      expectedOutcome:
        "The entries sum to 8, so p = 1/2. The eigenvalues are 2, 0, 0, -2: the all-ones vector gives 2 and the vector s = (1, 1, -1, -1) gives -2.",
      hint: "A has rank 2, so two eigenvalues are 0; check A s = -2 s directly.",
      conceptsExplored: ["math-frieze-kannan-spectral-regularity"],
    },
    {
      instruction:
        "Measure discrepancy. For vertex subsets S and T count the ordered pairs (i, j) with i in S, j in T and A_ij = 1, and compare with the prediction p |S| |T|. Do this for S = T = {1, 2}. Then remove the density part: find the eigenvalues of E = A - p J, with J the all-ones matrix.",
      expectedOutcome:
        "There are 0 such pairs against a prediction of 2, a deviation of 2, one eighth of all 16 ordered pairs. E has eigenvalues 0, 0, 0, -2, so its largest absolute eigenvalue is 2 = n/2. The 4-cycle has high discrepancy and no spectral gap: the two properties fail together.",
      hint: "p J has eigenvalue 2 on the all-ones vector and 0 on everything orthogonal to it, so subtracting it removes only the top eigenvalue of A.",
      conceptsExplored: ["math-frieze-kannan-spectral-regularity","math-combinatorial-discrepancy"],
    },
    {
      instruction:
        "Capture the structure with a second rank-one term. Verify entry by entry that A = (1/2) J - (1/2) s s^T with s = (1, 1, -1, -1).",
      expectedOutcome:
        "Entries inside a side give 1/2 - 1/2 = 0 and entries across the sides give 1/2 + 1/2 = 1, so the identity holds: two rank-one terms describe the graph exactly and the remainder is zero. The second term encodes the bipartition.",
      hint: "s_i s_j is +1 when i and j lie on the same side and -1 otherwise.",
      conceptsExplored: ["math-frieze-kannan-spectral-regularity"],
    },
    {
      instruction:
        "Contrast with the complete graph on 4 vertices (no loops). Compute p, the eigenvalues of E = A - p J, and the deviation for S = {1, 2}, T = {3, 4}. Compare the deviation with the bound (largest absolute eigenvalue of E) times sqrt(|S| |T|).",
      expectedOutcome:
        "p = 12/16 = 3/4 and E = J/4 - I has eigenvalues 0, -1, -1, -1, so its largest absolute eigenvalue is 1. The count is 4 against a prediction of 3, a deviation of 1, within the bound 1 x sqrt(4) = 2. One rank-one term suffices here: a small remainder eigenvalue forces low discrepancy.",
      hint: "For indicator vectors, the deviation 1_S^T E 1_T is at most the spectral norm of E times the vector lengths sqrt(|S|) and sqrt(|T|).",
      conceptsExplored: ["math-frieze-kannan-spectral-regularity"],
    },
    {
      instruction:
        "Show that the number of structured terms is bounded independently of n. Let A be any n x n matrix with entries between -1 and 1 and singular values sigma_1 >= sigma_2 >= .... Use the fact that the squared singular values sum to the sum of the squared entries to bound how many satisfy sigma_i >= eps n. Evaluate the bound for eps = 1/10, and bound the deviation the remainder can cause when n = 100.",
      expectedOutcome:
        "The squared entries sum to at most n^2, so at most 1/eps^2 singular values reach eps n: at most 100 terms for eps = 1/10, whatever n is. The remainder has spectral norm below eps n = 10, so for any S and T its deviation is at most 10 sqrt(|S| |T|), which is at most 1000 of the 10000 ordered pairs.",
      hint: "If m singular values are at least eps n, then m eps^2 n^2 <= n^2.",
      conceptsExplored: ["math-frieze-kannan-spectral-regularity"],
    },
    {
      instruction:
        "Move to a tensor, where no singular value decomposition exists. On the index set {0, 1} let T_ijk = 1 when i + j + k is even and 0 otherwise, and define the top eigenvalue variationally as the largest value of |sum T_ijk x_i y_j z_k| over unit vectors x, y, z. Write T using the vectors e = (1, 1) and s = (1, -1), then find the top eigenvalue of T and of the remainder T - p J, where J is the all-ones tensor.",
      expectedOutcome:
        "T = (1/2) e⊗e⊗e + (1/2) s⊗s⊗s. With the unit vectors u = e/sqrt(2) and v = s/sqrt(2) this is sqrt(2) u⊗u⊗u + sqrt(2) v⊗v⊗v, so the top eigenvalue is sqrt(2), about 1.414, attained at x = y = z = u. The density is p = 4/8 = 1/2 and p J is the first term, so the remainder is (1/2) s⊗s⊗s, whose top eigenvalue is also sqrt(2). This parity tensor is not quasi-random, and a second rank-one term captures it exactly.",
      hint: "s_i s_j s_k = (-1)^(i+j+k), so (1 + s_i s_j s_k)/2 equals 1 exactly when i + j + k is even. In coordinates along the orthonormal pair u, v the form is sqrt(2)(a1 a2 a3 + b1 b2 b3), which is at most sqrt(2) on unit vectors.",
      conceptsExplored: ["math-frieze-kannan-spectral-regularity"],
    },
    {
      instruction:
        "Connect to the paper. Steps 2 and 4 showed the easy direction for matrices: a small remainder eigenvalue forces low discrepancy. Read the abstract of arXiv 2609.37912 and state what it proves about the two properties, for which objects, and where a decomposition like those of steps 3, 5 and 6 enters.",
      expectedOutcome:
        "The paper shows that low discrepancy is equivalent to spectral gap for directed k-uniform hypergraphs, recovering a theorem of Lenz and Mubayi for undirected hypergraphs with a considerably shorter proof. At the heart of its argument is a Frieze-Kannan type spectral regularity lemma, based on the variational notion of hypergraph eigenvalues by Friedman-Wigderson, which decomposes any tensor into a bounded number of rank-one tensors plus a quasi-random tensor with small top eigenvalue; it is proved for complex-valued, not necessarily symmetric tensors.",
      hint: "The count in step 5 relied on the singular value decomposition, which tensors lack; the abstract also mentions a Szemeredi-type variant and Cayley-type hypergraphs over finite abelian groups.",
      conceptsExplored: ["math-frieze-kannan-spectral-regularity","math-cayley-graph-fourier-embedding"],
    },
  ],
};
