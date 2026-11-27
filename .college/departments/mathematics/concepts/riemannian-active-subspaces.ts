/**
 * Riemannian Active Subspaces -- mathematics concept (July-2026 arXiv, Geometry wing).
 *
 * Source: arXiv:2607.25163 (2026).
 *
 * @module departments/mathematics/concepts/riemannian-active-subspaces
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 39 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const riemannianActiveSubspaces: RosettaConcept = {
  id: "math-riemannian-active-subspaces",
  name: "Riemannian Active Subspaces",
  domain: 'mathematics',
  description:
    "An active subspace is the span of the few directions along which a scalar function changes most on average. For f on a Euclidean domain with a sampling density, let C be the average outer product of the gradient with itself. C is symmetric positive semidefinite, each eigenvalue is the mean squared directional derivative along its eigenvector, and the leading eigenvectors, cut at a spectral gap, give an eigenvalue-ordered reduced basis. On a Riemannian manifold gradients at different points lie in different tangent spaces and cannot be averaged directly. The paper (arXiv 2607.25163, 2026) composes with parallel transport to obtain an intrinsic formulation and contrasts it with the extrinsic, embedding-based gradient average of manifold learning, restricted to mean-centered geodesic balls. Within that scope the two are not identical: on the central tangent space, eigenvalues agree to second order in the geodesic radius of the sampled domain, while dominant eigenspaces agree at the same order relative to the spectral gap. Distinct from information geometry, which puts a Fisher metric on a family of probability distributions, this concept reduces a function's input domain, using Riemannian structure only to compare gradients across tangent spaces.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy, draw N sample points, stack their gradients as rows of an N by m array G (from jax.grad or finite differences), form C = G.T @ G / N and call np.linalg.eigh(C); the eigenvectors of the largest eigenvalues, cut at the widest gap, span the active subspace. On the unit sphere each tangent gradient is first rotated to the central tangent plane along the connecting great circle before the outer products are averaged.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ with Eigen accumulates the m by m matrix C as a running sum of rank-one updates g * g.transpose() over sample gradients, divided by the sample count; Eigen::SelfAdjointEigenSolver returns eigenvalues in increasing order, so the active directions are the last eigenvector columns. On the sphere, Eigen::AngleAxisd about the normalised axis p.cross(c), by the angle between p and c, parallel-transports each tangent gradient to the centre c before accumulation.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the construction is a fold: (reduce #'m+ (mapcar (lambda (x) (outer (grad f x) (grad f x))) samples)) builds the matrix C once divided by the sample count, with grad a symbolic derivative macro or a finite-difference closure. Parallel transport enters as a higher-order function (transport-to centre) mapped over the gradients before the fold, so swapping intrinsic transport for extrinsic projection changes one argument and leaves the eigen-solve untouched.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-information-geometry",
      description: "Information geometry puts the Fisher metric on a family of probability distributions; active subspaces instead reduce the input domain of a scalar function and use a Riemannian metric only to transport gradients between tangent spaces.",
    },
    {
      type: "dependency",
      targetId: "math-polynomial-spectral-projectors",
      description: "The active subspace is the range of the spectral projector onto the leading eigenvalues of the symmetric averaged-gradient matrix, so the spectral resolution of a matrix is the algebra underneath the construction.",
    },
    {
      type: "cross-reference",
      targetId: "math-geometric-graph-manifold-recovery",
      description: "Both work with points sampled on a Riemannian manifold: manifold recovery infers the geometry from a neighbourhood graph, while Riemannian active subspaces take the geometry as given and find the directions a function depends on.",
    },
    {
      type: "analogy",
      targetId: "mathematics-cramer-wold-slicing",
      description: "Cramér-Wold characterises a distribution through all of its one-dimensional projections; active subspaces keep only the few projection directions along which a function actually varies, the same reduce-by-projection idea applied to functions.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
