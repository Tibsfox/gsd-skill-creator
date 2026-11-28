/**
 * Finsler Directed Data Embedding -- mathematics concept (September-2026 arXiv, Geometry wing).
 *
 * Source: arXiv:2609.37649 (2026).
 *
 * @module departments/mathematics/concepts/finsler-directed-data-embedding
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 48 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const finslerDirectedDataEmbedding: RosettaConcept = {
  id: "math-finsler-directed-data-embedding",
  name: "Finsler Directed Data Embedding",
  domain: 'mathematics',
  description:
    "A Finsler metric gives each tangent vector v at x a length F(x, v) that is positively homogeneous and convex in v but need not satisfy F(x, -v) = F(x, v), so the induced distance depends on the direction of travel. A Randers metric is the simplest case: a Riemannian norm plus a one-form of norm below one, cheaper downstream than upstream. A kernel built from such a distance is asymmetric, and splitting it into symmetric and antisymmetric parts keeps what symmetrising discards. Modelling directed data as samples from a Finsler manifold, the paper (arXiv 2609.37649, 2026) shows that as the bandwidth vanishes the symmetric part converges to a weighted Laplacian, recovering diffusion maps in the Riemannian case, while the antisymmetric part converges to a first-order transport operator encoding the directionality; the graph operators built from finitely many samples converge uniformly and almost surely to these limits, and for Randers metrics the vector field is explicit and yields an embedding algorithm recovering both the manifold structure, from the symmetric part's spectrum, and the underlying drift. Distinct from geometric graph manifold recovery, which recovers a symmetric Riemannian distance from an undirected random geometric graph; this adds direction-dependent distance and the operator split isolating the drift.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, hold the directed distances in a non-symmetric array D and form K = np.exp(-D**2 / eps). The split is two lines: S = (K + K.T) / 2 and A = (K - K.T) / 2. Scale S on both sides by the inverse square root of its row sums and call scipy.linalg.eigh for diffusion-map coordinates, then apply A to a coordinate function with A @ f to read off a directional derivative. On a ring of points S returns the circle and A the drift sign.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ with Eigen, store the kernel as a dense MatrixXd K and compute S = 0.5 * (K + K.transpose()) and A = 0.5 * (K - K.transpose()). SelfAdjointEigenSolver on S returns the embedding coordinates, while A is skew-symmetric, so only its strict upper triangle needs storing and its diagonal is asserted to be zero. A distance functor passed as a template parameter lets the same code run with a Randers cost or a Euclidean one.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp an asymmetric distance is a two-argument function whose value changes when the arguments swap. Define (defun flip (k) (lambda (x y) (funcall k y x))) and the split is function algebra: the symmetric part is (lambda (x y) (/ (+ (funcall k x y) (funcall k y x)) 2)) and the antisymmetric part replaces + by -. Mapping both closures over a list of points builds the two operators, and flipping the antisymmetric part must negate it.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-geometric-graph-manifold-recovery",
      description: "Manifold recovery reads a symmetric Riemannian geodesic metric off an undirected random geometric graph; the Finsler embedding keeps that sampling picture but lets distance depend on direction, with the symmetric kernel part carrying the geometry.",
    },
    {
      type: "cross-reference",
      targetId: "math-perron-frobenius-flow-semigroup",
      description: "The Perron-Frobenius semigroup pushes densities along a flow whose vector field is given; here the antisymmetric kernel part converges to a first-order transport operator, so the drift is estimated from samples instead of assumed.",
    },
    {
      type: "analogy",
      targetId: "math-cayley-graph-fourier-embedding",
      description: "Both enrich the plain Laplacian eigenbasis of a graph with missing structure: the Cayley embedding supplies a group so that genuine shifts exist, while the Finsler model supplies an asymmetric distance so that direction survives.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-density-evolution",
      description: "Density evolution reads Gaussian kernel smoothing with bandwidth h as heat flow; here the vanishing-bandwidth limit of the symmetric kernel operator is a weighted Laplacian, the generator of a diffusion, with a transport term beside it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
