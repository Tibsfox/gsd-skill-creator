/**
 * Brown Measure Free Probability try-session (November-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/brown-measure-free-probability
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const brownMeasureFreeProbabilitySession: TrySessionDefinition = {
  id: "math-brown-measure-free-probability-first-steps",
  title: "Brown Measure: Eigenvalue Distributions Without Normality",
  description:
    "Compute a logarithmic potential for small matrices, see it reduce to singular values, then watch random non-normal matrices settle on a deterministic measure in the complex plane.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take the 2 by 2 matrix A with rows (0, 1) and (0, 0), and write A* for its conjugate transpose. Find the eigenvalues of A and its singular values (the square roots of the eigenvalues of A*A). Is A normal, that is, does A A* equal A*A?",
      expectedOutcome:
        "Both eigenvalues are 0, but the singular values are 1 and 0. A A* = diag(1, 0) and A*A = diag(0, 1) differ, so A is not normal: it has no orthonormal eigenbasis, the spectral theorem does not apply, and eigenvalues and singular values carry different information.",
      hint: "A* has rows (0, 0) and (1, 0); multiply out both products.",
      conceptsExplored: ["math-brown-measure-free-probability"],
    },
    {
      instruction:
        "For an n by n matrix A with eigenvalues lambda_1, ..., lambda_n define the logarithmic potential L(z) = (1/n) log|det(A - z)|, the average of log|z - lambda_i|, where A - z means A minus z times the identity. For A = diag(1, -1) compute L(0) and L(3). Then use the fact that the gradient of log|z| has flux 2 pi through every circle about 0 to say what the Laplacian of L divided by 2 pi is.",
      expectedOutcome:
        "L(0) = (log 1 + log 1)/2 = 0 and L(3) = (log 2 + log 4)/2 = (log 8)/2, about 1.040. The function log|z| is harmonic away from 0 and its gradient, of length 1/r, has flux (1/r) * 2 pi r = 2 pi, so its Laplacian is 2 pi times a unit point mass at 0. Hence the Laplacian of L over 2 pi puts mass 1/n at each eigenvalue: for a matrix the Brown measure is the empirical eigenvalue distribution.",
      hint: "By the divergence theorem the integral of a Laplacian over a disc equals the flux of the gradient through its boundary circle.",
      conceptsExplored: ["math-brown-measure-free-probability","math-complex-numbers"],
    },
    {
      instruction:
        "Show that |det(A - z)| is the product of the singular values of A - z, and check it for the matrix of step 1 at z = 1: compute M = A - I with I the identity, the Hermitian matrix H obtained by multiplying the conjugate transpose of M by M, the eigenvalues of H and the singular values of M.",
      expectedOutcome:
        "M has rows (-1, 1) and (0, -1) and determinant 1. H has rows (1, -1) and (-1, 2), with trace 3 and determinant 1, so its eigenvalues are (3 + sqrt 5)/2 and (3 - sqrt 5)/2, about 2.618 and 0.382; the singular values of M are about 1.618 and 0.618 and their product is 1. Thus L(1) = (log 1.618 + log 0.618)/2 = 0 = log|1|: the potential of a non-normal matrix is computed from Hermitian data, the singular values of A - z.",
      hint: "det(H) = |det M|^2, and det(H) is the product of the squared singular values of M.",
      conceptsExplored: ["math-brown-measure-free-probability","math-marchenko-pastur-law"],
    },
    {
      instruction:
        "Sample an n by n matrix with independent complex Gaussian entries of mean 0 and variance 1/n, with n = 500, and plot its eigenvalues. With this normalisation the eigenvalue distribution converges to the uniform measure on the unit disc, the Brown measure of the limiting operator, whose potential is L(z) = (|z|^2 - 1)/2 inside the disc and log|z| outside. Verify that this L gives density 1/pi inside and 0 outside, and predict the fraction of eigenvalues with |z| at most 1/2.",
      expectedOutcome:
        "|z|^2 = x^2 + y^2 has Laplacian 4, so L has Laplacian 2 inside the disc and density 2/(2 pi) = 1/pi, the uniform density on a disc of area pi. Outside, log|z| is harmonic, so the density is 0, and the two formulas agree at |z| = 1, where both equal 0. The disc of radius 1/2 has a quarter of the area, so about 25 percent of the eigenvalues, about 125 of 500, fall in it.",
      hint: "In numpy: G = (rng.standard_normal((n, n)) + 1j * rng.standard_normal((n, n))) / np.sqrt(2 * n), then np.linalg.eigvals(G).",
      conceptsExplored: ["math-brown-measure-free-probability"],
    },
    {
      instruction:
        "Let J be the n by n matrix with ones just above the diagonal and zeros elsewhere, and let J_eps be J with its bottom-left entry changed to eps. Show that the eigenvalues of J_eps solve z^n = eps, and compute their modulus for (n, eps) = (4, 1e-4), (100, 1e-10) and (1000, 1e-10).",
      expectedOutcome:
        "Expanding det(z - J_eps) along the first column gives z^n - eps, so the eigenvalues are the n-th roots of eps, equally spaced on a circle of radius eps^(1/n): 0.1, about 0.794 and about 0.977. J itself has only the eigenvalue 0, yet a perturbation of size 1e-10 moves the whole spectrum nearly to the unit circle. Eigenvalues of non-normal matrices are unstable under small perturbations, which is why limits of eigenvalue distributions need control of the smallest singular values.",
      hint: "The modulus is eps^(1/n) = 10^(log10(eps)/n).",
      conceptsExplored: ["math-brown-measure-free-probability"],
    },
    {
      instruction:
        "Let X and Y be independent n by n GUE matrices, normalised so that each is Hermitian with entries of variance 1/n, with n = 500. Plot the eigenvalues of the two polynomials X + iY and XY. For the first, predict the shape and radius of the cloud; for the second, explain the symmetry you see. A star again denotes the conjugate transpose, as in step 1.",
      expectedOutcome:
        "X + iY has independent complex Gaussian entries of variance 2/n, so it is sqrt(2) times a matrix of the kind in step 4 and its eigenvalues fill a disc of radius about sqrt(2), about 1.414. XY is not Hermitian, since (XY)* = YX. Its cloud is symmetric about the real axis, because the eigenvalues of (XY)* are the conjugates of those of XY while YX has the same eigenvalues as XY. Fresh samples give nearly the same clouds.",
      hint: "Build X = (G + G*)/sqrt(2) with G sampled as in step 4, and Y the same way from an independent G.",
      conceptsExplored: ["math-brown-measure-free-probability","math-sylvester-product-spectrum-reduction"],
    },
    {
      instruction:
        "Read the abstract of arXiv 2611.12785. State its main theorem in the language of steps 2 to 6, and list what it adds about the spectrum, the support of the Brown measure and its computation.",
      expectedOutcome:
        "Main theorem: for every noncommutative polynomial in independent GUE matrices, the empirical eigenvalue distribution converges almost surely to the Brown measure of the same polynomial in free semicircular variables, the Gaussian case of a conjecture of Belinschi, Śniady and Speicher. The spectrum also converges almost surely in Hausdorff distance to the spectrum of the limiting operator, so that the spectral radius converges as well; deviations have probability smaller than every inverse power of the matrix size. The support of the Brown measure of every polynomial in free semicircular variables is its whole spectrum, and an algorithm, with a convergence guarantee, computes the limiting Brown measure from matrices whose size depends only on the polynomial.",
      hint: "Step 5 shows why a least-singular-value bound is the usual obstacle; the abstract says a holomorphic rotation introduces an independent Ginibre component and yields the almost-sure limit without a least-singular-value bound for the original GUE polynomial.",
      conceptsExplored: ["math-brown-measure-free-probability"],
    },
  ],
};
