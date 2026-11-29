/**
 * Koopman Generator EDMD Approximation try-session (October-2026 arXiv).
 *
 * @module departments/adaptive-systems/try-sessions/koopman-generator-edmd-approximation
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const koopmanGeneratorEdmdApproximationSession: TrySessionDefinition = {
  id: "adaptive-systems-koopman-generator-edmd-approximation-first-steps",
  title: "Koopman Generator by Regression: What the Dictionary Decides",
  description:
    "Compute the Koopman generator's matrix on small dictionaries by hand, first where the dictionary is closed and the answer is exact, then where it is not and a projection must stand in. The worked numbers are textbook illustrations; the last step states what the cited paper adds.",
  estimatedMinutes: 25,
  prerequisites: [],
  steps: [
    {
      instruction:
        "For dx/dt = -2x the generator acts on an observable f by L f = f'(x) * (-2x). Apply L to the dictionary (1, x, x^2), write the matrix K with L psi = K psi, and use exp(tK) to predict x and x^2 at t = 0.5 from x(0) = 3.",
      expectedOutcome:
        "L 1 = 0, L x = -2x and L x^2 = -4x^2, so K = diag(0, -2, -4). The observables evolve as psi(x(t)) = exp(tK) psi(x(0)): x(0.5) = 3 e^(-1), about 1.104, and x^2 at t = 0.5 is 9 e^(-2), about 1.218, which is the square of x(0.5). A linear matrix on three functions reproduces the flow exactly because their span is closed under L.",
      hint: "Each monomial x^n is an eigenfunction: L x^n = -2n x^n.",
      conceptsExplored: ["adaptive-systems-koopman-generator-edmd-approximation","math-perron-frobenius-flow-semigroup"],
    },
    {
      instruction:
        "Now recover K from data, as gEDMD does. Use the dictionary (x, x^2) and the two sample states x = 1 and x = 2. Build Psi, whose columns are the dictionary at each sample, and dPsi, whose columns are L applied to the dictionary at each sample, then compute K = dPsi * inverse(Psi).",
      expectedOutcome:
        "Psi = [[1, 2], [1, 4]] and dPsi = [[-2, -4], [-4, -16]]. The inverse of Psi is [[2, -1], [-0.5, 0.5]], and the product is K = [[-2, 0], [0, -4]]. Regression on two samples returns the exact generator matrix, because the dictionary is closed. With more samples than functions the inverse becomes a pseudo-inverse and K is the least-squares solution of dPsi = K Psi.",
      hint: "Row one of Psi is x at the samples, row two is x^2. Row one of dPsi is -2x, row two is -4x^2.",
      conceptsExplored: ["adaptive-systems-koopman-generator-edmd-approximation","adaptive-systems-self-tuning-regulator"],
    },
    {
      instruction:
        "Take the nonlinear system dx1/dt = -x1, dx2/dt = -3 (x2 - x1^2) with the dictionary (x1, x2, x1^2). Apply L f = grad f . b to each function, write K, and find its eigenvalues and the eigenfunction for eigenvalue -3.",
      expectedOutcome:
        "L x1 = -x1, L x2 = -3 x2 + 3 x1^2 and L x1^2 = 2 x1 * (-x1) = -2 x1^2, all inside the span, so K = [[-1, 0, 0], [0, -3, 3], [0, 0, -2]] with eigenvalues -1, -3, -2. The function x2 - 3 x1^2 satisfies L (x2 - 3 x1^2) = -3 x2 + 3 x1^2 + 6 x1^2 = -3 (x2 - 3 x1^2), so it decays as e^(-3t) along every trajectory. A nonlinear system has become an exact three-dimensional linear one, because this dictionary happens to be closed under L.",
      hint: "For the eigenfunction try x2 + c x1^2 and solve for c.",
      conceptsExplored: ["adaptive-systems-koopman-generator-edmd-approximation"],
    },
    {
      instruction:
        "Break closure. For dx/dt = -x^3 use the dictionary (x, x^3). Compute L x and L x^3. One of them leaves the span; replace it by its least-squares projection onto span(x, x^3) for states spread uniformly over [-1, 1], and write the resulting K and its eigenvalues.",
      expectedOutcome:
        "L x = -x^3 stays in the span, but L x^3 = -3 x^5 does not. With the integrals of x^2, x^4, x^6, x^8 over [-1, 1] equal to 2/3, 2/5, 2/7, 2/9, the normal equations a/3 + b/5 = 1/7 and a/5 + b/7 = 1/9 give the projection of x^5 as -(5/21) x + (10/9) x^3. So L x^3 is replaced by (5/7) x - (10/3) x^3 and K = [[0, -1], [5/7, -10/3]], with trace -10/3, determinant 5/7 and eigenvalues about -0.230 and -3.103. The matrix is now an approximation whose error is set by the dictionary.",
      hint: "Minimize the integral of (x^5 - a x - b x^3)^2 over [-1, 1]; set the derivatives in a and b to zero.",
      conceptsExplored: ["adaptive-systems-koopman-generator-edmd-approximation"],
    },
    {
      instruction:
        "Compare forecasts. The exact solution of dx/dt = -x^3 is x(t) = x0 / sqrt(1 + 2 x0^2 t). From x0 = 1, tabulate it at t = 1, 4, 12 beside the first entry of exp(tK) (1, 1), the gEDMD forecast of x from step 4.",
      expectedOutcome:
        "The exact values are 0.577, 0.333 and 0.2. The forecast is about 0.732 e^(-0.230 t) + 0.268 e^(-3.103 t), which gives about 0.594, 0.292 and 0.046. The fit is close at first and then far too small: a finite matrix can only produce combinations of exponential modes, while the true solution decays like t^(-1/2). The trajectory never left [-1, 1], so the failure is not extrapolation; it is what the two-function dictionary cannot represent.",
      hint: "With u the forecast of x, u(0) = 1 and du/dt(0) = -1 fix the two coefficients of the exponentials.",
      conceptsExplored: ["adaptive-systems-koopman-generator-edmd-approximation"],
    },
    {
      instruction:
        "Swap the hand-picked dictionary for random features. Keep x, add m functions tanh(w_j x + c_j) with w_j and c_j drawn at random, sample states on [-1, 1], form Psi and dPsi for dx/dt = -x^3, and solve the least-squares problem for K. Read the row of K that belongs to x and compare its product with psi(x) to -x^3 as m grows.",
      expectedOutcome:
        "Because L x is the vector field itself, the row of K for the coordinate x is a least-squares fit of -x^3 by the features, so the generator matrix contains an estimate of the dynamics. The training residual cannot increase when features are added, since the span only grows, and the only computation was a linear solve: the inner weights were drawn, not trained. How they are drawn decides how many features are needed, which is the dictionary-choice problem again; drawing them without looking at the data, as here, is the data-agnostic baseline.",
      hint: "The derivative along the field of tanh(w x + c) is w (1 - tanh(w x + c)^2) * (-x^3).",
      conceptsExplored: ["adaptive-systems-koopman-generator-edmd-approximation","adaptive-systems-internal-model-principle-observers"],
    },
    {
      instruction:
        "Connect to the cited paper. Name the practical difficulty it targets, what it builds, and the four results its abstract reports about accuracy and convergence.",
      expectedOutcome:
        "The difficulty is the choice of dictionary, the finite-dimensional representation of the function space. The paper builds a data-driven random-feature representation for Galerkin approximation methods such as gEDMD; the representation is data-informed, which allows it to improve upon data-agnostic methods. Its numerical experiments show the approach is accurate, and faster than iterative optimization; it proves convergence of the approximation of the vector field and the resulting trajectories; it gives a general convergence criterion for the semigroup generated by the gEDMD approximation; and it gives a counterexample showing that gEDMD does not generally preserve exponential boundedness. Step 5 is a toy reminder of the same caution: a projected generator is a different linear system from the true one.",
      hint: "Steps 2 and 6 are the regression, steps 4 and 5 are the reason convergence statements are needed.",
      conceptsExplored: ["adaptive-systems-koopman-generator-edmd-approximation","adaptive-systems-functional-identifiability"],
    },
  ],
};
