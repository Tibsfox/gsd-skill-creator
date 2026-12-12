/**
 * Z-Transform Convergence Rate Asymptotics -- mathematics concept (arXiv 18-month scan 2025-2026, Complex Analysis wing).
 *
 * Source: arXiv:2507.03404 (2025).
 *
 * @module departments/mathematics/concepts/z-transform-convergence-rate-asymptotics
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 81 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const zTransformConvergenceRateAsymptotics: RosettaConcept = {
  id: "math-z-transform-convergence-rate-asymptotics",
  name: "Z-Transform Convergence Rate Asymptotics",
  domain: 'mathematics',
  description:
    "The z-transform of a sequence a_0, a_1, a_2, ... is here its generating function A(z) = sum of a_k z^k (signal processing uses z^(-k), swapping z for 1/z). Operations on the sequence become algebra on A: a shift gives (A(z) - a_0)/z, a running sum multiplies by 1/(1 - z), and a constant-coefficient linear recurrence makes A a rational function. The asymptotic behaviour of a_k is read from the singularities of A nearest the origin: a simple pole at z = 1/rho gives geometric decay rho^k, while a singularity at z = 1 gives slower, power-law behaviour found by expanding A there. The iterates of a first-order method on a quadratic objective obey linear recurrences, so their errors can be studied this way. The paper (arXiv 2507.03404, 2025) uses the method to derive new asymptotic results for linear models and optimization algorithms: starting from the simplest gradient descent iterations in an infinite-dimensional Hilbert space it shows how the spectral dimension characterizes the convergence behavior, then extends the analysis to Nesterov acceleration, averaging techniques and stochastic gradient descent. Distinct from Kurdyka-Lojasiewicz convergence analysis, which derives rates from a potential-function inequality for nonconvex descent: this reads asymptotic rates from the generating function of the iterates.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In sympy a z-transform is a rational expression: build A = 1/(1 - rho*z), call sympy.series(A, z, 0, 8) to recover the sequence and sympy.apart for the partial fractions whose poles give the rates. Numerically, numpy.roots on the denominator coefficients returns the poles, and 1/min(abs(poles)) is the geometric rate, which a short script checks against the ratio of successive gradient descent iterates on a quadratic.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ a rational generating function is two coefficient vectors, numerator and denominator, and the sequence is recovered by the linear recurrence the denominator encodes, one loop over a std::vector<double> with no allocation. Poles come from the companion matrix of the denominator through Eigen::EigenSolver; the smallest modulus gives the rate, compared in a test with iterates produced by the update loop.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a power series is a lazy stream of coefficients, as in the classic stream exercises: (scale-series c s), (add-series s1 s2) and (mul-series s1 s2) are short recursive definitions, and (invert-unit-series s) turns the denominator 1 - rho z into the stream of powers of rho. The running-sum rule is (mul-series s ones), so averaging an iterate sequence is one composition and the first few terms can be read with a stream-head call.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-kurdyka-lojasiewicz-convergence-analysis",
      description: "Kurdyka-Lojasiewicz analysis gets rates for nonconvex descent from an inequality on a potential function, while the z-transform method gets asymptotic rates on quadratics from the singularities of a generating function.",
    },
    {
      type: "dependency",
      targetId: "math-complex-numbers",
      description: "The generating function is a function of a complex variable z, and the decay rate of the sequence is fixed by the modulus of its singularity nearest the origin.",
    },
    {
      type: "cross-reference",
      targetId: "math-bernstein-functions-hausdorff-sequences",
      description: "Gradient descent error on a quadratic is a sum of k-th powers of numbers in the unit interval weighted by a positive measure, which is a Hausdorff moment sequence of the kind studied there.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-optimization-algorithms-as-feedback-systems",
      description: "Both treat an optimisation method as a linear dynamical system: the feedback view certifies worst-case bounds over a class of objectives by semidefinite programming, the generating function gives asymptotic rates on quadratics.",
    },
    {
      type: "cross-reference",
      targetId: "math-essential-convergence-rate",
      description: "The z-transform method shows how spectral dimension governs gradient descent convergence, reading rates from generating-function singularities; the essential convergence rate treats continuous-time models, whose rates a clock change alters, and, under appropriate discretization assumptions, caps what discretized methods can achieve.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
