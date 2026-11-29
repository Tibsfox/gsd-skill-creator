/**
 * Markov Chain Tree Theorem -- mathematics concept (October-2026 arXiv, Algebra wing).
 *
 * Source: arXiv:2610.13505 (2026).
 *
 * @module departments/mathematics/concepts/markov-chain-tree-theorem
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 63 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const markovChainTreeTheorem: RosettaConcept = {
  id: "math-markov-chain-tree-theorem",
  name: "Markov Chain Tree Theorem",
  domain: 'mathematics',
  description:
    "The Markov chain tree theorem writes the stationary distribution of a finite irreducible Markov network as a sum over spanning trees. Weight each directed edge by its transition rate, and each spanning tree rooted at state i, with every edge pointing toward i, by the product of its rates; the stationary probability of i is the total weight of the trees rooted at i divided by the total over all roots. By the matrix-tree theorem these totals are minors of the graph Laplacian, and sums over spanning forests with several roots give mean hitting times and Laplace-transformed transition probabilities, so generator algebra becomes graph enumeration. Julian Voits carries the representation over to semi-Markov networks, where waiting times need not be exponential (arXiv 2610.13505, 2026): Laplace-transformed occupation probabilities and hitting-time distributions are sums over weighted spanning trees and forests of an augmented graph, and for finite-mean sojourn times the known stationary distribution is recovered with pseudo-rates in place of transition rates. Distinct from the Kemeny constant concept, which holds one start-independent hitting-time number and its eigenvalue formula; this one adds the tree and forest representation from which that constancy follows.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, hold the rates in a matrix K and form the Laplacian L = diag(K.sum(axis=1)) - K. The tree weight of state i is the determinant of L with row i and column i removed (numpy.delete twice, then numpy.linalg.det), and normalising the weights gives the stationary distribution. Check it against scipy.linalg.null_space of the transposed generator, or list the spanning trees of a small graph with itertools.combinations.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ keep the rate matrix in an Eigen::MatrixXd, build the Laplacian, and for each state copy the minor with that row and column removed and take its determinant from a partial-pivot LU factorisation; the normalised determinants are the stationary probabilities. For exact answers on small networks, enumerate edge subsets with a bitmask and a union-find structure, keeping the subsets that form a spanning tree.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a network is a list of (from to rate) edges. A recursive function (trees-into root edges) chooses one outgoing edge for every non-root state, keeps the choices whose paths all reach the root, and returns each tree as a list of edges; summing (reduce #'* rates) over the trees gives the weight of the root. Since trees are plain lists, the same code returns the formula as a symbolic sum of products when the rates are symbols.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-kemeny-constant",
      description: "Kemeny's constant is the stationary-weighted sum of mean hitting times; for a rate network (continuous time), with both factors written as tree and forest sums, it reduces to the total weight of directed two-tree forests, each tree pointing to its root, over the total tree weight, with no start state left in the formula.",
    },
    {
      type: "analogy",
      targetId: "math-effective-resistance-laplacian",
      description: "Effective resistance between two vertices is the number of spanning two-tree forests separating them divided by the number of spanning trees, the same forest-over-tree ratio that gives mean hitting times in a Markov network.",
    },
    {
      type: "cross-reference",
      targetId: "math-chip-firing-graph-riemann-roch",
      description: "The reduced Laplacian whose determinant sums spanning trees, giving stationary weights here, is the matrix whose cokernel is the sandpile group of chip-firing, so for the undirected unit-weight graph the matrix-tree theorem gives that group the tree count as its order.",
    },
    {
      type: "dependency",
      targetId: "math-perron-frobenius-centrality",
      description: "The stationary distribution is the Perron eigenvector of an irreducible chain, unique by the Perron-Frobenius theorem; the tree theorem gives its entries in closed form as tree sums, where power iteration only approximates them.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
