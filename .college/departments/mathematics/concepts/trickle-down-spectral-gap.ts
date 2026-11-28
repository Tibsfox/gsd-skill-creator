/**
 * Trickle-Down Spectral Gap -- mathematics concept (September-2026 arXiv, Geometry wing).
 *
 * Source: arXiv:2609.19514 (2026).
 *
 * @module departments/mathematics/concepts/trickle-down-spectral-gap
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 57 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const trickleDownSpectralGap: RosettaConcept = {
  id: "math-trickle-down-spectral-gap",
  name: "Trickle-Down Spectral Gap",
  domain: 'mathematics',
  description:
    "A pure simplicial complex is a family of sets, closed under subsets, whose maximal sets (facets) have one size; a codimension-2 link is the graph of pairs that complete a face two elements short of a facet. Trickle-down is the local-to-global principle that sufficiently strong spectral expansion of just these links forces a spectral gap for the down-up walk on facets, which deletes a random element, then completes to a facet again. If all vertex links of a connected complex have second eigenvalue at most lambda, its graph has at most lambda/(1 - lambda). Applications include rapid mixing of the exchange walk on the bases of any matroid. Xiaoyu Chen and Kuikui Liu give streamlined proofs of two such theorems (Oppenheim, 2018; Leake and Oveis Gharan, 2025) via an integrated Bochner method and, for the latter, quantitatively strengthen the dependence of the global spectral gap on the dimension of the complex and the spectral influence, resolving an open question of Leake and Oveis Gharan (arXiv 2609.19514, 2026). Distinct from Bakry-Emery curvature-dimension, which formalises a Ricci curvature bound through the Bochner method: trickle-down is an induction across links, with that method only its proof route.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy a weighted pure complex is a dict from frozenset facets to weights. A short script builds the down-up transition matrix by deleting each element in turn and completing the remainder in proportion to weight, then calls np.linalg.eigvalsh on the symmetrised matrix for the second eigenvalue. Running the same routine on every codimension-2 link graph, built with networkx, puts local expansion beside the global gap.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps facets as sorted std::vector keys of a std::map to weights and forms a link by filtering the facets that contain a face and erasing its elements. Eigen::SelfAdjointEigenSolver on the normalised adjacency matrix of each link graph returns its second eigenvalue, and a loop applies lambda = lambda / (1 - lambda) once per level, bounding every lower link without assembling the global transition matrix.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "A complex is a list of facets and (link complex face) returns another such list, so trickle-down is plain structural recursion. (trickle lam levels) rewrites lam to (/ lam (- 1 lam)) once per level; with exact rationals 1/5 becomes 1/4, 1/3, 1/2 and then the useless bound 1, which shows why the links must expand strongly. The down-up walk is a higher-order function from a facet to an association list of successor probabilities.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-bakry-emery-curvature-dimension",
      description: "The Bochner method through which Bakry-Emery formalises a Ricci curvature bound is the proof route here: the paper gives streamlined proofs of two trickle-down theorems from the literature via an integrated Bochner method, so that local expansion of links yields a global spectral gap.",
    },
    {
      type: "analogy",
      targetId: "mathematics-ollivier-ricci-curvature",
      description: "Ollivier-Ricci curvature is likewise a local quantity, computed edge by edge, whose uniform positive lower bound gives a global spectral gap for the random walk; trickle-down plays that local-to-global role on simplicial complexes.",
    },
    {
      type: "cross-reference",
      targetId: "math-discrete-convex-analysis",
      description: "The exchange property defining matroid bases, whose exchange walk trickle-down shows to mix rapidly, is the zero-one case of the exchange axiom behind M-convex sets in discrete convex analysis.",
    },
    {
      type: "cross-reference",
      targetId: "math-kemeny-constant",
      description: "Kemeny's constant is determined by the non-unit eigenvalues of the transition matrix through the sum of 1/(1 - lambda), so a spectral gap obtained by trickle-down gives an upper bound on it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
