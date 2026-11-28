/**
 * Complex-Step Harmonic Reconstruction try-session (August-2026 arXiv scan).
 *
 * @module departments/mathematics/try-sessions/complex-step-harmonic-reconstruction
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const complexStepHarmonicReconstructionSession: TrySessionDefinition = {
  id: "math-complex-step-harmonic-reconstruction-first-steps",
  title: "Complex-Step Derivatives as Boundary-Value Reconstruction",
  description:
    "Start from a one-line derivative trick, read it through the Cauchy-Riemann equations as boundary data of a harmonic function, then use the same kernels to recover a measure from its Stieltjes transform and a spectral measure from a resolvent.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take f(x) = x^3 at x = 1 with step h = 0.1. Expand (1 + 0.1i)^3 by hand, take the imaginary part and divide by h. Compare with the forward difference (f(1.1) - f(1))/0.1 and with the true derivative 3.",
      expectedOutcome:
        "(1 + 0.1i)^3 = 0.97 + 0.299i, so the complex-step estimate is 0.299/0.1 = 2.99, an error of -0.01 = -h^2. The forward difference gives (1.331 - 1)/0.1 = 3.31, an error of 0.31.",
      hint: "(1 + ih)^3 = 1 + 3ih - 3h^2 - ih^3, so the imaginary part is 3h - h^3.",
      conceptsExplored: ["math-complex-step-harmonic-reconstruction","math-complex-numbers"],
    },
    {
      instruction:
        "Repeat in code for f(x) = exp(x) at x = 0 with the tiny step h = 1e-20, in double precision. Compute the forward difference (exp(h) - 1)/h and the complex-step value Im(exp(ih))/h. Use Euler's formula to say what the second expression equals exactly.",
      expectedOutcome:
        "The forward difference returns 0, because exp(1e-20) rounds to exactly 1 and the subtraction cancels everything. The complex step returns 1.0: by Euler's formula Im(exp(ih)) = sin(h), and sin(h)/h equals 1 to machine precision. Nothing is subtracted, so h can be made far smaller than any finite difference allows.",
      hint: "In Python: cmath.exp(1j * 1e-20).imag / 1e-20.",
      conceptsExplored: ["math-complex-step-harmonic-reconstruction","math-euler-formula"],
    },
    {
      instruction:
        "Read step 1 through the Cauchy-Riemann equations. Write z^3 = u + iv with z = x + iy and find u and v. Check u_x = v_y and u_y = -v_x, check that v is harmonic, and evaluate v and v_y on the real axis y = 0.",
      expectedOutcome:
        "u = x^3 - 3xy^2 and v = 3x^2 y - y^3. Then u_x = v_y = 3x^2 - 3y^2 and u_y = -v_x = -6xy, and v_xx + v_yy = 6y - 6y = 0. On y = 0, v = 0 and v_y = 3x^2 = f'(x): the derivative is the normal derivative of the imaginary part, and v(x, h)/h = 3x^2 - h^2 is its one-sided difference quotient.",
      hint: "A function that is real on the real axis has v(x, 0) = 0, so v(x, h)/h = (v(x, h) - v(x, 0))/h.",
      conceptsExplored: ["math-complex-step-harmonic-reconstruction"],
    },
    {
      instruction:
        "Meet the upper half-plane Poisson kernel P_y(x) = (1/pi) y/(x^2 + y^2), which rebuilds a bounded harmonic function from boundary values g by u(x, y) = integral of P_y(x - t) g(t) dt. Let g be 1 on the interval [-1, 1] and 0 elsewhere, and compute u at the point (0, 1). Then check that P_y(x) + i Q_y(x) = i/(pi z), where Q_y(x) = (1/pi) x/(x^2 + y^2) is the conjugate Poisson kernel.",
      expectedOutcome:
        "u(0, 1) = (1/pi)(arctan(1) - arctan(-1)) = (1/pi)(pi/2) = 1/2: the interval subtends a right angle from the point i, and the value is that angle divided by pi. Multiplying out, i/(pi z) = i(x - iy)/(pi(x^2 + y^2)) = (y + ix)/(pi(x^2 + y^2)), so the Poisson and conjugate Poisson kernels are the real and imaginary parts of one Cauchy-type kernel.",
      hint: "The antiderivative of 1/(t^2 + 1) is arctan(t).",
      conceptsExplored: ["math-complex-step-harmonic-reconstruction","math-complex-numbers"],
    },
    {
      instruction:
        "Replace the boundary function by a measure. For a unit point mass at t = 2 the Stieltjes transform is m(z) = 1/(2 - z). Compute (1/pi) Im m(x + iy) and evaluate it at y = 0.1 for x = 2 and for x = 2.1. What happens as y shrinks to 0?",
      expectedOutcome:
        "(1/pi) Im m(x + iy) = (1/pi) y/((x - 2)^2 + y^2), the Poisson kernel centred at 2. At y = 0.1 it equals 1/(0.1 pi) = 3.183 at x = 2 and 5/pi = 1.592 at x = 2.1, half the peak. Its total area is 1 for every y, so as y goes to 0 it concentrates into the point mass: this is Stieltjes inversion.",
      hint: "1/(2 - x - iy) = (2 - x + iy)/((2 - x)^2 + y^2).",
      conceptsExplored: ["math-complex-step-harmonic-reconstruction"],
    },
    {
      instruction:
        "Do the same for a matrix. For the symmetric matrix A = [[1, 2], [2, 4]] compute the resolvent entry m(z) = e1^T (A - zI)^(-1) e1, split it into partial fractions w1/(l1 - z) + w2/(l2 - z), and compare the weights with the squared first components of the unit eigenvectors.",
      expectedOutcome:
        "det(A - zI) = z(z - 5), so the eigenvalues are 0 and 5 and m(z) = (4 - z)/(z(z - 5)) = (4/5)/(0 - z) + (1/5)/(5 - z). The unit eigenvectors are (2, -1)/sqrt(5) for 0 and (1, 2)/sqrt(5) for 5, with squared first components 4/5 and 1/5. The resolvent entry is the Stieltjes transform of the spectral measure with mass 4/5 at 0 and mass 1/5 at 5.",
      hint: "The (1,1) entry of the inverse of [[1 - z, 2], [2, 4 - z]] is (4 - z) divided by the determinant.",
      conceptsExplored: ["math-complex-step-harmonic-reconstruction","math-polynomial-spectral-projectors"],
    },
    {
      instruction:
        "Line up the two readings of the complex step for a function that is real on the real axis. As a Cauchy problem: which two pieces of data does v carry on the line y = 0? As a strip problem: what are the values of v on the lower edge y = 0 and the upper edge y = h? Then say in which direction steps 4, 5 and 6 moved between the boundary and the interior.",
      expectedOutcome:
        "Cauchy problem: v = 0 and the normal datum v_y = f'(x) on y = 0, so the derivative is read off as a normal datum. Strip problem: v = 0 on y = 0 and v = Im f(x + ih) on y = h, so the finite perturbation supplies upper-boundary data. Step 4 went from boundary values on the real axis into the half-plane; steps 5 and 6 went the other way, recovering a boundary measure as the limit of interior values. This is the organisation of arXiv 2608.17924: complex-step differentiation, harmonic reconstruction, Stieltjes inversion and spectral reconstruction share one complex-analytic structure and differ in the boundary-value problem through which the information is recovered.",
      hint: "The paper states that the strip formulation leads to the strip Poisson and conjugate Poisson kernels and their derivatives.",
      conceptsExplored: ["math-complex-step-harmonic-reconstruction"],
    },
  ],
};
