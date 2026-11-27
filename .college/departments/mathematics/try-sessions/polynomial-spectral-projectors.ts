/**
 * Polynomial Spectral Projectors try-session (July-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/polynomial-spectral-projectors
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const polynomialSpectralProjectorsSession: TrySessionDefinition = {
  id: "math-polynomial-spectral-projectors-first-steps",
  title: "Spectral Projectors: Decomposing a Matrix with Interpolation Polynomials",
  description:
    "Build the spectral projectors of small matrices by evaluating interpolation polynomials at the matrix, check the resolution A = sum of (lambda_i P_i + N_i) by hand, and read off the classical theorems that the cited paper derives from it.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take A = [[2, 1], [1, 2]]. Find its eigenvalues from the characteristic polynomial, write the two Lagrange basis polynomials for those nodes, p_1(x) = (x - 3)/(1 - 3) and p_3(x) = (x - 1)/(3 - 1), and evaluate each at A (replace x by A and each constant c by c*I).",
      expectedOutcome:
        "The characteristic polynomial is x^2 - 4x + 3 = (x - 1)(x - 3), so the eigenvalues are 1 and 3. P_1 = p_1(A) = (3I - A)/2 = [[1/2, -1/2], [-1/2, 1/2]] and P_3 = p_3(A) = (A - I)/2 = [[1/2, 1/2], [1/2, 1/2]].",
      hint: "p_1 equals 1 at x = 1 and 0 at x = 3; p_3 does the opposite.",
      conceptsExplored: ["math-polynomial-spectral-projectors","math-dual-space-interpolation"],
    },
    {
      instruction:
        "Verify by multiplication that P_1*P_1 = P_1, P_3*P_3 = P_3, P_1*P_3 = 0, P_1 + P_3 = I and 1*P_1 + 3*P_3 = A. Then explain each identity from the polynomials alone, without touching matrix entries.",
      expectedOutcome:
        "All five identities hold. The reasons are polynomial: p_1 + p_3 = 1 and 1*p_1 + 3*p_3 = x, because both sides have degree at most 1 and agree at the two nodes; p_1*p_3 is a multiple of (x - 1)(x - 3), which vanishes at A; and then P_1 = P_1*(P_1 + P_3) = P_1*P_1. The matrix identities are polynomial identities evaluated at A.",
      hint: "Two polynomials of degree at most 1 that agree at two points are equal, and (A - I)(A - 3I) = 0 for this A.",
      conceptsExplored: ["math-polynomial-spectral-projectors","math-dual-space-interpolation"],
    },
    {
      instruction:
        "Use the resolution to compute a function of A. Powers of A act as powers of the eigenvalues on each projector, so A^5 = 1^5*P_1 + 3^5*P_3. Evaluate this, confirm it by repeated multiplication, and then apply the same rule to the characteristic polynomial chi(x) = (x - 1)(x - 3).",
      expectedOutcome:
        "A^5 = P_1 + 243*P_3 = [[122, 121], [121, 122]], matching A^2 = [[5, 4], [4, 5]], A^4 = [[41, 40], [40, 41]] and A^5 = A^4*A. For chi: chi(A) = chi(1)*P_1 + chi(3)*P_3 = 0, and directly A^2 - 4A + 3I = 0. This is the Cayley-Hamilton theorem for A, read off the resolution in one line.",
      hint: "For a diagonalizable matrix, f(A) = sum of f(lambda_i)*P_i for every polynomial f, because P_i*P_j = 0 removes all cross terms.",
      conceptsExplored: ["math-polynomial-spectral-projectors"],
    },
    {
      instruction:
        "Now a matrix that is not diagonalizable: M = [[2, 1, 1], [0, 2, 1], [0, 0, 3]], with minimal polynomial (x - 2)^2 (x - 3). The interpolation conditions now include a derivative: p_3 must vanish to second order at 2 and equal 1 at 3, while p_2 must have value 1 and derivative 0 at 2 and vanish at 3. Find p_3 and p_2, then compute P_3 = p_3(M) and P_2 = p_2(M).",
      expectedOutcome:
        "p_3(x) = (x - 2)^2 and p_2(x) = 1 - (x - 2)^2 = (x - 1)(3 - x). P_3 = (M - 2I)^2 = [[0, 0, 2], [0, 0, 1], [0, 0, 1]] and P_2 = I - P_3 = [[1, 0, -2], [0, 1, -1], [0, 0, 0]]. Both are idempotent, P_2*P_3 = 0, and the nonzero column (2, 1, 1) of P_3 is an eigenvector of M for the eigenvalue 3.",
      hint: "M - 2I = [[0, 1, 1], [0, 0, 1], [0, 0, 1]]. Check that p_2(2) = 1, that the derivative of p_2 at 2 is 0, and that p_2(3) = 0.",
      conceptsExplored: ["math-polynomial-spectral-projectors","math-dual-space-interpolation"],
    },
    {
      instruction:
        "Extract the nilpotent parts N_2 = (M - 2I)*P_2 and N_3 = (M - 3I)*P_3, square N_2, and reassemble 2*P_2 + N_2 + 3*P_3 + N_3. What does N_2 say about diagonalizability?",
      expectedOutcome:
        "N_2 = [[0, 1, -1], [0, 0, 0], [0, 0, 0]] with N_2*N_2 = 0, and N_3 = 0. The sum 2*P_2 + N_2 + 3*P_3 reproduces M, which is the spectral resolution M = sum of (lambda_i P_i + N_i). Because N_2 is not zero, M is not diagonalizable: a matrix is diagonalizable exactly when every N_i vanishes.",
      hint: "2*P_2 = [[2, 0, -4], [0, 2, -2], [0, 0, 0]] and 3*P_3 = [[0, 0, 6], [0, 0, 3], [0, 0, 3]].",
      conceptsExplored: ["math-polynomial-spectral-projectors"],
    },
    {
      instruction:
        "Compare the projectors of a normal and a non-normal matrix. A from step 1 is symmetric. For B = [[1, 1], [0, 3]], which has the same eigenvalues 1 and 3, compute P_1 = (3I - B)/2 and P_3 = (B - I)/2, check the resolution, and compare B*B^T with B^T*B.",
      expectedOutcome:
        "P_1 = [[1, -1/2], [0, 0]] and P_3 = [[0, 1/2], [0, 1]]; they are idempotent, sum to I, and 1*P_1 + 3*P_3 = B, so B is diagonalizable. But they are not symmetric, and B*B^T = [[2, 3], [3, 9]] differs from B^T*B = [[1, 1], [1, 10]], so B is not normal. For the symmetric A both projectors were symmetric, that is, orthogonal projectors. The spectral theorem for normal matrices is this dichotomy: a matrix is normal exactly when all N_i vanish and all P_i are Hermitian.",
      hint: "A projector is orthogonal when it equals its conjugate transpose; otherwise it projects obliquely, along a direction that is not perpendicular to its range.",
      conceptsExplored: ["math-polynomial-spectral-projectors"],
    },
    {
      instruction:
        "Assemble the Jordan-Chevalley decomposition of M from step 5: D = 2*P_2 + 3*P_3 and N = N_2 + N_3. Compute D, check D + N = M and D*N = N*D, and say why D and N are polynomials in M. Then read what the cited paper derives from this single resolution.",
      expectedOutcome:
        "D = [[2, 0, 2], [0, 2, 1], [0, 0, 3]] and N = [[0, 1, -1], [0, 0, 0], [0, 0, 0]], with D + N = M and D*N = N*D = [[0, 2, -2], [0, 0, 0], [0, 0, 0]]. D is diagonalizable, N is nilpotent, and both are polynomials in M because P_2 and P_3 are. The paper (arXiv 2607.20218, 2026) constructs the projectors of a complex square matrix directly from explicit interpolation polynomials and, from the resolution A = sum of (lambda_i P_i + N_i), proves the Primary Decomposition Theorem, the Cayley-Hamilton theorem, criteria for diagonalizability and the spectral theorem for normal matrices by short formal arguments; a weaker form of the construction extends to any perfect field via a Galois invariance argument and produces the Jordan-Chevalley decomposition.",
      hint: "Over a field that lacks the eigenvalues the individual P_i are unavailable, but combinations fixed by conjugation survive: for the real rotation [[0, -1], [1, 0]] the projectors for i and -i are complex conjugates, yet i*P_i - i*P_(-i) is the real matrix itself.",
      conceptsExplored: ["math-polynomial-spectral-projectors","math-complex-numbers"],
    },
  ],
};
