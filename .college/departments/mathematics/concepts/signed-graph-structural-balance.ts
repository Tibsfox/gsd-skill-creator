/**
 * Signed Graph Structural Balance -- mathematics concept (arXiv 18-month scan 2025-2026, Algebra wing).
 *
 * Source: arXiv:2511.17247 (2025).
 *
 * @module departments/mathematics/concepts/signed-graph-structural-balance
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 88 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const signedGraphStructuralBalance: RosettaConcept = {
  id: "math-signed-graph-structural-balance",
  name: "Signed Graph Structural Balance",
  domain: 'mathematics',
  description:
    "A signed graph is a graph whose every edge carries a sign, +1 or -1, so a negative tie is a constraint between its endpoints and not a missing positive one. The sign of a cycle is the product of its edge signs, and the graph is structurally balanced when every cycle is positive. Harary's theorem gives the equivalent global picture: a signed graph is balanced exactly when its vertices split into two camps, one possibly empty, with positive edges inside camps and negative edges between them. Frustration measures the distance from balance: the frustration index is the least number of edges whose removal, or equivalently sign reversal, leaves a balanced graph. The review by Fernando Diaz-Diaz and co-authors (arXiv 2511.17247, 2025) formalises the mathematical principles of signed graphs, surveys signed degree distributions, clustering, centralities, motifs and Laplacians, and revisits balance theory, tracing its cognitive and structural formulations and their connections to frustration. Distinct from combinatorial discrepancy, which asks how evenly a signing of elements can balance a set system, this concept puts the signs on the edges of a graph and asks whether they are mutually consistent.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, store a signed graph as a symmetric matrix S with entries +1, -1 or 0. Balance is checked by a breadth-first search that assigns each vertex a camp and flags any edge whose sign disagrees, or spectrally: the signed Laplacian diag(abs(S).sum(1)) - S of a connected graph has smallest eigenvalue 0 exactly when the graph is balanced (numpy.linalg.eigvalsh). networkx holds the signs as an edge attribute.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ a signed graph is an adjacency list of std::vector<std::pair<int,int>> holding neighbour and sign. A union-find structure with a parity bit per node tests balance in near-linear time: uniting the endpoints of each edge records whether they share a camp, and an edge that contradicts the recorded parity exposes a negative cycle. The number of contradicting edges it skips is an upper bound on the frustration index.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a signed graph is a list of triples (u v sign), and balance is a recursive two-colouring: (assign-camps graph) walks the edges, consing each vertex onto an association list with camp 1 or -1 and returning nil at the first edge where (* camp-u camp-v) differs from the sign. Switching a vertex is a mapcar that negates every triple containing it, and a test can confirm that it leaves the sign of every cycle unchanged.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "math-combinatorial-discrepancy",
      description: "Discrepancy chooses signs for the elements of a set system to make every set sum small, whereas structural balance is handed signs on edges and asks whether a two-camp labelling of vertices satisfies all of them.",
    },
    {
      type: "dependency",
      targetId: "math-effective-resistance-laplacian",
      description: "The signed Laplacian extends the ordinary graph Laplacian behind effective resistance by putting edge signs off the diagonal, and for a connected signed graph its smallest eigenvalue is zero exactly when the graph is balanced.",
    },
    {
      type: "analogy",
      targetId: "math-perfect-colorings-equitable-partitions",
      description: "Both describe a graph by a vertex partition with a rule on edges: an equitable partition fixes neighbour counts between classes, while balance fixes the sign of every edge inside and between two camps.",
    },
    {
      type: "cross-reference",
      targetId: "math-discrete-nodal-domains",
      description: "For a balanced connected signed graph the null vector of the signed Laplacian has entries of constant size whose two sign classes are the camps; nodal domains likewise read an eigenvector's signs, but are the connected same-sign pieces of an adjacency eigenvector, whereas a camp need not be connected.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
