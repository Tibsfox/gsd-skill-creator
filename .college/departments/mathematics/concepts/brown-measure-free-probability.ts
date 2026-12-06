/**
 * Brown Measure Free Probability -- mathematics concept (November-2026 arXiv, Complex Analysis wing).
 *
 * Source: arXiv:2611.12785 (2026).
 *
 * @module departments/mathematics/concepts/brown-measure-free-probability
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 76 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const brownMeasureFreeProbability: RosettaConcept = {
  id: "math-brown-measure-free-probability",
  name: "Brown Measure Free Probability",
  domain: 'mathematics',
  description:
    "The Brown measure is the eigenvalue distribution of an operator that need not be normal. For an element a of an algebra with normalised trace tau, the logarithmic potential is L(z) = tau(log|a - z|), where |x| is the positive square root of the adjoint of x times x; the Brown measure is the Laplacian of L divided by 2 pi, a probability measure on the complex plane. For an n by n matrix with trace tr/n it places mass 1/n at each eigenvalue, and for a normal operator it is the spectral distribution. Since L depends only on the singular values of a - z, non-normal problems reduce to Hermitian ones. The paper (arXiv 2611.12785, 2026) proves that, for every noncommutative polynomial in independent GUE matrices, the empirical eigenvalue distribution converges almost surely to the Brown measure of the same polynomial in free semicircular variables, the Gaussian case of a conjecture of Belinschi, Śniady and Speicher. Distinct from the Marchenko-Pastur law, which gives the real-line limit of a sample covariance spectrum through the Stieltjes transform, this concept supplies the complex-plane limit object for non-normal matrices.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy the finite case is direct: np.linalg.eigvals(A) returns the eigenvalues, whose counting measure with mass 1/n each is the Brown measure of A under the trace tr/n. The logarithmic potential at z is np.linalg.slogdet(A - z * np.eye(n))[1] / n, equal to the mean of np.log over the singular values from np.linalg.svd. For a complex Gaussian matrix with entry variance 1/n a scatter plot of the eigenvalues fills the unit disc.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "With the Eigen library, ComplexEigenSolver on a MatrixXcd returns the eigenvalues of a sampled matrix, and JacobiSVD of A - z*I returns the singular values whose mean logarithm is the logarithmic potential at z. A program stores the potential on a square grid in a std::vector of doubles, applies the five-point Laplacian stencil, divides by 2*pi, and compares the resulting density with a two-dimensional histogram of the eigenvalues.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a noncommutative polynomial is an s-expression such as (+ (* x y) (* y y x)), with the order inside a product kept. One tree serves two readings: an evaluator binding x and y to Hermitian random matrices (via a library such as magicl) returns a matrix whose eigenvalues are collected, and a symbolic walker lists the monomials as words. (log-potential a z) averages (log s) over the singular values s of a minus z times identity.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "math-marchenko-pastur-law",
      description: "The Marchenko-Pastur law is the limit of real eigenvalue histograms, recovered from a Stieltjes transform; the Brown measure plays the same role for non-normal matrices in the complex plane, recovered from a logarithmic potential instead.",
    },
    {
      type: "cross-reference",
      targetId: "math-complex-step-harmonic-reconstruction",
      description: "That concept recovers real-line data from the imaginary part of a holomorphic function, as in Stieltjes inversion; the Brown measure recovers a planar measure as the Laplacian of a logarithmic potential that is harmonic off its support.",
    },
    {
      type: "cross-reference",
      targetId: "math-sylvester-product-spectrum-reduction",
      description: "Sylvester's theorem gives the square matrices XY and YX the same eigenvalues, hence one empirical eigenvalue distribution; the Brown measure keeps this symmetry for operators under a trace, where ab and ba have equal Brown measures.",
    },
    {
      type: "cross-reference",
      targetId: "math-gaussian-small-ball-probabilities",
      description: "Proofs that random-matrix eigenvalues converge to a Brown measure usually need the least singular value of a shifted matrix to stay away from zero, a lower-tail estimate of the same kind as a small ball probability.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
