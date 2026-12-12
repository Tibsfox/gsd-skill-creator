/**
 * Gaussian Comparison Extreme Eigenvalues -- mathematics concept (arXiv 18-month scan 2025-2026, Algebra wing).
 *
 * Source: arXiv:2603.04365 (2026).
 *
 * @module departments/mathematics/concepts/gaussian-comparison-extreme-eigenvalues
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 85 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const gaussianComparisonExtremeEigenvalues: RosettaConcept = {
  id: "math-gaussian-comparison-extreme-eigenvalues",
  name: "Gaussian Comparison Extreme Eigenvalues",
  domain: 'mathematics',
  description:
    "A comparison theorem bounds a hard random quantity by the same quantity for a simpler model. Take a sum Y of independent random symmetric d-by-d matrices and a Gaussian random matrix Z whose statistics match those of Y. The extreme eigenvalues of Y are not averages of entries, so scalar concentration does not reach them, but Gaussian matrices come with sharp tools: a classical bound says a Gaussian series with fixed symmetric coefficients A_i has expected maximum eigenvalue at most sqrt(2 v log d), where v is the spectral norm of the sum of the squares A_i^2. Joel A. Tropp proves that the maximum eigenvalue of the matrix sum is dominated by the maximum eigenvalue of a Gaussian random matrix whose statistics match the sum, with corollaries for the minimum eigenvalue and the spectral norm (arXiv 2603.04365, 2026); the techniques deliver the first complete proof that a sparse random dimension reduction map has the injectivity properties conjectured by Nelson & Nguyen in 2013. Distinct from the Marchenko-Pastur law, which describes the limiting bulk spectrum of an i.i.d. sample covariance matrix: this adds a domination principle for the extreme eigenvalue of a sum of independent random symmetric matrices.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With numpy, build a random matrix series Y = sum of eps_i * A_i (Rademacher signs) and its Gaussian twin Z = sum of g_i * A_i from the same symmetric coefficients, call numpy.linalg.eigvalsh on each draw, and average the largest eigenvalue over many trials. A short script prints both Monte Carlo means next to sqrt(2*v*log(d)), with v the spectral norm of the sum of A_i @ A_i, to see the Gaussian bound hold for both.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ with Eigen, store each coefficient as an Eigen::MatrixXd, draw signs and normals from std::mt19937 with std::bernoulli_distribution and std::normal_distribution, and read the top eigenvalue from Eigen::SelfAdjointEigenSolver<MatrixXd>::eigenvalues(), which returns them in increasing order. The program accumulates the mean maximum eigenvalue of the sign series and the Gaussian series and compares both with the bound.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the comparison is one higher-order function: (random-series coeffs draw) sums the coefficient matrices scaled by (funcall draw), so passing #'rademacher or #'gaussian swaps the model and nothing else. (mean-top-eigenvalue series trials) maps a symmetric eigensolver over repeated draws; a 2-by-2 case can use the closed form (sqrt (+ (* a a) (* b b))) so the two means are checked without any library.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-marchenko-pastur-law",
      description: "The Marchenko-Pastur law gives the limiting bulk spectrum and its edges for i.i.d. sample covariance matrices, while Gaussian comparison bounds the extreme eigenvalue of a sum of independent random symmetric matrices by a matched Gaussian model.",
    },
    {
      type: "analogy",
      targetId: "math-generic-chaining-majorizing-measures",
      description: "Generic chaining controls the expected supremum of a process through the geometry of its index set; the maximum eigenvalue is such a supremum over unit vectors, and comparison replaces the process by a Gaussian one.",
    },
    {
      type: "cross-reference",
      targetId: "math-effective-resistance-laplacian",
      description: "Spectral sparsification samples edges by effective resistance and then needs an extreme-eigenvalue bound for the resulting sum of independent random Laplacian pieces, the kind of matrix sum that Gaussian comparison addresses.",
    },
    {
      type: "cross-reference",
      targetId: "math-superconcentration-chaos-equivalence",
      description: "Superconcentration studies when a functional such as a top eigenvalue fluctuates far less than the Poincare inequality predicts, whereas Gaussian comparison bounds the size of the extreme eigenvalue itself through a matched Gaussian matrix.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
