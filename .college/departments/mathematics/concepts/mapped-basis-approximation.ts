/**
 * Mapped Basis Approximation -- mathematics concept (September-2026 arXiv, Algebra wing).
 *
 * Source: arXiv:2609.07743 (2026).
 *
 * @module departments/mathematics/concepts/mapped-basis-approximation
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 59 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const mappedBasisApproximation: RosettaConcept = {
  id: "math-mapped-basis-approximation",
  name: "Mapped Basis Approximation",
  domain: 'mathematics',
  description:
    "Interpolation fits a function from a chosen space, such as polynomials of fixed degree or translates of a kernel, to values sampled at given nodes. A poor fit is usually repaired by moving nodes, adding data or switching basis. Mapped approximation instead keeps the sampled values fixed and composes the representation with a map. In the fake-nodes construction each basis function b_j becomes b_j(S(x)): one interpolates the same values at the mapped nodes S(x_i) and evaluates the result at S(x). Choosing S to send equispaced nodes to Chebyshev-Lobatto nodes suppresses the Runge phenomenon without resampling. Stefano De Marchi presents rescaled radial basis function interpolation (a normalization of the operator that enforces exact reproduction of constants), variably scaled kernels (a lift of the data to a higher-dimensional manifold determined by a scale function), mapped bases with fake nodes and rational kernel expansions as instances of this one mechanism, in a common notation (arXiv 2609.07743, 2026). Distinct from dual-space interpolation, which unifies Lagrange, Hermite and trigonometric interpolation by reading interpolation conditions as linear functionals: mapped approximation starts from such a problem and changes the approximation space to fit data geometry and regularity.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy the fake-nodes trick is three lines: define S = lambda x: -np.cos(np.pi*(x+1)/2), build scipy.interpolate.BarycentricInterpolator(S(x), f(x)) on equispaced x, and evaluate it at S(t). The samples f(x) never change; a script compares the maximum error with the unmapped fit for the Runge function. Rescaled RBF divides two RBFInterpolator fits, of f and of ones, each with kernel gaussian, a chosen epsilon and degree -1.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ writes a mapped interpolant as a class template holding an interpolant p and a map s, whose operator() returns p(s(t)), so the composition is resolved at compile time. Barycentric weights for the mapped nodes are computed once into a std::vector of double and each evaluation is O(n) with no allocation, while Eigen::LLT factors the kernel matrix for the rescaled and variably scaled variants.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "(defun mapped (interp s) (lambda (x) (funcall interp (funcall s x)))) is the whole idea: a mapped basis is function composition, and closures carry it directly. The fake nodes are (mapcar s xs), the data list ys passes through unchanged, and a rescaled interpolant is (lambda (x) (/ (funcall pf x) (funcall p1 x))). One interpolation routine then serves the polynomial, kernel and rational variants.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-dual-space-interpolation",
      description: "A mapped interpolant inherits well-posedness from the unmapped problem: its collocation matrix is that of the original basis at the mapped nodes, so for a polynomial basis an injective map keeps the problem uniquely solvable.",
    },
    {
      type: "dependency",
      targetId: "math-trig-functions",
      description: "The map S(x) = -cos(pi (x + 1) / 2) that sends equispaced nodes to Chebyshev-Lobatto nodes is a cosine, so the fake nodes are projections of equally spaced points on the unit circle.",
    },
    {
      type: "cross-reference",
      targetId: "math-bernstein-functions-hausdorff-sequences",
      description: "Radial kernels that are completely monotone functions of squared distance are positive definite in every dimension, which is why lifting the data to a higher dimension in a variably scaled kernel keeps the interpolation matrix positive definite.",
    },
    {
      type: "analogy",
      targetId: "math-logarithmic-scales",
      description: "A logarithmic scale is the same move in miniature: no new measurements are taken, and a change of variable turns exponential growth into a straight line that a simple fit captures.",
    },
    {
      type: "analogy",
      targetId: "data-science-bayesian-representer-theorem",
      description: "Mapped-basis approximation composes a fitted space, such as kernel translates, with a map while keeping the sampled values fixed, whereas the Bayesian representer theorem shows that data update only a combination of kernel functions at the design points, leaving the residual at its prior.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
