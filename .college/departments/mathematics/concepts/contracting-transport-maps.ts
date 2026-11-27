/**
 * Contracting Transport Maps -- mathematics concept (July-2026 arXiv, Geometry wing).
 *
 * Source: arXiv:2607.27711 (2026).
 *
 * @module departments/mathematics/concepts/contracting-transport-maps
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 40 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const contractingTransportMaps: RosettaConcept = {
  id: "math-contracting-transport-maps",
  name: "Contracting Transport Maps",
  domain: 'mathematics',
  description:
    "A contracting transport map is a map T from a model space to a target space that pushes the model probability measure forward onto the target measure and is 1-Lipschitz, so no two points end up farther apart than they started. The payoff is comparison: for any test function g on the target, g composed with T has the same variance and no larger gradient energy, so a Poincaré or spectral-gap bound for the model passes to the target, and isoperimetric bounds transfer the same way. The paper (arXiv 2607.27711, 2026) uses inverse mean curvature flow to construct bi-Lipschitz maps that preserve normalized volume and decrease distances, sending a round sphere onto any smooth closed strictly convex hypersurface in a sphere. In dimension two this proves a conjecture of E. Milman for every smooth two-sphere with Gaussian curvature at least one, and counterexamples in dimensions n at least 3 show that the restriction to dimension two is sharp. Distinct from optimal transport, which selects the cost-minimising map or coupling, this concept singles out a map by a distance-decreasing constraint, with no optimality required.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy a one-dimensional transport map is the quantile composition T(x) = G_inverse(F(x)); a short script evaluates it on np.linspace, checks the pushforward by comparing np.histogram of T(samples) with the target density, and checks contraction by confirming np.abs(np.gradient(T, x)).max() is at most 1. In higher dimensions jax.jacfwd returns the Jacobian and np.linalg.svd tests that its largest singular value never exceeds 1.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ takes the map as a callable template parameter and verifies the two defining properties separately: a std::vector of sample pairs is scanned for the largest ratio of image distance to source distance, an empirical Lipschitz constant that must not exceed 1, while sorted images are compared with target quantiles to confirm the pushforward. Eigen::JacobiSVD on a finite-difference Jacobian gives the local stretch factor.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a transport map is a closure with two predicates over it: (contracting-p f pairs) checks that no sampled pair is mapped farther apart, and (pushforward-p f mu nu) compares quantiles. Because maps are first-class, (compose g f) of two contracting transport maps is again one, so comparison chains are ordinary function composition, and a model bound is carried across by rewriting each test function h as (compose h f).",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-optimal-transport",
      description: "Optimal transport picks the cost-minimising map, whereas a contracting map is constrained to be 1-Lipschitz; Caffarelli's theorem links them, since the Brenier map from a Gaussian onto a more log-concave measure is contracting.",
    },
    {
      type: "cross-reference",
      targetId: "math-bakry-emery-curvature-dimension",
      description: "Bakry-Émery curvature-dimension conditions derive spectral-gap and functional inequalities from a curvature lower bound; a contracting transport map reaches the same kind of conclusion by carrying the inequality over from a round model space.",
    },
    {
      type: "analogy",
      targetId: "mathematics-ollivier-ricci-curvature",
      description: "Positive Ollivier-Ricci curvature means transporting the random-walk measures of two neighbours costs less than the distance between them, the same distance-decreasing-under-transport shape that a contracting map imposes between two spaces.",
    },
    {
      type: "cross-reference",
      targetId: "math-entropic-curvature-displacement-convexity",
      description: "Entropic curvature encodes a curvature lower bound through convexity of entropy along Wasserstein geodesics; contracting maps use curvature hypotheses differently, as conditions under which a round model measure can be pushed onto the target without stretching distances.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
