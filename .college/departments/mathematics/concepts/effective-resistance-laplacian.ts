/**
 * Effective Resistance Laplacian -- mathematics concept (September-2026 arXiv, Algebra wing).
 *
 * Source: arXiv:2609.04768 (2026).
 *
 * @module departments/mathematics/concepts/effective-resistance-laplacian
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 55 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const effectiveResistanceLaplacian: RosettaConcept = {
  id: "math-effective-resistance-laplacian",
  name: "Effective Resistance Laplacian",
  domain: 'mathematics',
  description:
    "Treat every edge of a connected graph as a unit resistor; the effective resistance between two vertices is the voltage needed to drive one unit of current from one to the other. It is read from the pseudoinverse of the graph Laplacian L as R(i,j) = (e_i - e_j)^T L^+ (e_i - e_j), it is a metric on the vertices, and it never increases when an edge is added; unlike shortest-path distance it accounts for every route at once, and on a tree the two agree. The resistance Laplacian is the graph matrix associated with this metric, a global counterpart of the ordinary Laplacian that keeps a connected partition theorem analogous to Fiedler's. The paper (arXiv 2609.04768, 2026) develops its structural theory: a canonical decomposition that separates intrinsic, average, and deviation components, variational characterizations of the largest eigenvalue and its eigenspace, and resistance-based partitioning objectives whose spectral relaxations recover the dominant eigenvector. Distinct from discrete nodal domains, which reads connected sign regions off eigenvectors of the adjacency matrix, whose entries encode only local adjacency, this concept replaces adjacency by the all-paths resistance metric and studies the resulting global operator.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy, build the Laplacian L = D - A, take Lp = np.linalg.pinv(L) and read every effective resistance at once as R = d[:, None] + d[None, :] - 2 * Lp with d = np.diag(Lp); networkx.resistance_distance(G, u, v) returns single pairs. A two-line check is Foster's theorem: the resistances summed over the edges of a connected graph equal n - 1. np.linalg.eigh then gives the spectrum of any symmetric matrix formed from R.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ with Eigen stores the Laplacian as an Eigen::SparseMatrix<double>, grounds one vertex by deleting its row and column, and factors the reduced matrix once with Eigen::SimplicialLLT, since it is positive definite for a connected graph. Each pair (i, j) then costs one solve with right-hand side e_i - e_j: the resistance is x_i - x_j, with the grounded vertex held at potential 0, so all pairs reuse one Cholesky factor.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "Common Lisp rationals make circuit reduction exact: with (defun series (&rest r) (reduce #'+ r)) and (defun parallel (&rest r) (/ (reduce #'+ (mapcar #'/ r)))), the form (parallel 1 (series 1 1)) evaluates to 2/3, the resistance across one edge of a triangle. A series-parallel network is itself an s-expression, so a tree walk can rewrite it step by step and print each reduction with no floating-point error.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-discrete-nodal-domains",
      description: "Discrete nodal domains bounds the connected sign regions of a graph eigenvector, working from the adjacency eigen-equation; Fiedler's partition theorem is the same kind of statement for a second eigenvector y of the ordinary Laplacian of a connected graph, whose classes {y >= 0} and {y <= 0} each induce a connected subgraph, and the resistance Laplacian keeps an analogous connected partition theorem for a matrix associated with a global metric.",
    },
    {
      type: "cross-reference",
      targetId: "math-chip-firing-graph-riemann-roch",
      description: "Chip-firing changes a divisor by columns of the graph Laplacian, and effective resistance is read from the pseudoinverse of that same Laplacian, so both concepts are potential theory carried out on one matrix.",
    },
    {
      type: "analogy",
      targetId: "math-metric-dimension-entropy-bound",
      description: "Metric dimension resolves vertices by shortest-path distances, which see only one best route; effective resistance is a second metric on the same vertices that weighs all routes and equals path distance exactly on trees.",
    },
    {
      type: "cross-reference",
      targetId: "math-kemeny-constant",
      description: "The commute time of a random walk between two vertices equals twice the number of edges times their effective resistance, so random-walk summaries such as Kemeny's constant are tied to the same resistance metric.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
