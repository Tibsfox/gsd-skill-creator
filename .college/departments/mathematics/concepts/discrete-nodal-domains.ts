/**
 * Discrete Nodal Domains -- mathematics concept (June-2026 arXiv cohort, T2).
 * @module departments/mathematics/concepts/discrete-nodal-domains
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 26 * 2 * Math.PI / 33;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const discreteNodalDomains: RosettaConcept = {
  id: "math-discrete-nodal-domains",
  name: "Discrete Nodal Domains",
  domain: 'mathematics',
  description:
    "Courant's nodal-domain theorem says a domain's k-th Laplacian eigenfunction has at most k sign-constant regions — its nodal domains — because each region, where the eigenfunction vanishes on its boundary, is a Dirichlet ground state whose eigenvalue is monotone in domain size. The discrete nodal-domain construction transfers this to a connected graph by treating it as internally disconnected: a strong nodal domain of an eigenvector v is a maximal connected set of vertices of one strict sign, and restricting v there solves the adjacency eigen-equation with the complement acting as a Dirichlet boundary. A weak nodal domain relaxes this to non-strict sign — a maximal connected set on which v does not change sign (v ≥ 0 or v ≤ 0) — so strong domains subdivide weak ones. The classical discrete Courant bound (Davies–Gladwell–Leydold–Stadler) counts them: the k-th eigenvector has at most k weak nodal domains and at most k + (m − 1) strong ones, where m is the eigenvalue's multiplicity — the graph analogue of Courant's continuous count. Because cross-boundary neighbors carry the opposite sign, the induced sub-block obeys A_S v_S ≥ λ v_S componentwise, so by Perron–Frobenius the spectral radius of the nodal-domain subgraph bounds the second adjacency eigenvalue λ₂ from above — a sharp, purely combinatorial certificate. It matters because it turns a global spectral question into local sign-geometry, sharpening λ₂ bounds and linking eigenvector oscillation to graph structure. (arXiv:2606.11659v3, 2026)",
  panels: new Map([
    ['python', {
      panelId: 'python',
      explanation: "Build adjacency `A` with `numpy`, then `w, V = np.linalg.eigh(A)`. Take the runner-up eigenvector `v = V[:, -2]`; its strong nodal domains are the connected components of the sign-masked blocks `A[np.ix_(s, s)]` for `s = np.where(np.sign(v) > 0)` and `< 0`. For each block, `scipy.sparse.linalg.eigsh(A_s, k=1)` returns the Perron value that upper-bounds `w[-2]` — the Dirichlet ground state of one nodal piece. See Davies 2001.",
    }],
    ['cpp', {
      panelId: 'cpp',
      explanation: "Hold the graph in an `Eigen::SparseMatrix<double> A`; a `SelfAdjointEigenSolver` owns the eigenpair storage by RAII. Take `v = solver.eigenvectors().col(n-2)`, then bucket indices into two `std::vector<int>` by `v(i) > 0`. Slice each induced block `A(idx, idx)` and feed it to a templated `perron_radius<Scalar>()`; the componentwise certificate `A_S v_S >= lambda * v_S` proves that radius bounds the second eigenvalue. See Davies 2001.",
    }],
    ['lisp', {
      panelId: 'lisp',
      explanation: "Represent the graph as an adjacency alist `((u . nbrs) ...)` — cons cells are both code and data. A nodal domain is a recursive flood-fill: `(labels ((walk (u sign seen) ...)) ...)` collecting same-sign vertices by `cdr`-ing neighbor lists. Since the eigen-equation `(= (sum (mapcar v nbrs)) (* lambda (v u)))` is itself an s-expression, a macro rewrites each domain into its Dirichlet sub-problem and evaluates the Perron bound symbolically. See Davies 2001.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "mathematics-hourglass-persistence",
      description: "Extends the hourglass-persistence sign-partition idea: nodal domains are the graph analogue of persistence's sign-constant components, specialized to a single sharp second-eigenvalue bound via Dirichlet boundaries.",
    },
    {
      type: "dependency",
      targetId: "math-perron-frobenius-centrality",
      description: "The bound rests on Perron-Frobenius / Collatz-Wielandt applied to each nodal domain's induced subgraph, whose spectral radius certifies the upper bound on the second adjacency eigenvalue.",
    },
    {
      type: "cross-reference",
      targetId: "mathematics-ollivier-ricci-curvature",
      description: "Complements curvature: nodal domains are a global spectral sign-geometry diagnostic on graphs, whereas Ollivier-Ricci curvature is a local optimal-transport one; both are discrete-differential-geometry lenses.",
    },
    {
      type: "analogy",
      targetId: "math-cayley-graph-fourier-embedding",
      description: "Analogous to graph Fourier frequency: eigenvectors ordered by eigenvalue accumulate nodal domains just as Fourier modes accumulate zero-crossings, giving a discrete Courant bound on domain count.",
    },
    {
      type: "cross-reference",
      targetId: "math-effective-resistance-laplacian",
      description: "Discrete nodal domains read connected sign-constant vertex sets off an adjacency eigenvector to bound the second adjacency eigenvalue, whereas the effective resistance Laplacian replaces adjacency with an all-paths resistance metric and studies partitioning objectives whose spectral relaxations recover the dominant eigenvector.",
    },
    {
      type: "cross-reference",
      targetId: "math-perfect-colorings-equitable-partitions",
      description: "Discrete nodal domains turn an eigenvector's connected sign-constant vertex sets into an upper bound on the second adjacency eigenvalue, whereas perfect colorings and equitable partitions give exact eigenvalues: every eigenvalue of the quotient matrix of neighbour counts is an adjacency eigenvalue.",
    },
    {
      type: "cross-reference",
      targetId: "math-laplacian-mode-node-localization",
      description: "Discrete nodal domains are an eigenvector's maximal connected same-sign vertex sets, linking its oscillation to graph structure; Laplacian mode node localization instead uses the inverse participation ratio to see how few nodes carry a mode's squared weight, naming nodes responsible for collective behavior.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
