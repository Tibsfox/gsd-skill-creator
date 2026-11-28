/**
 * Discrete Convex Analysis -- mathematics concept (August-2026 arXiv scan, Algebra wing).
 *
 * Source: arXiv:2608.16090 (2026).
 *
 * @module departments/mathematics/concepts/discrete-convex-analysis
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 45 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const discreteConvexAnalysis: RosettaConcept = {
  id: "math-discrete-convex-analysis",
  name: "Discrete Convex Analysis",
  domain: 'mathematics',
  description:
    "Discrete convex analysis is a theory of convexity for functions on integer points, where no gradient exists. A convex extension to real variables is too weak: a point can beat every unit-step neighbour without being a global minimum. Two classes on the integer lattice repair this: L-convexity, built on a rounded midpoint inequality, and M-convexity, built on an exchange inequality whose steps are differences of unit vectors. In both, optimality within a finite neighbourhood is global, and the discrete Legendre-Fenchel conjugate, a maximum over integer points, exchanges their integer-valued members. The paper (arXiv 2608.16090, 2026) extends this from the integer lattice, which essentially corresponds to type A, to all classical root systems, taking the vertex set of the Euclidean Coxeter complex as the primal domain for L-convexity and the root lattice as the dual domain for M-convexity; it shows that local optimality guarantees global optimality and that integral L-convex and integral M-convex functions correspond one-to-one via the conjugate. Distinct from Bregman Projection, which uses the Legendre conjugate of a differentiable convex potential on a continuous domain, this concept rebuilds convexity, local optimality and conjugacy on lattice points.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python a function on integer points is a callable over tuples, and itertools.product enumerates a box of lattice points. A short script brute-forces the discrete conjugate as max(p*x - f(x) for x in range(-20, 21)) and confirms that x*x conjugates to p*p // 4 for small p; a second loop tests the midpoint inequality on every pair with numpy.ceil and numpy.floor, and a descent loop over subset-indicator moves finds the minimum.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ holds a lattice point as a std::array of N ints and a subset of coordinates as a bitmask, so the L-type neighbourhood, p plus or minus the indicator of S, is a loop over 2^N masks, and the M-type neighbourhood x - e_i + e_j is a double loop over coordinates. A templated steepest_descent(f, x0) takes the best improving move until none exists; a scan of a bounded box with std::min_element confirms that point is a global minimiser.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a lattice point is a list of integers and both neighbourhoods come from higher-order functions: (exchange-moves x) maps over index pairs to build x - e_i + e_j, and (subset-moves p) maps over subsets. (conjugate f domain) returns the closure (lambda (p) (reduce #'max (mapcar (lambda (x) (- (dot p x) (funcall f x))) domain))), so conjugating twice and comparing with f on a box tests biconjugacy in one expression.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "math-bregman-projection",
      description: "Bregman projection swaps its two projections through the Legendre conjugate of a differentiable potential on a continuous domain; discrete convex analysis has the same conjugate pairing between L-convex and M-convex functions on lattice points, with no gradient available.",
    },
    {
      type: "analogy",
      targetId: "math-ultradiscretisation-cellular-automata",
      description: "The discrete conjugate, a maximum of linear terms minus function values, is written in the max-plus arithmetic that ultradiscretisation produces, so both concepts study integer-valued piecewise-linear objects in which sums have become maxima.",
    },
    {
      type: "cross-reference",
      targetId: "math-chip-firing-graph-riemann-roch",
      description: "Firing a vertex moves chips along edges, a sum of unit exchange steps e_w - e_v that preserves total degree; the same exchange steps define M-convexity, and both theories extract a duality from integer-lattice combinatorics.",
    },
    {
      type: "analogy",
      targetId: "math-bernstein-functions-hausdorff-sequences",
      description: "Bernstein functions and Hausdorff sequences pair a continuous class defined by signs of derivatives with a discrete class defined by signs of differences; discrete convexity likewise replaces the second-derivative test by difference inequalities on integer points.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
