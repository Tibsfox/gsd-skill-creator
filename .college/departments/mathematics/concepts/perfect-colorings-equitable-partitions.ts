/**
 * Perfect Colorings and Equitable Partitions -- mathematics concept (September-2026 arXiv, Algebra wing).
 *
 * Source: arXiv:2609.09225 (2026).
 *
 * @module departments/mathematics/concepts/perfect-colorings-equitable-partitions
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 53 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const perfectColoringsEquitablePartitions: RosettaConcept = {
  id: "math-perfect-colorings-equitable-partitions",
  name: "Perfect Colorings and Equitable Partitions",
  domain: 'mathematics',
  description:
    "A perfect coloring of a graph, equivalently an equitable partition, splits the vertices into classes so that the number of neighbours a vertex has in class j depends only on the vertex's own class i; these counts b(i,j) form the quotient matrix B. If H is the 0-1 matrix marking each vertex's class and A the adjacency matrix, the definition reads AH = HB, so every eigenvalue of B is an eigenvalue of A, and each eigenvector of B lifts to one of A that is constant on classes. Orbits of any group of automorphisms are equitable, and in a regular graph a perfect code, whose radius-one balls tile the vertex set, is a perfect 2-coloring. The cited book takes the perfect coloring, or equivalently the equitable partition, as its main mathematical object, and makes the interaction between combinatorial, algebraic, spectral, and coding-theoretic representations a central theme (arXiv 2609.09225, 2026). Distinct from discrete nodal domains, which partition the vertices by the sign pattern of one chosen eigenvector to bound an eigenvalue, a perfect coloring is defined by constant neighbour counts with no eigenvector chosen in advance, and links graphs to perfect codes and association schemes.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy a coloring is a one-hot matrix H, a row per vertex and a column per class; A @ H counts each vertex's neighbours in every class, and the coloring is perfect exactly when those rows agree within each class, giving B with A @ H equal to H @ B. For networkx.hypercube_graph(3) with classes {000, 111} and the rest, a script recovers B = [[0, 3], [1, 2]] and checks that its eigenvalues 3 and -1 appear in numpy.linalg.eigvalsh(A).",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ computes the coarsest equitable partition by colour refinement: adjacency lists in nested std::vector, one colour per vertex, and in each round a std::map from the pair (old colour, vector of neighbour counts per colour) to a fresh colour id. The loop stops when the number of colours stops growing. The quotient matrix is filled from one representative per class, and Eigen::EigenSolver compares its spectrum with the graph's.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp (neighbour-counts v coloring) returns an association list from colour to count, and (perfect-p graph coloring) checks with every and equal that all vertices of a class return the same list. Refinement is a fixpoint: (refine coloring) regroups vertices by (cons colour counts) in an equal hash table and recurs until the partition stops changing. The quotient matrix falls out as a list of rows, one per class.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-discrete-nodal-domains",
      description: "Nodal domains cut the vertex set by the signs of one eigenvector, whereas an equitable partition is fixed by neighbour counts and then produces eigenvectors, each constant on classes, by lifting those of its quotient matrix.",
    },
    {
      type: "cross-reference",
      targetId: "math-cayley-graph-fourier-embedding",
      description: "On a Cayley graph of an abelian group the eigenvectors are group characters, so the class indicators of a perfect coloring have Fourier transforms supported only on characters whose eigenvalues occur in the quotient matrix.",
    },
    {
      type: "cross-reference",
      targetId: "math-perron-frobenius-centrality",
      description: "On a connected graph the Perron eigenvector is constant on the classes of any equitable partition, so eigenvector centrality can be computed from the small quotient matrix and copied to every vertex of a class.",
    },
    {
      type: "cross-reference",
      targetId: "math-kemeny-constant",
      description: "Kemeny's constant is bounded by compressing a walk matrix along a vertex partition and interlacing eigenvalues; an equitable partition is the case where the compressed matrix's eigenvalues are exact eigenvalues of the full matrix.",
    },
    {
      type: "cross-reference",
      targetId: "math-generalized-spectrum-graph-determination",
      description: "In a perfect coloring every eigenvalue of the quotient matrix is an eigenvalue of the adjacency matrix; generalized spectrum graph determination takes a graph's adjacency spectrum with its complement's spectrum and asks whether every graph sharing both is isomorphic to it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
