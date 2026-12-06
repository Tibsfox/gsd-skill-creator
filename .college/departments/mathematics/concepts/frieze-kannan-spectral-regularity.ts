/**
 * Frieze-Kannan Spectral Regularity -- mathematics concept (September-2026 arXiv, Algebra wing).
 *
 * Source: arXiv:2609.37912 (2026).
 *
 * @module departments/mathematics/concepts/frieze-kannan-spectral-regularity
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 58 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const friezeKannanSpectralRegularity: RosettaConcept = {
  id: "math-frieze-kannan-spectral-regularity",
  name: "Frieze-Kannan Spectral Regularity",
  domain: 'mathematics',
  description:
    "A k-uniform hypergraph, or more generally a k-way array (tensor), has low discrepancy when the number of edges across any k vertex subsets is close to what its density predicts. It has a spectral gap when its top eigenvalue is small once the density part is removed; tensors lack an eigendecomposition, so the top eigenvalue is defined variationally, as the largest value of the multilinear form on unit vectors. A regularity lemma of Frieze-Kannan type splits every tensor into a bounded number of rank-one tensors (structure) plus a quasi-random remainder with small top eigenvalue. Hiep Han shows that low discrepancy is equivalent to spectral gap for directed k-uniform hypergraphs, which for undirected hypergraphs recovers a theorem of Lenz and Mubayi with a considerably shorter proof (arXiv 2609.37912, 2026). At the heart of the argument is such a lemma, based on the variational notion of hypergraph eigenvalues by Friedman-Wigderson and proved for complex-valued, not necessarily symmetric tensors. Distinct from combinatorial discrepancy, which measures how evenly a family of sets can be two-coloured: this concept is the quasi-randomness meaning of discrepancy, its equivalence with a spectral gap, and the decomposition behind it.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "For a matrix, np.linalg.svd gives the lemma directly: keep the singular triples with sigma at least eps*n as rank-one terms and confirm with np.linalg.norm(E, 2) that the remainder has spectral norm below eps*n. A k-way array has no SVD, so a short loop of alternating power iterations written with np.einsum gives a lower estimate of the variational top eigenvalue and peels off one rank-one tensor at a time.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores an order-k tensor as one flat std::vector of std::complex values with index strides, and a function template over k contracts it against k - 1 unit vectors to run alternating power iteration. Each round subtracts the rank-one term it found in place and stops when the estimated top eigenvalue falls below the threshold; for k = 2 Eigen::JacobiSVD supplies exact singular values to test the loop against.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "(decompose tensor eps) returns (list structured-terms remainder), each term an s-expression (sigma u1 ... uk), so the lemma's output is data a program can inspect. A recursive peel function conses the best rank-one term found onto the result and recurs on the difference until the estimate drops below the threshold. A tensor is a nested list, so one definition serves order 2 and order k, and discrepancy is a fold over indicator vectors.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-combinatorial-discrepancy",
      description: "Combinatorial discrepancy asks how evenly a two-colouring can split every set of a family, whereas discrepancy here compares edge counts across vertex subsets with the density prediction; both bound a worst-case imbalance over sets.",
    },
    {
      type: "dependency",
      targetId: "math-perron-frobenius-centrality",
      description: "For a regular graph the Perron-Frobenius eigenpair of the adjacency matrix supplies exactly the density term, the first rank-one piece of the decomposition, and the spectral gap measures what remains after removing it.",
    },
    {
      type: "cross-reference",
      targetId: "math-cayley-graph-fourier-embedding",
      description: "On a Cayley graph of a finite abelian group the characters are the eigenvectors, so the structured rank-one terms are read off the large Fourier coefficients of the connection set; the paper also briefly discusses the regularization of Cayley-type hypergraphs over finite abelian groups.",
    },
    {
      type: "cross-reference",
      targetId: "math-trickle-down-spectral-gap",
      description: "Trickle-down bounds only the second-largest eigenvalue of link graphs, a one-sided gap, whereas low discrepancy needs a two-sided gap: the 4-cycle has second-largest walk eigenvalue 0 yet large discrepancy, because of its eigenvalue -1.",
    },
    {
      type: "cross-reference",
      targetId: "math-permutons-permutation-limits",
      description: "Frieze-Kannan regularity separates every tensor into structure and a quasi-random remainder with small top eigenvalue, whereas permutons and permutation limits describe the limit of a sequence of permutations of growing size as a probability measure on the unit square.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
