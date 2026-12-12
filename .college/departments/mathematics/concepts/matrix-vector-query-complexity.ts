/**
 * Matrix-Vector Query Complexity -- mathematics concept (arXiv 18-month scan 2025-2026, Algebra wing).
 *
 * Source: arXiv:2602.04842 (2026).
 *
 * @module departments/mathematics/concepts/matrix-vector-query-complexity
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 80 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const matrixVectorQueryComplexity: RosettaConcept = {
  id: "math-matrix-vector-query-complexity",
  name: "Matrix-Vector Query Complexity",
  domain: 'mathematics',
  description:
    "The matrix-vector model measures an algorithm for a linear-algebra problem by the number of products it requests. A is hidden; the algorithm picks a vector v, receives Av (and, in the two-sided model, may also request the transpose of A times a vector), choosing each new vector from the answers so far. Krylov methods such as conjugate gradient live here: after k products they search the span of b, Ab, ..., A^(k-1) b. A lower bound in the model limits every algorithm. The paper (arXiv 2602.04842, 2026) proves two bounds. For any matrix-vector algorithm allowed randomization and products with both a matrix and its transpose, Omega(kappa log(1/epsilon)) products are necessary to solve a linear system with condition number kappa to accuracy epsilon, matching an upper bound for conjugate gradient on the normal equations. One-sided algorithms, which lack the transpose, must use n products for an n x n system, even when the problem is perfectly conditioned. Both results include explicit constants that match known upper bounds up to a factor of four. Distinct from smoothed analysis, which averages one algorithm's cost over random input perturbations: this adds a query model whose lower bounds hold for all algorithms.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In scipy the model is literal: scipy.sparse.linalg.LinearOperator wraps a matvec and an optional rmatvec, and solvers such as cg or lsqr see the matrix through nothing else. Wrap both callbacks in a counter, solve a system built with numpy from prescribed singular values, and print the number of products used against kappa * log(1/eps); omitting rmatvec gives the one-sided model that the n-product bound concerns.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the oracle is a callable, for example std::function<void(const Vec&, Vec&)> for A and a second one for its transpose, and a templated Krylov solver takes the two by reference so it never touches matrix entries. Eigen's matrix-free wrapper pattern does the same with a custom product trait. An atomic counter inside the callable reports the query count, which is the cost measure the lower bounds address.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the hidden matrix is a closure: (make-oracle a) returns a function of a vector that increments a captured counter and returns the product, and the transpose oracle is a second closure over the same matrix. A solver written as (solve oracle b tol) can only funcall it, so the query model is enforced by scope, and (krylov-basis oracle b k) is an iterate-and-collect over the closure whose length is the cost.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-smoothed-analysis-continuous-optimization",
      description: "Smoothed analysis takes the expected cost of one algorithm under random perturbation of the input, while the matrix-vector model bounds from below the number of products any algorithm needs on a worst-case system.",
    },
    {
      type: "dependency",
      targetId: "math-polynomial-spectral-projectors",
      description: "A Krylov iterate is a polynomial in A applied to b, the same matrix-polynomial calculus that builds spectral projectors, and a polynomial of degree k costs exactly k matrix-vector products.",
    },
    {
      type: "cross-reference",
      targetId: "math-sylvester-product-spectrum-reduction",
      description: "Conjugate gradient on the normal equations works with the product of A-transpose and A, whose nonzero eigenvalues equal those of A times A-transpose by Sylvester's theorem and whose condition number is kappa squared.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-optimization-algorithms-as-feedback-systems",
      description: "Both give worst-case statements over a whole class: the feedback view certifies one first-order method over all objectives in a class, and the query model bounds all matrix-vector algorithms over all systems.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
