/**
 * Hellinger-Kantorovich Cone Lift -- mathematics concept (arXiv 18-month scan 2025-2026, Geometry wing).
 *
 * Source: arXiv:2605.24329 (2026).
 *
 * @module departments/mathematics/concepts/hellinger-kantorovich-cone-lift
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 87 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const hellingerKantorovichConeLift: RosettaConcept = {
  id: "math-hellinger-kantorovich-cone-lift",
  name: "Hellinger-Kantorovich Cone Lift",
  domain: 'mathematics',
  description:
    "The Hellinger-Kantorovich (HK) distance compares nonnegative measures whose total masses may differ, by allowing mass to be transported and also created or destroyed, each at a cost. Its cone representation turns this into ordinary transport. The metric cone over a space X consists of pairs (x, r) with radius r >= 0, all radius-0 points identified as the apex, and squared distance r0^2 + r1^2 - 2 r0 r1 cos(min(d(x0, x1), pi)). A mass m at x is lifted to radius sqrt(m), and HK is the smallest Wasserstein distance between lifts, so radial motion encodes growth and decay. Tristan Luca Saidi, Gonzalo Mena and Florian Gunsilius show that the cone representation of the HK geometry via the Wasserstein metric preserves the local Riemannian geometry along a class of lifted geodesics, yielding an explicit isometry of tangent spaces between HK geodesics and their Wasserstein lifts, and use it to approximate parallel transport on HK space (arXiv 2605.24329, 2026). Distinct from optimal transport, which moves one probability measure onto another of equal mass: this adds the geometry for differing mass and its reduction to Wasserstein transport on a cone.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy, lift a weighted point cloud (x_i, m_i) to cone points (x_i, sqrt(m_i)) and fill a cost matrix with the squared cone distance r0^2 + r1^2 - 2*r0*r1*cos(min(d, pi)). For two point masses the script evaluates a + b - 2*sqrt(a*b)*cos(min(d, pi/2)) and compares it with the equal-mass Wasserstein cost d^2; the POT library's ot.unbalanced module offers related unbalanced solvers for larger discrete problems.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ a cone point is a small struct holding an Eigen::VectorXd base position and a double radius, with a free function cone_dist2 that clamps the base distance with std::min(d, M_PI) before calling std::cos. A geodesic on the cone over a line is evaluated by mapping (x, r) to planar Cartesian coordinates, interpolating linearly, and mapping back, which returns the mass r*r at each time along the path.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the lift is a pair of inverse functions, (lift x m) returning (cons x (sqrt m)) and (project pt) returning the position with mass (expt (cdr pt) 2), so any cone-side routine f becomes an unbalanced one by (compose #'project f #'lift). (cone-geodesic p q) returns a closure of time t, and mapping it over (0 1/2 1) lists the travelling position and its mass, showing the dip in mass at the midpoint.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-optimal-transport",
      description: "Optimal transport defines the Wasserstein distance between probability measures of equal mass; the cone lift expresses the Hellinger-Kantorovich distance between measures of unequal mass as that same Wasserstein problem posed on a metric cone.",
    },
    {
      type: "cross-reference",
      targetId: "math-information-geometry",
      description: "Information geometry measures distributions through the Fisher metric, whose square-root coordinates give the Hellinger distance; Hellinger-Kantorovich reduces to that square-root comparison of masses when no mass moves in space.",
    },
    {
      type: "cross-reference",
      targetId: "math-entropic-curvature-displacement-convexity",
      description: "Entropic curvature is read along Wasserstein geodesics between probability measures; the cone lift produces Wasserstein geodesics on the cone that carry the Hellinger-Kantorovich geometry, extending geodesic reasoning to varying mass.",
    },
    {
      type: "analogy",
      targetId: "math-wasserstein-gradient-flow-langevin",
      description: "Wasserstein gradient flow treats the space of probability measures as a Riemannian-like manifold for descent; the cone lift relates the tangent spaces of the unbalanced Hellinger-Kantorovich space to Wasserstein tangent spaces on the cone, isometrically along a class of lifted geodesics.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
