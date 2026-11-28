/**
 * Equivariant Hopf Wave Selection try-session (August-2026 arXiv scan).
 *
 * @module departments/mathematics/try-sessions/equivariant-hopf-wave-selection
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const equivariantHopfWaveSelectionSession: TrySessionDefinition = {
  id: "math-equivariant-hopf-wave-selection-first-steps",
  title: "O(2)-Hopf Bifurcation: Traveling Wave or Standing Wave?",
  description:
    "Work from a 2x2 Hopf threshold to the two-amplitude normal form on a periodic domain, find the traveling and standing branches by hand, and test their stability from two cubic coefficients.",
  estimatedMinutes: 24,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Start with the smallest Hopf threshold. Take the real 2x2 matrix M with rows (1, -5) and (1, -1). Compute its trace, its determinant and its eigenvalues. A real 2x2 matrix has a purely imaginary pair of eigenvalues exactly when its trace is 0 and its determinant is positive.",
      expectedOutcome:
        "Trace = 0 and determinant = (1)(-1) - (-5)(1) = 4, so the characteristic polynomial is s^2 + 4 and the eigenvalues are +2i and -2i. The linear system oscillates with angular frequency 2 (period pi) and neither grows nor decays: it sits exactly on a Hopf threshold.",
      hint: "The characteristic polynomial of a 2x2 matrix is s^2 - (trace) s + (determinant).",
      conceptsExplored: ["math-equivariant-hopf-wave-selection","math-complex-numbers"],
    },
    {
      instruction:
        "Put the oscillation on a ring 0 <= x < 2 pi. If the equations are unchanged by shifting x and by reflecting x to -x, the spatial modes with wavenumber k and -k share one growth rate, so at threshold two waves appear together: cos(kx - wt) and cos(kx + wt), with k and w positive. Which way does each move, and what is their sum?",
      expectedOutcome:
        "cos(kx - wt) moves right at speed w/k and cos(kx + wt) moves left at the same speed. Their sum is 2 cos(kx) cos(wt): a standing wave whose zeros in x never move. For k = 1 the nodes sit at x = pi/2 and x = 3 pi/2. The symmetry has doubled the critical mode, so two amplitudes are needed, one per direction.",
      hint: "Use cos(A - B) + cos(A + B) = 2 cos(A) cos(B). A crest of cos(kx - wt) satisfies kx - wt = 0.",
      conceptsExplored: ["math-equivariant-hopf-wave-selection","math-trig-functions","math-euler-formula"],
    },
    {
      instruction:
        "Let r1 and r2 (both >= 0) be the amplitudes of the right-moving and left-moving waves. Near onset the cubic normal form reduces to dr1/dt = r1 (L + a r1^2 + b r2^2) and dr2/dt = r2 (L + a r2^2 + b r1^2), where L is the distance past threshold and a, b are real numbers (the real parts of the two cubic coefficients) with a not equal to b. Find every equilibrium.",
      expectedOutcome:
        "Besides the rest state (0, 0) there are two kinds. Traveling wave: one amplitude is zero and the other satisfies r^2 = -L/a. Standing wave: r1 = r2 = r with r^2 = -L/(a + b). For L > 0 the traveling branch exists only if a < 0 and the standing branch only if a + b < 0. No equilibrium has unequal nonzero amplitudes.",
      hint: "If both amplitudes are nonzero both brackets vanish; subtracting them gives (a - b)(r1^2 - r2^2) = 0.",
      conceptsExplored: ["math-equivariant-hopf-wave-selection"],
    },
    {
      instruction:
        "Test stability with numbers. Set L = 1, a = -1, b = -2. Find the traveling wave (r1, 0) and the growth rate of a small r2 added to it, which is L + b r1^2. Then find the standing wave and the two eigenvalues of its linearization, 2 r^2 (a + b) and 2 r^2 (a - b).",
      expectedOutcome:
        "Traveling wave: r1^2 = 1, so r1 = 1; the r2 growth rate is 1 - 2 = -1 and the r1 rate is L + 3 a r1^2 = -2, both negative, so it is stable. Standing wave: r^2 = 1/3, r is about 0.577; the eigenvalues are (2/3)(-3) = -2 and (2/3)(1) = 2/3, one positive, so it is unstable. The system selects a traveling wave.",
      hint: "Linearize each equation about the equilibrium. For the standing wave the Jacobian is 2 r^2 times the matrix with rows (a, b) and (b, a), whose eigenvectors are (1, 1) and (1, -1).",
      conceptsExplored: ["math-equivariant-hopf-wave-selection"],
    },
    {
      instruction:
        "Swap the coefficients: L = 1, a = -2, b = -1. Repeat the two stability tests. Optionally integrate the two amplitude equations from r1 = 0.3, r2 = 0.2 with a few lines of code and watch where the trajectory goes.",
      expectedOutcome:
        "Traveling wave: r1^2 = 1/2 and the r2 growth rate is 1 - 1/2 = 1/2 > 0, so it is unstable. Standing wave: r^2 = 1/3, eigenvalues (2/3)(-3) = -2 and (2/3)(-1) = -2/3, both negative, so it is stable. A numerical run converges to r1 = r2, about 0.577. Exchanging the two coefficients exchanged the selected wave.",
      hint: "Only the order of a and b changed, so a + b is the same and the standing amplitude is unchanged.",
      conceptsExplored: ["math-equivariant-hopf-wave-selection"],
    },
    {
      instruction:
        "Generalize. Using the formulas from the last three steps, show the traveling wave is stable exactly when a < 0 and b < a, and the standing wave exactly when a + b < 0 and b > a. The lines a = 0, a + b = 0 and a = b cut the (a, b) plane into sectors. How many sectors are there, and in how many is some wave stable?",
      expectedOutcome:
        "Three distinct lines through the origin make 6 sectors. A wave is stable in only 2 of them, the two where both branches exist for L > 0 (a < 0 and a + b < 0): the traveling wave wins when b < a and the standing wave when b > a, and they are never both stable. In the other 4 sectors neither branch is stable, and the cubic normal form alone does not say where the system goes.",
      hint: "Traveling wave rates: -2L along r1 and L (a - b)/a across it. Standing wave rates: 2 r^2 (a + b) and 2 r^2 (a - b). A branch that exists only for L < 0 always has a positive rate.",
      conceptsExplored: ["math-equivariant-hopf-wave-selection"],
    },
    {
      instruction:
        "Connect to the paper. The selection problem is now two numbers, but for a real PDE they must be extracted by a center manifold reduction. Read the abstract of arXiv 2608.24376 and list (i) what its closed form formulas take as input, (ii) which conditions make the reduction valid, and (iii) what the two applications are.",
      expectedOutcome:
        "(i) The array of nonlinear PDE coefficients and the spectral data of the linearization: its critical eigenvectors, adjoint eigenvectors and non-critical resolvents. (ii) A structural condition on the principal part of the linearization plus sign conditions on the trace and determinant of its Fourier symbol, the two quantities used in the first step, which yield the resolvent estimate and the spectral gap. (iii) A strain-gradient regularization of the nonlinear p-system, and a first order conservative bilinear family in which every bifurcation scenario allowed by the general classification is realized.",
      hint: "The paper treats two-component systems with conservative polynomial differential nonlinearities on a one-dimensional periodic domain; with two components the Fourier symbol at each wavenumber is a 2x2 matrix.",
      conceptsExplored: ["math-equivariant-hopf-wave-selection","math-polynomial-spectral-projectors"],
    },
  ],
};
