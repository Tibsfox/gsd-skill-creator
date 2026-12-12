/**
 * Laplacian Mode Node Localization -- mathematics concept (arXiv 18-month scan 2025-2026, Algebra wing).
 *
 * Source: arXiv:2606.01735 (2026).
 *
 * @module departments/mathematics/concepts/laplacian-mode-node-localization
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 89 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const laplacianModeNodeLocalization: RosettaConcept = {
  id: "math-laplacian-mode-node-localization",
  name: "Laplacian Mode Node Localization",
  domain: 'mathematics',
  description:
    "The Laplacian of a graph is L = D - A, the diagonal matrix of degrees minus the adjacency matrix; its eigenvectors are the modes into which a linear dynamics on the network decomposes, and its eigenvalues decide which mode loses stability first. A mode is extended when its weight is spread over many nodes and localized when a few nodes carry almost all of its squared entries; the inverse participation ratio, the sum of fourth powers of a unit eigenvector, measures this, running from 1/n for a uniform mode to 1 for a mode on one node. On a cycle the Fourier modes are extended, so an instability belongs to no node in particular. Haoyang Qian and co-authors (arXiv 2606.01735, 2026) show that structural disorder in empirical random networks induces spectral localization, causing Laplacian modes to concentrate on small subsets of nodes; the resulting mode-node correspondence lets a node-resolved framework predict transition onsets and identify the nodes responsible for emergent collective behavior. Distinct from discrete nodal domains, which reads the sign pattern of an eigenvector to bound an eigenvalue, this concept reads where an eigenvector's weight sits and so attributes a transition to a dominant node.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, build L = np.diag(A.sum(1)) - A and call numpy.linalg.eigh to get all modes at once; the inverse participation ratio of each is (V**4).sum(axis=0), since eigh returns unit columns. For a large sparse network scipy.sparse.linalg.eigsh returns only the top few modes. A short script plots this ratio against eigenvalue and lists, for each localized mode, the node holding its largest squared entry.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ with Eigen, fill an Eigen::MatrixXd Laplacian from an edge list and pass it to Eigen::SelfAdjointEigenSolver, which returns eigenvalues in increasing order and orthonormal eigenvectors as columns. A loop over columns accumulates the fourth powers of the entries and records the index of the largest absolute entry, giving a table of eigenvalue, inverse participation ratio and dominant node for each mode.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the mode-node correspondence is a small pipeline of higher-order functions: (power-iterate L v) repeatedly applies the Laplacian to a vector and renormalises to reach the top mode, (ipr v) is (reduce #'+ (mapcar (lambda (x) (expt x 4)) v)), and (dominant-node v) returns the position of the largest absolute entry. Composing them maps a graph, given as an adjacency list, to the node its top mode sits on.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-discrete-nodal-domains",
      description: "Nodal domains read the connected sign-constant vertex sets of an adjacency eigenvector to bound the second adjacency eigenvalue, whereas localization measures how the squared entries of a Laplacian eigenvector are distributed and names the nodes carrying them.",
    },
    {
      type: "dependency",
      targetId: "math-effective-resistance-laplacian",
      description: "Both start from the graph Laplacian L = D - A; effective resistance is read from its pseudoinverse, while mode-node localization is read from the entries of its individual eigenvectors.",
    },
    {
      type: "analogy",
      targetId: "math-perron-frobenius-centrality",
      description: "Perron-Frobenius centrality ranks every node by its entry in one leading adjacency eigenvector, and localization likewise reads node importance from eigenvector entries, but across the Laplacian modes that govern stability.",
    },
    {
      type: "cross-reference",
      targetId: "math-transform-uncertainty-principle",
      description: "On a cyclic group a function and its Fourier transform cannot both be sparse, which fits the fully extended modes of a cycle; localized modes appear once structural disorder removes that group symmetry.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
