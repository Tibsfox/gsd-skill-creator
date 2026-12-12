/**
 * Marchenko-Pastur Law -- mathematics concept (September-2026 arXiv, Algebra wing).
 *
 * Source: arXiv:2609.11011 (2026).
 *
 * @module departments/mathematics/concepts/marchenko-pastur-law
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 49 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const marchenkoPasturLaw: RosettaConcept = {
  id: "math-marchenko-pastur-law",
  name: "Marchenko-Pastur Law",
  domain: 'mathematics',
  description:
    "For an n by p data matrix X with independent, identically distributed entries of mean zero and variance sigma^2, form the sample covariance matrix S = X^T X/n; its empirical spectral distribution is the histogram of its p eigenvalues. The Marchenko-Pastur law says that as n and p grow with p/n tending to y, this random histogram converges to a deterministic density proportional to sqrt((b-x)(x-a))/x on [a, b], with edges sigma^2 (1 - sqrt(y))^2 and sigma^2 (1 + sqrt(y))^2, plus an atom of mass 1 - 1/y at zero when y exceeds one. Noise alone thus spreads sample eigenvalues over an interval fixed by y. The paper (arXiv 2609.11011, 2026) uses the Stieltjes transform method to prove optimal convergence of this empirical spectral distribution to the Marchenko-Pastur distribution, gives new results on the rigidity of the eigenvalues and the rate of their convergence, and proves new local laws for a model interpolating between the Marchenko-Pastur distribution, the elliptical law and the circular law. Distinct from complex-step harmonic reconstruction, which covers the Stieltjes transform and how a resolvent encodes the spectral measure of one fixed matrix; this adds the random-matrix limit law itself.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, draw X = rng.standard_normal((n, p)), form S = X.T @ X / n and call np.linalg.eigvalsh(S). For n = 2000 and p = 500 a histogram of the eigenvalues sits on roughly [0.25, 2.25] and follows the density sqrt((b - x) * (x - a)) / (2 * pi * y * x). The empirical Stieltjes transform is np.mean(1 / (lam - z)), to be compared with the root of y*z*m**2 + (z + y - 1)*m + 1 = 0 returned by np.roots.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ with Eigen, fill a MatrixXd X from std::normal_distribution driven by std::mt19937_64, form S = X.transpose() * X / n, and run SelfAdjointEigenSolver with the EigenvaluesOnly flag. The eigenvalues come back in increasing order, so the k-th one can be compared directly with the k/p quantile of the limit law, and a std::complex accumulator evaluates the Stieltjes transform, the mean of 1 / (lambda - z), at z = E + i*eta.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "Common Lisp has complex numbers built in, so the density comes straight from the self-consistent equation: solve y z m^2 + (z + y - 1) m + 1 = 0 by the quadratic formula, where (sqrt -3) already returns a complex number, keep the root with positive imaginary part, and return (/ (imagpart m) pi). Wrapping this in (defun mp-density (y) (lambda (x) ...)) gives one closure per aspect ratio, to be mapped over a grid of x values.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-complex-step-harmonic-reconstruction",
      description: "The law is proved by showing that the Stieltjes transform of the eigenvalue distribution satisfies a quadratic self-consistent equation and then inverting it; the transform, its inversion and the resolvent reading are developed there for one fixed matrix.",
    },
    {
      type: "dependency",
      targetId: "math-sylvester-product-spectrum-reduction",
      description: "Because X^T X and X X^T share their nonzero eigenvalues, the law for more variables than samples follows from the transposed problem, rescaled, plus an atom of mass 1 - 1/y at zero.",
    },
    {
      type: "cross-reference",
      targetId: "math-generic-chaining-majorizing-measures",
      description: "The largest singular value of a Gaussian data matrix is the supremum of a Gaussian process over pairs of unit vectors; chaining bounds that supremum by a constant multiple of sqrt(n) + sqrt(p), and a Gaussian comparison inequality sharpens the constant to one, consistent with the upper edge.",
    },
    {
      type: "analogy",
      targetId: "data-normal-distribution",
      description: "The bell curve is the universal limit for sums of independent variables whatever their distribution, given finite variance; the Marchenko-Pastur law is the matching universal limit for covariance eigenvalues, depending on the entries only through their variance.",
    },
    {
      type: "analogy",
      targetId: "math-brown-measure-free-probability",
      description: "As the Marchenko-Pastur law is the deterministic density to which the eigenvalue histogram of a sample covariance matrix converges, the Brown measure of free probability is the almost sure limit of empirical eigenvalue distributions of noncommutative polynomials in independent GUE matrices.",
    },
    {
      type: "cross-reference",
      targetId: "math-gaussian-comparison-extreme-eigenvalues",
      description: "The Marchenko-Pastur law fixes the interval over which noise alone spreads sample covariance eigenvalues; Gaussian comparison targets the extreme eigenvalue of a random matrix sum, and its techniques give the first complete proof of Nelson and Nguyen's injectivity conjecture for sparse dimension reduction.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
