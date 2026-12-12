/**
 * Variational Convexity -- mathematics concept (arXiv 18-month scan 2025-2026, Calculus wing).
 *
 * Source: arXiv:2606.24545 (2026).
 *
 * @module departments/mathematics/concepts/variational-convexity
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 86 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const variationalConvexity: RosettaConcept = {
  id: "math-variational-convexity",
  name: "Variational Convexity",
  domain: 'mathematics',
  description:
    "Variational convexity is a local, generalized form of convexity attached to a pair: a point x and a subgradient v of a function f at x. In Rockafellar's definition, f is variationally convex at x for v when some convex function g lies below f near x and, near the pair (x, v), has the same subgradient graph as f and the same values at the shared points, with f restricted to points whose values are close to f(x). The function may be convex on no neighbourhood of x, yet when v = 0 the point x minimises g, and so minimises f locally: stationarity then certifies local optimality. Radu Ioan Bot and Ziyuan Wang characterize variationally convex functions through their proximal hulls and epigraphs, study operations that preserve the property (nonlinear and linear composition, summation, proximal averaging), and identify it in nonlinear programs with possibly nonsmooth objectives, continuously differentiable inequality constraints and affine equality constraints, which leads to new conditions ensuring local minimizers (arXiv 2606.24545, 2026). Distinct from Kurdyka-Lojasiewicz convergence analysis, which proves that a descent sequence converges to a critical point without convexity: this adds the local property under which such a stationary point is a local minimiser.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, test the smooth case numerically: for f(x) = (x^2 - 1)^2 use numpy to tabulate the derivative 4x(x^2 - 1) on a grid around each stationary point and check with numpy.diff that it is nondecreasing, the monotonicity a convex function's gradient must have. For g(x) = |x| - x^2 a short script collects the pairs (x, slope) with slope near 0 and confirms they match those of the convex minorant |x|/2.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ represent a subgradient graph as a std::vector of std::pair<double,double> holding (x, v) samples, sorted by x. A templated function is_monotone checks that (v2 - v1) * (x2 - x1) >= 0 for every pair inside a window around (x, v), using std::adjacent_find to look for a violating adjacent pair. Running it on samples of |x| - x^2 reports true in a window around (0, 0) and false around (0, 1).",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a function and its subgradient map are closures, so (localize subgrad x-window v-window) returns a new closure that keeps only the pairs inside the two windows, mirroring the definition. (monotone-p pairs) folds over sorted (x . v) conses with reduce, and (variationally-convex-at-p f g x v) checks (<= (funcall g y) (funcall f y)) on a grid plus equality of the two localized graphs.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-kurdyka-lojasiewicz-convergence-analysis",
      description: "Kurdyka-Lojasiewicz analysis shows a descent method's iterates converge to a single critical point without convexity; variational convexity supplies the separate condition under which that critical point is a local minimiser.",
    },
    {
      type: "dependency",
      targetId: "math-resolvent-moreau-algorithm-duality",
      description: "The proximal map from the resolvent concept, and the Moreau envelope whose minimiser it is, are the building blocks of the proximal hull that characterises variational convexity and of the proximal average that preserves it.",
    },
    {
      type: "analogy",
      targetId: "math-discrete-convex-analysis",
      description: "Discrete convex analysis identifies function classes on integer points for which a local optimality check is conclusive; variational convexity plays the same role locally for nonconvex functions of real variables at a stationary point.",
    },
    {
      type: "cross-reference",
      targetId: "math-smoothing-coverage-optimality-trade-off",
      description: "The smoothing trade-off concerns how smoothing enlarges the locally convex region around an optimum, while variational convexity defines a convexity-type property near a stationary point that does not require the function to be convex there.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
