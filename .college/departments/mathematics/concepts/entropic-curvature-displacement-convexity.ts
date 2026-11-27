/**
 * Entropic Curvature Displacement Convexity -- mathematics concept (July-2026 arXiv, Geometry wing).
 *
 * Source: arXiv:2607.22381 (2026).
 *
 * @module departments/mathematics/concepts/entropic-curvature-displacement-convexity
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 37 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const entropicCurvatureDisplacementConvexity: RosettaConcept = {
  id: "math-entropic-curvature-displacement-convexity",
  name: "Entropic Curvature Displacement Convexity",
  domain: 'mathematics',
  description:
    "Entropic curvature reads curvature off how entropy behaves while mass is transported. Join two probability measures by a Wasserstein geodesic, each unit of mass travelling a shortest path at constant speed, and track entropy, the integral of rho log rho against a reference measure. Entropy is K-displacement convex when along such geodesics it lies below its chord by at least (K/2) t (1-t) W^2, W being the Wasserstein-2 distance between endpoints. On a Riemannian manifold this holds exactly when Ricci curvature is at least K, so Lott, Sturm and Villani made it the definition of a lower curvature bound without smooth structure; positive K then forces Poincare and transport-entropy inequalities. The paper extends this framework to graphs as a global Entropic Curvature, defines a tractable Weak Entropic Curvature proxy that lower-bounds it, and derives from the proxy a Poincare-type inequality controlling oversmoothing, a transport-entropy generalization bound, and an expansion paradox proving that sparsity, strong spectral expansion, and positive entropic curvature cannot coexist in large graphs (arXiv 2607.22381, 2026). Distinct from Ollivier-Ricci curvature, which compares one-step random-walk measures across a single edge; this concept adds a global convexity test of entropy along transport paths of any length.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With networkx and the POT library, squared shortest-path lengths give a cost matrix and ot.emd returns an optimal coupling between two vertex distributions. An interpolant moves each coupled unit of mass to the vertex a fraction t along a shortest path, and numpy evaluates sum(p * log(p)) on it. The chord value minus that entropy, divided by t(1-t)W^2/2, bounds K for the pair; the minimum over pairs and t is the estimate.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps the graph in compressed sparse row form, fills a flat std::vector of hop distances by breadth-first search from every vertex, and solves each transport problem with a min-cost-flow solver such as the NetworkSimplex class in LEMON. Entropy of an interpolant is a std::transform_reduce over p*log(p). A parallel outer loop over vertex pairs keeps the running minimum of the convexity ratio as the curvature estimate.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a measure is an association list of (vertex . mass) pairs and a geodesic is a list of vertices, so the midpoint measure of two point masses comes from mapping over all shortest paths and merging masses in a hash table. (entropy mu) is a reduce over (* p (log p)). A function (certified-k mu0 mu1 mid w) returns 8 times the chord-minus-midpoint entropy gap divided by w squared, the largest K that pair allows.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "mathematics-ollivier-ricci-curvature",
      description: "Ollivier-Ricci curvature scores one edge by a Wasserstein-1 comparison of one-step random-walk measures; entropic curvature instead tests convexity of entropy along transport between arbitrary measures, so it can speak about long-distance propagation.",
    },
    {
      type: "analogy",
      targetId: "math-bakry-emery-curvature-dimension",
      description: "Both formalise a lower Ricci bound without smooth structure: Bakry-Emery as an operator inequality on the Laplacian through the carre du champ, the entropic route as convexity of entropy along transport, and the two agree on Riemannian manifolds.",
    },
    {
      type: "dependency",
      targetId: "math-optimal-transport",
      description: "The definition needs the Wasserstein distance and the geodesics it induces between probability measures, because entropy is evaluated along the displacement interpolation produced by an optimal coupling.",
    },
    {
      type: "cross-reference",
      targetId: "math-wasserstein-gradient-flow-langevin",
      description: "That concept minimises an entropy-regularised functional by Wasserstein gradient flow; K-displacement convexity of a functional such as entropy is the property that makes its gradient flow contract at an exponential rate set by K.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
