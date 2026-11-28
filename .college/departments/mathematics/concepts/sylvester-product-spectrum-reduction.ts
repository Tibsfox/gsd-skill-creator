/**
 * Sylvester Product Spectrum Reduction -- mathematics concept (August-2026 arXiv scan, Algebra wing).
 *
 * Source: arXiv:2608.00367 (2026).
 *
 * @module departments/mathematics/concepts/sylvester-product-spectrum-reduction
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 42 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const sylvesterProductSpectrumReduction: RosettaConcept = {
  id: "math-sylvester-product-spectrum-reduction",
  name: "Sylvester Product Spectrum Reduction",
  domain: 'mathematics',
  description:
    "Sylvester's theorem states that for an m x n matrix X and an n x m matrix Y, the products XY and YX have the same nonzero eigenvalues with the same multiplicities, although the two products differ in size. The reason is short: if XYv = lambda v with lambda nonzero, then Yv is nonzero and YX(Yv) = lambda Yv. When a large matrix factors as A = TSW through an n-dimensional intermediate space, applying the theorem cyclically moves the spectral problem to an n x n matrix, and the substitution y = Wx turns shifted linear systems and the equation x' = Ax into exact n-dimensional problems. The paper (arXiv 2608.00367, 2026), pitched for an upper-level undergraduate course, develops this classical material from first principles: the theorem, applied cyclically, shows that the nonzero spectrum of the large matrix A is completely determined by either of the small matrices B = (WT)S, C = S(WT). It also flags what the theorem leaves undetermined: zero-eigenvalue structure, conditioning, and transient behavior. Distinct from polynomial spectral projectors, which split one square matrix into eigenspace pieces; this concept relates two products of different sizes and shrinks a factored system exactly.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, build T (m x n), S (n x n) and W (n x m) as arrays, form B = W @ T @ S, and compare numpy.linalg.eigvals(B) with numpy.linalg.eigvals(T @ S @ W): the nonzero values match to rounding and the rest sit near zero. A shifted solve uses numpy.linalg.solve(B - sigma*I, W @ f) on the n x n system, then x = (T @ S @ y - f) / sigma, so the m x m matrix is never factored.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ with Eigen, keep the factors as Eigen::MatrixXd T, S, W and never assemble the m x m product. Eigen::EigenSolver on the n x n matrix B = W * T * S returns the nonzero spectrum, and an eigenvector c of C = S * W * T lifts to the full space as T * c. For x' = Ax, integrate y' = By in the small space and accumulate x = x0 + T * S * (integral of y), so each step costs n-dimensional algebra plus one tall product.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a matrix can be a list of rows, with (mat* a b) written as nested mapcar over rows and transposed columns. The cyclic shift is then visible as data: the same three factors multiplied in the orders (T S W), (W T S) and (S W T) give A, B and C. A short program using exact rational arithmetic computes the traces of all three and the determinants of the two small matrices and checks that they agree.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-polynomial-spectral-projectors",
      description: "Spectral projectors split one square matrix by its distinct eigenvalues, whereas Sylvester's theorem transfers the nonzero eigenvalues between two products of different sizes, so a small matrix locates the large matrix's nonzero eigenspaces.",
    },
    {
      type: "analogy",
      targetId: "math-riemannian-active-subspaces",
      description: "Both replace a high-dimensional problem by a few directions, but active subspaces truncate an eigenvalue spectrum and approximate, while a three-factor product confines the action to n dimensions so the reduction is exact.",
    },
    {
      type: "dependency",
      targetId: "math-exponential-decay",
      description: "The reduced system y' = By is solved by exponentials e^(lambda t) in the eigenvalues of B, the matrix form of the scalar rate law behind exponential decay.",
    },
    {
      type: "cross-reference",
      targetId: "math-complex-step-harmonic-reconstruction",
      description: "Shifted systems (A - sigma I)x = f are resolvent solves; the complex-step concept reads resolvent matrix elements as Stieltjes transforms of spectral measures, whose poles away from zero are eigenvalues of the small matrix.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
