/**
 * Polynomial Spectral Projectors -- mathematics concept (July-2026 arXiv, Algebra wing).
 *
 * Source: arXiv:2607.20218 (2026).
 *
 * @module departments/mathematics/concepts/polynomial-spectral-projectors
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 35 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const polynomialSpectralProjectors: RosettaConcept = {
  id: "math-polynomial-spectral-projectors",
  name: "Polynomial Spectral Projectors",
  domain: 'mathematics',
  description:
    "A spectral projector of a square matrix A is a matrix P_i, one per distinct eigenvalue lambda_i, that is idempotent, annihilates the other projectors, sums with them to the identity, and projects onto the generalized eigenspace of lambda_i. Each P_i is a polynomial in A: factor the minimal polynomial into powers (x - lambda_i)^m_i, pick p_i congruent to 1 modulo its own factor and to 0 modulo the others, an interpolation problem with derivative conditions, and set P_i = p_i(A). With N_i = (A - lambda_i I) P_i nilpotent, the matrix splits as A = sum_i (lambda_i P_i + N_i), and is diagonalizable exactly when every N_i is zero. The paper (arXiv 2607.20218, 2026) constructs the projectors of a complex square matrix directly from explicit interpolation polynomials and proves the Primary Decomposition Theorem, the Cayley-Hamilton theorem, diagonalizability criteria and the spectral theorem for normal matrices from that resolution by short formal arguments; a weaker form extends to any perfect field via a Galois invariance argument and produces the Jordan-Chevalley decomposition. Distinct from Dual-Space Interpolation, which builds interpolants of functions from functionals, this concept evaluates interpolation polynomials at a matrix to decompose the operator itself.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In sympy the projectors are exact: sympy.apart(1/m, x) splits the reciprocal of the minimal polynomial m into partial fractions, and collecting the terms for root lam_i as a_i/(x - lam_i)**m_i gives the interpolation polynomial p_i = a_i*m/(x - lam_i)**m_i. Evaluating p_i at a sympy.Matrix by Horner steps gives P_i; a script asserts P_i*P_i == P_i, P_i*P_j == zeros(n), sum of P_i == eye(n) and A == sum of lam_i*P_i + N_i.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "With Eigen the diagonalizable case is a product loop over Eigen::MatrixXcd: P_i is the product over distinct lam_j != lam_i of (A - lam_j*I)/(lam_i - lam_j), with eigenvalues from Eigen::ComplexEigenSolver, repeats merged. The program checks (P_i*P_i - P_i).norm() and (A - sum of lam_i*P_i).norm() against a tolerance. Nearly equal eigenvalues make the denominators tiny, so exact work swaps the scalar type for a rational such as boost::multiprecision::cpp_rational.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "Common Lisp has exact rationals, so the projectors come out without rounding: store a polynomial as a coefficient list, write (poly-at-matrix p a) by Horner steps over 2D arrays, and build each p_i as a Lagrange product over the other eigenvalues. For the matrix ((2 1) (1 2)) the program returns projectors with entries 1/2 and -1/2, and (equalp (m* p1 p1) p1) returns T, an exact check instead of a floating-point tolerance.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-dual-space-interpolation",
      description: "The polynomials p_i are Lagrange cardinal functions or, for repeated roots, Hermite blending functions: the members paired with point evaluation in the basis dual to the evaluation and derivative functionals at the eigenvalues; substituting the matrix for the variable turns them into the spectral projectors.",
    },
    {
      type: "dependency",
      targetId: "math-complex-numbers",
      description: "The construction is stated over the complex numbers because every polynomial splits there, so each matrix has eigenvalues and its minimal polynomial factors into powers of linear terms to interpolate against.",
    },
    {
      type: "cross-reference",
      targetId: "math-perron-frobenius-centrality",
      description: "For a primitive nonnegative matrix the powers of A divided by the Perron root converge to the rank-one spectral projector of the dominant eigenvalue, whose range is spanned by the centrality vector that power iteration finds.",
    },
    {
      type: "cross-reference",
      targetId: "math-riemannian-active-subspaces",
      description: "An active subspace is spanned by leading eigenvectors of a symmetric matrix of averaged gradient information, so it is the range of a sum of orthogonal spectral projectors, the case the spectral theorem for normal matrices describes.",
    },
    {
      type: "cross-reference",
      targetId: "math-sylvester-product-spectrum-reduction",
      description: "Polynomial spectral projectors resolve a square matrix into projector and nilpotent parts, with diagonalizability holding exactly when every nilpotent part is zero, whereas Sylvester product spectrum reduction determines only the nonzero spectrum of a large factored matrix and leaves zero-eigenvalue structure undetermined.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
