/**
 * Complex-Step Harmonic Reconstruction -- mathematics concept (August-2026 arXiv scan, Complex Analysis wing).
 *
 * Source: arXiv:2608.17924 (2026).
 *
 * @module departments/mathematics/concepts/complex-step-harmonic-reconstruction
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 41 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const complexStepHarmonicReconstruction: RosettaConcept = {
  id: "math-complex-step-harmonic-reconstruction",
  name: "Complex-Step Harmonic Reconstruction",
  domain: 'mathematics',
  description:
    "A holomorphic function f = u + iv has harmonic real and imaginary parts tied together by the Cauchy-Riemann equations u_x = v_y, u_y = -v_x. When f is real on the real axis, v vanishes there and f'(x) = v_y(x, 0): the derivative is the normal derivative of the imaginary part. The complex-step rule approximates f'(x) by Im f(x + ih)/h, the one-sided difference quotient of v across that zero boundary, with error of order h^2 and no subtraction of nearly equal numbers. The same viewpoint rebuilds a harmonic function in the upper half-plane from its boundary values through the Poisson kernel. The paper (arXiv 2608.17924, 2026) derives the complex-step relation from the Cauchy-Riemann equations instead of a Taylor expansion, reads it both as a Cauchy problem and as a reconstruction problem in a strip, and shows that extending the reconstruction to finite measures yields the Stieltjes transform and its inversion formula, the structure by which resolvent matrix elements encode spectral measures. Distinct from Euler's formula, which covers the complex exponential on the unit circle; this concept adds holomorphic structure, harmonic boundary-value problems and reconstruction kernels.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python has complex as a built-in type, so the complex-step rule is one line: f(x + 1j*h).imag / h with h = 1e-20, for any f built from numpy functions that accept complex input. For a symmetric matrix A, e @ numpy.linalg.solve(A - z*I, e) at z = x + 0.05j is a resolvent entry whose imaginary part over pi plots as peaks at the eigenvalues, a numerical Stieltjes inversion to compare with numpy.linalg.eigh.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ expresses the complex step with std::complex<double>: write f as a function template over its scalar type, call it with std::complex<double>(x, h) and return std::imag(result) / h, which stays accurate at h = 1e-20 because nothing is subtracted. Code that calls std::abs or compares values needs care, since those break analyticity. A second loop sums w * y / ((x - t)^2 + y^2) / pi over point masses.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "Common Lisp has complex numbers in its numeric tower, so (/ (imagpart (funcall f (complex x h))) h) is the whole complex-step rule and works on any function built from generic arithmetic such as exp, sin and expt. A higher-order (complex-step f h) returns the derivative as a closure, and a reduce over a list of (weight . location) pairs evaluates a Stieltjes transform and its imaginary part just above the real axis.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "math-euler-formula",
      description: "Euler's formula evaluates the complex exponential off the real axis, which is what the complex step does: for the exponential, Im e^(ih)/h = sin(h)/h, the simplest worked instance of the method.",
    },
    {
      type: "dependency",
      targetId: "math-complex-numbers",
      description: "Evaluating f at x + ih and taking the imaginary part uses only the arithmetic of z = a + bi; this concept adds the Cauchy-Riemann equations that make that imaginary part harmonic.",
    },
    {
      type: "cross-reference",
      targetId: "math-polynomial-spectral-projectors",
      description: "For a symmetric matrix the resolvent is the sum of spectral projectors P_i over (lambda_i - z), so Stieltjes inversion recovers point masses at the eigenvalues with weights e^T P_i e.",
    },
    {
      type: "analogy",
      targetId: "math-bernstein-functions-hausdorff-sequences",
      description: "Both recover a positive measure from a transform: Bernstein's theorem from a Laplace transform whose derivatives alternate in sign, Stieltjes inversion from boundary values of a transform analytic in the upper half-plane.",
    },
    {
      type: "cross-reference",
      targetId: "math-marchenko-pastur-law",
      description: "Complex-step harmonic reconstruction reaches the Stieltjes transform and its inversion formula by extending its reconstruction to finite measures; for the Marchenko-Pastur law the Stieltjes transform method proves optimal convergence of a sample covariance matrix's eigenvalue histogram to a deterministic density.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
