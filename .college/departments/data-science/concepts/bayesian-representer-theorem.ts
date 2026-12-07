/**
 * Bayesian Representer Theorem -- data-science concept (December-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2612.00717 (2026).
 *
 * @module departments/data-science/concepts/bayesian-representer-theorem
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 79 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const bayesianRepresenterTheorem: RosettaConcept = {
  id: "data-science-bayesian-representer-theorem",
  name: "Bayesian Representer Theorem",
  domain: 'data-science',
  description:
    "Assume a regression function f has a mean-zero Gaussian process prior with covariance kernel k, and we observe y_i = f(x_i) plus noise independent of f at n design points. Write f as its conditional expectation given f(x_1), ..., f(x_n), which is a linear combination of the kernel functions k(., x_i), plus a residual process. Under a Gaussian prior the two parts are independent, and because the data depend on f only through its design-point values, the posterior factorizes: an n-dimensional component is updated by the data, while the residual keeps exactly its prior distribution. The cited paper establishes this as the Bayesian representer theorem, recovers the classical representer theorem for penalized least squares in a reproducing kernel Hilbert space as a corollary by taking posterior means, proves that, under mild conditions, the property holds for every design if and only if the prior is a Gaussian process, and analyzes the posterior as the prior variance tends to infinity, the design becomes dense and the prediction point moves away from the data (arXiv 2612.00717, 2026). Distinct from mapped-basis approximation, which reshapes a deterministic interpolant by composing it with a map, this concept describes the whole posterior and identifies the part the data never reach.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python with numpy, build the Gram matrix K = k(X, X), solve alpha = np.linalg.solve(K + s2 * np.eye(n), y), and the posterior mean at new points is k(Xs, X) @ alpha, a sum of kernel bumps; scikit-learn's GaussianProcessRegressor stores this vector as alpha_. To check the split, sample prior paths with np.random.multivariate_normal, form f(Xs) - k(Xs, X) K^-1 f(X), and confirm its covariance with f(X) is near zero.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ with Eigen, hold the Gram matrix in a MatrixXd, factor K + sigma^2 I once with Eigen::LLT, and solve for the coefficient vector alpha; the posterior mean at a test point is a dot product of alpha with the VectorXd of kernel values k(x, x_i). The residual variance k(x, x) - k_x^T K^-1 k_x needs one solve against a Cholesky factor of K, and it is the part of the posterior variance the data leave unchanged.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison, write the kernel as a pure function Float -> Float -> Float and the design as a List Float; a small Gaussian elimination over immutable lists gives the coefficients, and the posterior mean is a fold summing alpha_i times k x x_i. Since definitions are content-addressed, kernel, design and solver each have a fixed hash, so a test can pin that the posterior mean equals the kernel ridge fit with penalty sigma squared.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "math-mapped-basis-approximation",
      description: "Mapped-basis approximation starts from a deterministic interpolant, such as one built from translates of a kernel fitted to sampled values, and reshapes it by composing the basis with a map. The Bayesian representer theorem instead shows that a kernel-span fit is the posterior mean of a Gaussian process: the kernel ridge fit when there is noise, which becomes the interpolant only in the noise-free limit, with an untouched residual around it.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-improper-prior-proper-approximation",
      description: "Letting the Gaussian process prior variance grow without bound is the flat-prior limit that concept studies: the kernel-span component approaches interpolation of the data while the never-updated residual variance diverges.",
    },
    {
      type: "analogy",
      targetId: "data-science-data-assimilation-4dvar",
      description: "For a linear observation operator H, the 3D-Var analysis adds the increment B H^T (H B H^T + R)^-1 (y - H x^b) to the background. That increment lies in the span of the columns of B H^T, the finite-dimensional counterpart of a kernel-span posterior mean.",
    },
    {
      type: "dependency",
      targetId: "data-science-disintegration-measure-zero-conditioning",
      description: "The decomposition conditions the prior process on its exact values at the design points, an event of probability zero for continuous values, so its conditional expectation and residual rest on conditioning defined by disintegration.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
