/**
 * Optimal Transport concept -- the cheapest way to move one distribution onto another.
 *
 * Calculus wing: variational structure on the space of probability measures.
 * Optimal transport (Monge 1781; Kantorovich 1942) minimises the cost of
 * rearranging one probability distribution into another; the minimum cost is a
 * Wasserstein distance, and gradient flows in that geometry realise nonlinear
 * diffusion PDEs. Surfaced for the College from the June-2026 arXiv survey
 * arXiv:2606.30053, which frames OT as the common backbone of diffusion models,
 * flow matching, and the Schrödinger bridge in generative modelling.
 *
 * @module departments/mathematics/concepts/optimal-transport
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

// theta = 8 * 2pi/31 ~ 1.62 rad (advanced / abstract: a research backbone), radius ~0.88
const theta = 8 * 2 * Math.PI / 31;
const radius = 0.88;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const optimalTransport: RosettaConcept = {
  id: 'math-optimal-transport',
  name: 'Optimal Transport',
  domain: 'mathematics',
  description: 'The cheapest way to move one probability distribution onto another. ' +
    'Monge (1781) asked for a transport map minimising total cost; Kantorovich (1942) ' +
    'relaxed it to a coupling, exposing a linear program with a dual pair of potentials. ' +
    'For quadratic cost Brenier\'s theorem makes the two pictures concrete: the optimal Monge map ' +
    'is the gradient of a convex potential, T = grad(phi), so the dual potentials pin down an ' +
    'actual map rather than only a coupling. The minimum cost is the Wasserstein distance, a ' +
    'genuine metric on probability measures, and steepest descent in Wasserstein geometry (the JKO ' +
    'scheme) recovers the heat and Fokker-Planck equations as gradient flows. Adding an entropy ' +
    'penalty (entropic regularization) replaces the exact linear program with the Sinkhorn ' +
    'iteration -- alternating row/column rescalings -- which is what makes OT computable at scale. ' +
    'The same backbone links diffusion models, flow matching, and the Schrödinger bridge ' +
    '(arXiv:2606.30053, 2026).',
  panels: new Map([
    ['python', {
      panelId: 'python',
      explanation: 'In numpy idiom, optimal transport is a cost matrix C[i,j] between two weighted point clouds; the discrete Monge case is scipy.optimize.linear_sum_assignment, and the entropic-regularised plan is a few Sinkhorn iterations of alternating row/column rescaling (ot.sinkhorn in POT). ' +
        'The Wasserstein distance falls out as a single tensor contraction sum(P * C). ' +
        'See Peyre & Cuturi 2019.',
    }],
    ['cpp', {
      panelId: 'cpp',
      explanation: 'C++ stores the cost matrix as a contiguous row-major buffer and owns the transport plan through an RAII solver handle; the network-simplex or auction algorithm computes the exact coupling, while the Sinkhorn loop keeps its kernel and marginals in preallocated Eigen arrays so no allocation happens inside the fixed-point iteration. ' +
        'A templated cost functor abstracts the ground metric. ' +
        'See Peyre & Cuturi 2019.',
    }],
    ['lisp', {
      panelId: 'lisp',
      explanation: '(optimal-plan mu nu cost) returns an s-expression coupling; homoiconicity lets (with-kantorovich-dual plan ...) rewrite the primal transport into (list (potential-f) (potential-g)) at macro-expansion time, exposing duality as a symbolic transform. ' +
        'Wasserstein gradient flow is then a higher-order operator composed with the entropy functional, so JKO stepping is combinator application, not a runtime branch. ' +
        'See Peyre & Cuturi 2019.',
    }],
  ]),
  relationships: [
    {
      type: 'cross-reference',
      targetId: 'mathematics-ollivier-ricci-curvature',
      description: 'Ollivier-Ricci curvature is defined as an optimal-transport (Wasserstein-1) cost between the lazy random-walk measures at two neighbouring vertices',
    },
    {
      type: 'cross-reference',
      targetId: 'math-scale-critical-equations',
      description: 'Nonlinear diffusion and aggregation PDEs arise as Wasserstein gradient flows (the JKO scheme), tying optimal transport to the department\'s scale-critical dynamics',
    },
    {
      type: 'dependency',
      targetId: 'math-exponential-decay',
      description: 'The heat equation is the Wasserstein gradient flow of entropy, so optimal-transport geometry governs exponential relaxation to equilibrium',
    },
    {
      type: "cross-reference",
      targetId: "math-contracting-transport-maps",
      description: "Optimal transport picks the cost-minimising map, whereas a contracting transport map is constrained to be 1-Lipschitz; Caffarelli's theorem links them, since the Brenier map from a Gaussian onto a more log-concave measure is contracting.",
    },
    {
      type: 'cross-reference',
      targetId: 'math-gromov-wasserstein-submetry-chain',
      description: 'Optimal transport relaxes the Monge transport map to a Kantorovich coupling and takes the minimum cost as the Wasserstein distance; the Gromov-Wasserstein submetry chain uses a distance that also couples measures, but between metric measure spaces with no common ambient space.',
    },
    {
      type: 'cross-reference',
      targetId: 'adaptive-systems-transport-separation-cooperative-marl',
      description: 'Optimal transport seeks the cheapest way to move one probability distribution onto another, relaxed by Kantorovich to a linear program over couplings; transport separation cooperative MARL uses it as the coordination layer that assigns a fleet of agents to targets.',
    },
    {
      type: 'cross-reference',
      targetId: 'math-hellinger-kantorovich-cone-lift',
      description: 'Optimal transport\'s Wasserstein distance prices the cheapest move of one probability distribution onto another; the Hellinger-Kantorovich cone lift also allows mass to be created or destroyed, lifting mass m to radius sqrt(m) on a metric cone, where radial motion encodes growth and decay.',
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
