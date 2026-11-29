/**
 * Generalized Spectrum Graph Determination -- mathematics concept (October-2026 arXiv, Algebra wing).
 *
 * Source: arXiv:2610.11047 (2026).
 *
 * @module departments/mathematics/concepts/generalized-spectrum-graph-determination
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 69 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const generalizedSpectrumGraphDetermination: RosettaConcept = {
  id: "math-generalized-spectrum-graph-determination",
  name: "Generalized Spectrum Graph Determination",
  domain: 'mathematics',
  description:
    "The spectrum of a graph is the multiset of eigenvalues of its adjacency matrix. Non-isomorphic graphs can share it; such graphs are cospectral. The generalized spectrum is the spectrum together with the complement's spectrum, and a graph is determined by its generalized spectrum when every graph sharing both spectra is isomorphic to it. Two graphs share a generalized spectrum exactly when an orthogonal matrix fixing the all-ones vector conjugates one adjacency matrix into the other (Johnson and Newman). Haemers' conjecture for the generalized spectrum asserts that almost all graphs are determined this way, which makes the pair of spectra a nearly complete isomorphism invariant. The source proves the conjecture by showing that the random graph G(n,1/2) is determined by its generalized spectrum with probability tending to one (arXiv 2610.11047, 2026), using among other tools a local theory of the denominators of the rational orthogonal matrices that relate generalized cospectral graphs. Distinct from perfect colorings, which read some exact adjacency eigenvalues off a vertex partition through its quotient matrix: this concept asks whether the spectrum together with the complement's fixes the graph up to isomorphism.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, networkx builds a graph and its complement (nx.complement), and sympy's Matrix(A).charpoly() returns the characteristic polynomial with exact integer coefficients; floating-point eigenvalues from numpy.linalg.eigvalsh suggest equality but cannot certify it. A short program forms the pair (charpoly of G, charpoly of the complement) for two graphs and reports them generalized cospectral when both polynomials match.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the adjacency matrix A as a std::vector of long long rows and forms the complement as J - I - A. Repeated integer matrix multiplication gives the traces of A^k for k = 1..n, the closed-walk counts, which by Newton's identities fix the spectrum exactly with no floating point. A program compares these trace vectors for A and for the complement and declares two graphs generalized cospectral when both vectors agree.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a graph is a list-of-lists adjacency matrix, and because Common Lisp integers have arbitrary precision the characteristic polynomial is a list of exact coefficients that cannot overflow. (gen-spectrum a) conses (charpoly a) onto (charpoly (complement-matrix a)), and two graphs are generalized cospectral exactly when (equal (gen-spectrum g) (gen-spectrum h)) returns T, a structural comparison of two nested lists.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-perfect-colorings-equitable-partitions",
      description: "An equitable partition reads some exact adjacency eigenvalues off a vertex partition through its quotient matrix, from structure to spectrum; this concept asks the inverse, whether the two spectra fix the graph up to isomorphism.",
    },
    {
      type: "dependency",
      targetId: "math-polynomial-spectral-projectors",
      description: "The complement's spectrum is fixed by the graph's spectrum together with the lengths of the projections of the all-ones vector onto each eigenspace, and those projections are what the spectral projectors compute.",
    },
    {
      type: "cross-reference",
      targetId: "math-marchenko-pastur-law",
      description: "Both concern spectra of random matrices: Marchenko-Pastur describes the empirical spectral distribution of a sample covariance matrix, while here two exact spectra fix the random graph G(n,1/2) up to isomorphism with probability tending to one.",
    },
    {
      type: "analogy",
      targetId: "math-metric-dimension-entropy-bound",
      description: "A resolving set tells every vertex apart by its vector of distances to landmark vertices; the generalized spectrum plays the same identifying role one level up, telling whole graphs apart by two lists of eigenvalues, which succeeds for almost all graphs but not for every graph.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
