/**
 * Kemeny Constant -- mathematics concept (September-2026 arXiv, Algebra wing).
 *
 * Source: arXiv:2609.17481 (2026).
 *
 * @module departments/mathematics/concepts/kemeny-constant
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 52 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const kemenyConstant: RosettaConcept = {
  id: "math-kemeny-constant",
  name: "Kemeny Constant",
  domain: 'mathematics',
  description:
    "For an irreducible Markov chain with stationary distribution pi, let m(i,j) be the expected number of steps to first reach j from i, with m(i,i) = 0. Kemeny's constant is K = sum over j of pi(j) m(i,j): the expected time to reach a target drawn from pi. Remarkably (Kemeny and Snell, 1960), K does not depend on the start i, so it is one global number for the chain. Spectrally, K is the sum of 1/(1 - lambda) over the eigenvalues lambda of the transition matrix other than 1, so eigenvalues near 1, the signature of bottlenecks, inflate it. The cited paper bounds K for a finite connected weighted graph using degree-weighted compressions of the normalized adjacency matrix, pinching inequalities, and eigenvalue interlacing (arXiv 2609.17481, 2026); applied to proper color partitions the method yields a sharp lower bound on Kemeny's constant in terms of the chromatic number K(G) ≥ n − 2 + 1/χ(G), which extends a bipartite bound of Ciardo, Dahl, and Kirkland (2022). Distinct from Perron-Frobenius centrality, which scores each node by the dominant eigenvector of a non-negative matrix, Kemeny's constant is a single hitting-time number for the whole chain.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, build the walk matrix P = A / A.sum(axis=1, keepdims=True) and compute Kemeny's constant two ways: spectrally, as the sum of 1 / (1 - lam) over the eigenvalues from numpy.linalg.eigvals(P) other than 1, and from hitting times, by deleting row and column j of I - P, solving against a vector of ones with numpy.linalg.solve, and weighting by the stationary vector deg / deg.sum(). On the 5-cycle both routes return 4.0.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the symmetric normalized adjacency N = D^(-1/2) A D^(-1/2) in an Eigen::MatrixXd; it shares its eigenvalues with the walk matrix, so Eigen::SelfAdjointEigenSolver returns them real and sorted. Dropping the largest, which is 1, the program sums 1.0 / (1.0 - lambda). A partition is a std::vector of class labels from which a small quotient matrix is built; printing its eigenvalues beside the full spectrum shows interlacing.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "Common Lisp's exact rationals let the constant print as a fraction. The walk is a list of rows of ratios such as 1/2; the hitting-time equations m(i,j) = 1 + sum over k of p(i,k) m(k,j) are solved by Gaussian elimination written with mapcar and reduce, then weighted by the stationary vector. The program returns 4/3 for the triangle and 3/2 for the three-vertex path from every starting vertex, showing start-independence exactly.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-perron-frobenius-centrality",
      description: "The stationary distribution that weights the targets is the Perron vector of the transition matrix, the dominant-eigenvector object that centrality reads node by node; Kemeny's constant is then built from all the remaining eigenvalues.",
    },
    {
      type: "cross-reference",
      targetId: "math-effective-resistance-laplacian",
      description: "On a graph with m edges the commute time between two vertices is 2m times their effective resistance, so Kemeny's constant equals the sum over unordered vertex pairs of degree product times resistance, divided by 2m.",
    },
    {
      type: "cross-reference",
      targetId: "math-perfect-colorings-equitable-partitions",
      description: "Compressing the walk matrix along a vertex partition gives a small quotient matrix whose eigenvalues interlace the full spectrum; when the partition is equitable they are exact eigenvalues of the full matrix.",
    },
    {
      type: "analogy",
      targetId: "math-discrete-nodal-domains",
      description: "Both turn a vertex partition into spectral information: nodal domains split vertices by an eigenvector's signs to bound its eigenvalue, while here any chosen partition compresses the matrix and interlacing bounds a hitting-time invariant.",
    },
    {
      type: "cross-reference",
      targetId: "math-markov-chain-tree-theorem",
      description: "Kemeny's constant combines a Markov chain's stationary distribution with its expected hitting times and has a spectral formula in the transition matrix's eigenvalues; the Markov chain tree theorem writes both ingredients as sums over weighted spanning trees and forests.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
