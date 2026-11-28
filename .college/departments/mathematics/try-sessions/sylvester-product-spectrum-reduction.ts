/**
 * Sylvester Product Spectrum Reduction try-session (August-2026 arXiv scan).
 *
 * @module departments/mathematics/try-sessions/sylvester-product-spectrum-reduction
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const sylvesterProductSpectrumReductionSession: TrySessionDefinition = {
  id: "math-sylvester-product-spectrum-reduction-first-steps",
  title: "Sylvester's Theorem: Shrinking a Factored System Exactly",
  description:
    "Verify on the smallest example that XY and YX share their nonzero eigenvalues, then use a three-factor product to get a 3 x 3 spectrum, its eigenvectors, a shifted solve and an ODE solution from 2 x 2 work.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Let X be the column (1, 2)^T and Y the row (3, 4). Compute the 2 x 2 matrix XY and the 1 x 1 matrix YX, and find the eigenvalues of each.",
      expectedOutcome:
        "XY = [[3, 4], [6, 8]] and YX = [11]. XY has trace 11 and determinant 24 - 24 = 0, so its eigenvalues are 11 and 0. The nonzero eigenvalue 11 is shared; the extra eigenvalue of the larger product is 0.",
      hint: "For a 2 x 2 matrix the eigenvalues sum to the trace and multiply to the determinant.",
      conceptsExplored: ["math-sylvester-product-spectrum-reduction"],
    },
    {
      instruction:
        "See why. Check that v = (1, 2)^T is an eigenvector of XY with eigenvalue 11, then compute w = Yv and apply YX to it. Write the general argument: if XYv = lambda v with lambda nonzero, what does YX do to Yv, and why is Yv not zero?",
      expectedOutcome:
        "XYv = (3 + 8, 6 + 16) = (11, 22) = 11v. Then w = Yv = 11 and YXw = 11 * 11 = 121 = 11w. In general YX(Yv) = Y(XYv) = lambda Yv, and Yv cannot be zero because then lambda v = XYv would be zero. Swapping the roles of X and Y gives the converse, so the nonzero eigenvalues coincide.",
      hint: "Multiply the equation XYv = lambda v on the left by Y and regroup.",
      conceptsExplored: ["math-sylvester-product-spectrum-reduction"],
    },
    {
      instruction:
        "Build a three-factor product of your own. Take T = [[1, 0], [0, 1], [1, 1]], S = [[1, 0], [0, 3]] and W = [[1, 0, 1], [0, 1, 0]]. Compute WT, then B = (WT)S and C = S(WT), then the 3 x 3 matrix A = TSW. Read off the eigenvalues of B and C, and find the characteristic polynomial of A.",
      expectedOutcome:
        "WT = [[2, 1], [0, 1]], B = [[2, 3], [0, 3]] and C = [[2, 1], [0, 3]]: both are triangular with eigenvalues 2 and 3. A = [[1, 0, 1], [0, 3, 0], [1, 3, 1]] has trace 5, principal 2 x 2 minors summing to 6 and determinant 0 (its third row is the sum of the first two), so its characteristic polynomial is lambda^3 - 5 lambda^2 + 6 lambda and its eigenvalues are 2, 3 and 0.",
      hint: "A = T(SW) and C = (SW)T; A = (TS)W and B = W(TS). Each pair is an XY and a YX.",
      conceptsExplored: ["math-sylvester-product-spectrum-reduction"],
    },
    {
      instruction:
        "Lift eigenvectors from the small space. Find eigenvectors c of C for the eigenvalues 2 and 3, form x = Tc for each, and verify Ax = lambda x. Why does T do the lifting from C?",
      expectedOutcome:
        "C has eigenvectors c = (1, 0) for 2 and c = (1, 1) for 3. Then T(1, 0) = (1, 0, 1) with A(1, 0, 1) = (2, 0, 2), and T(1, 1) = (1, 1, 2) with A(1, 1, 2) = (3, 3, 6). The lift works because A(Tc) = T(SWT)c = T(Cc) = lambda Tc. From an eigenvector b of B the lift is x = TSb instead.",
      hint: "(C - 3I)c = 0 reads -c1 + c2 = 0.",
      conceptsExplored: ["math-sylvester-product-spectrum-reduction","math-polynomial-spectral-projectors"],
    },
    {
      instruction:
        "Solve a shifted system through the small matrix. For (A - I)x = f with f = (1, 0, 0), set y = Wx, show that (B - I)y = Wf, solve that 2 x 2 system, and recover x = TSy - f. Verify the answer in the full 3 x 3 system.",
      expectedOutcome:
        "Wf = (1, 0) and B - I = [[1, 3], [0, 2]], so y = (1, 0). Then TSy = (1, 0, 1) and x = (1, 0, 1) - (1, 0, 0) = (0, 0, 1). Check: (A - I)(0, 0, 1) = (1, 0, 0). For a general nonzero shift sigma that is not an eigenvalue, the recipe is (B - sigma I)y = Wf and x = (TSy - f)/sigma.",
      hint: "From TSWx - x = f you get x = TSy - f; apply W to both sides to get an equation for y alone.",
      conceptsExplored: ["math-sylvester-product-spectrum-reduction"],
    },
    {
      instruction:
        "Integrate an ODE through the small model. For x' = Ax with x(0) = (1, 0, 0), show that y = Wx satisfies y' = By, solve it from y(0) = Wx(0), and rebuild x(t) = x(0) + TS times the integral of y from 0 to t. Check that the result satisfies x' = Ax.",
      expectedOutcome:
        "y(0) = (1, 0), and y' = By gives y(t) = (e^(2t), 0). Then x' = TSy = (e^(2t), 0, e^(2t)), so x(t) = ((1 + e^(2t))/2, 0, (e^(2t) - 1)/2). Check: Ax = (x1 + x3, 3x2, x1 + 3x2 + x3) = (e^(2t), 0, e^(2t)). The constant part (1/2)(1, 0, -1) lies in the null space of A; the reduced model never sees it, and the reconstruction restores it.",
      hint: "y' = Wx' = W(TSW)x = (WTS)(Wx).",
      conceptsExplored: ["math-sylvester-product-spectrum-reduction","math-exponential-decay"],
    },
    {
      instruction:
        "Find the limits of the theorem. (a) Compare the singular values of XY and YX from step 1. (b) Take X = (1, 0)^T and Y = (0, 1): compute XY and YX and compare what each says about the eigenvalue 0. Relate both to what arXiv 2608.00367 says the theorem does and does not settle.",
      expectedOutcome:
        "(a) XY has rank one with singular value |X||Y| = sqrt(5) * 5 = 11.18, while YX has singular value 11: the nonzero eigenvalues agree, the singular values do not. (b) XY = [[0, 1], [0, 0]], a nilpotent Jordan block, while YX = [0]. The paper states that the singular values of A, B, and C do not agree in general, though they do when the bases are orthonormal, and that the theorem leaves undetermined zero-eigenvalue structure, conditioning, and transient behavior.",
      hint: "The singular value of a column times a row is the product of their Euclidean lengths.",
      conceptsExplored: ["math-sylvester-product-spectrum-reduction"],
    },
  ],
};
