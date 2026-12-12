/**
 * Biorthogonal Directed Graph Fourier -- mathematics concept (arXiv 18-month scan 3 2025-2026, Algebra wing).
 *
 * Source: arXiv:2512.12226, arXiv:2512.21770 (2025).
 *
 * @module departments/mathematics/concepts/biorthogonal-directed-graph-fourier
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 92 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const biorthogonalDirectedGraphFourier: RosettaConcept = {
  id: "math-biorthogonal-directed-graph-fourier",
  name: "Biorthogonal Directed Graph Fourier",
  domain: 'mathematics',
  description:
    "A graph Fourier transform expands a vertex signal in eigenvectors of the adjacency matrix A. Undirected graphs give symmetric A and an energy-preserving orthonormal transform; a directed graph's A is often non-normal (A A^T differs from A^T A), with non-orthogonal eigenvectors. If A is diagonalizable, A = V Lambda V^(-1): columns of V are right eigenvectors and rows of V^(-1) are biorthogonal left eigenvectors. Analysis by V^(-1) and synthesis by V are exact, filters scale each mode, and norm gains across signals differ by up to cond(V), which can be 1 only for normal A. Building this Biorthogonal Graph Fourier Transform (BGFT), Gokavarapu proves exact synthesis/analysis identities under diagonalizability, sampling-and-reconstruction guarantees for BGFT-bandlimited signals, and perturbation/stability bounds explaining why naive orthogonal-GFT assumptions break down on non-normal directed graphs (arXiv 2512.12226, 2025). A random-walk companion on P = D_out^(-1) A orders frequencies by decay rates Re(1 - lambda) and proves sampling and reconstruction theorems for P-bandlimited signals; in simulation, non-normality and eigenvector ill-conditioning, not asymmetry alone, drive reconstruction sensitivity (arXiv 2512.21770, 2025). Distinct from the Cayley-graph Fourier embedding, which embeds a graph in an abelian Cayley graph with an exact character basis, this concept keeps a digraph's non-normal operator, whose stability rests on eigenvector conditioning.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, networkx.to_numpy_array turns the digraph into its adjacency matrix and numpy.linalg.eig returns eigenvalues with right eigenvectors as the columns of V; the left basis is W = numpy.linalg.inv(V), whose rows already satisfy W @ V = I. Analysis is W @ x, synthesis V @ xhat, a filter V @ numpy.diag(h(lam)) @ W, and numpy.linalg.cond(V) gives the factor by which signal norms can be distorted.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++, Eigen::EigenSolver<Eigen::MatrixXd> returns complex eigenvalues and right eigenvectors of a real non-symmetric adjacency matrix; the left basis comes from inverting the eigenvector matrix with Eigen::PartialPivLU<Eigen::MatrixXcd>, so analysis is a linear solve rather than a transpose. Eigen::JacobiSVD supplies the largest and smallest singular values whose ratio is the condition number bounding noise amplification.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Common Lisp a digraph is an adjacency list of (vertex . successors) copied into a 2D array of complex numbers; a LAPACK binding such as Magicl computes the eigenvectors, and a short function inverts the eigenvector matrix to get the left basis and checks biorthogonality by multiplying the two and comparing with the identity. Native complex arithmetic gives the cycle's roots of unity directly as (cis (/ (* 2 pi k) n)).",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-cayley-graph-fourier-embedding",
      description: "The Cayley-graph embedding places a graph inside an abelian Cayley graph, where group characters form an exact Fourier basis and translation is a true shift; the biorthogonal transform instead keeps a directed graph's own non-normal operator and pairs its left and right eigenvectors.",
    },
    {
      type: "dependency",
      targetId: "math-polynomial-spectral-projectors",
      description: "Each biorthogonal mode pair of a simple eigenvalue forms the rank-one spectral projector v_i w_i^T, so a directed-graph filter h(A) is the spectral resolution summing h(lambda_i) times these oblique projectors.",
    },
    {
      type: "cross-reference",
      targetId: "math-perron-frobenius-centrality",
      description: "For a strongly connected digraph the Perron eigenvalue is simple, and its positive right and left eigenvectors, scaled to inner product 1, form the leading biorthogonal pair of the directed transform.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-non-normal-route-to-chaos",
      description: "Both turn on non-normality: non-orthogonal eigenvectors let perturbations grow in a map whose eigenvalues stay inside the unit disk, as they amplify noise in directed-graph reconstruction even when the spectrum looks benign.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
