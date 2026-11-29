/**
 * Computer-Assisted Proof Newton-Kantorovich try-session (October-2026 arXiv).
 *
 * @module departments/mathematics/try-sessions/computer-assisted-proof-newton-kantorovich
 */

import type { TrySessionDefinition } from '../../../college/try-session-runner.js';

export const computerAssistedProofNewtonKantorovichSession: TrySessionDefinition = {
  id: "math-computer-assisted-proof-newton-kantorovich-first-steps",
  title: "Computer-Assisted Proof: From a Decimal Guess to a Theorem",
  description:
    "Prove by hand that x^2 - 2 has exactly one zero within 0.015 of the guess 1.4, using a Newton-like map and two bounds. Then see how a Newton-Kantorovich argument of this kind, checked with rigorous enclosures, proves the existence of periodic solutions of delay equations.",
  estimatedMinutes: 22,
  prerequisites: [],
  steps: [
    {
      instruction:
        "Take f(x) = x^2 - 2 and the decimal guess x0 = 1.4, and compute the residual f(x0). Then take g(x) = x^2 + 0.0001 with the guess 0 and compute g(0). Which function has a real zero near its guess, and can the size of the residual alone tell you?",
      expectedOutcome:
        "f(1.4) = 1.96 - 2 = -0.04 and g(0) = 0.0001. The second residual is 400 times smaller, yet g has no real zero at all, while f has one near 1.4. A small residual is evidence, not a proof.",
      hint: "g(x) is at least 0.0001 for every real x.",
      conceptsExplored: ["math-computer-assisted-proof-newton-kantorovich"],
    },
    {
      instruction:
        "Build the Newton-like map T(x) = x - A f(x) with A = 0.35, a rounded value of 1/f'(1.4) = 1/2.8. Compute T(1.4) and the defect bound Y = |T(1.4) - 1.4| = |A f(1.4)|. Explain why every fixed point of T is a zero of f.",
      expectedOutcome:
        "T(1.4) = 1.4 + 0.35 * 0.04 = 1.414, so Y = 0.014. T(x) = x means A f(x) = 0, and since A = 0.35 is not zero this forces f(x) = 0. A need not be the exact inverse 0.35714...; any nonzero value close to it will do.",
      hint: "A is a tool of the proof, not part of the answer: it only has to be invertible and close to 1/f'(x0).",
      conceptsExplored: ["math-computer-assisted-proof-newton-kantorovich"],
    },
    {
      instruction:
        "Differentiate T: T'(x) = 1 - 2 A x = 1 - 0.7 x. Evaluate it at x0 = 1.4, then bound |T'(x)| for every x with |x - 1.4| <= r. Call the bound Z(r).",
      expectedOutcome:
        "T'(1.4) = 1 - 0.98 = 0.02. For |x - 1.4| <= r the triangle inequality gives |T'(x)| <= 0.02 + 0.7 r, so Z(r) = 0.02 + 0.7 r. Z is small because A nearly inverts f'(1.4), and it grows with r because f' changes across the ball.",
      hint: "Write 1 - 0.7 x = 0.02 - 0.7 (x - 1.4).",
      conceptsExplored: ["math-computer-assisted-proof-newton-kantorovich"],
    },
    {
      instruction:
        "Test the inequality Y + Z(r) r < r for r = 0.014 and for r = 0.015. When it holds, T maps the interval [1.4 - r, 1.4 + r] into itself and shrinks distances by the factor Z(r) < 1, so by the contraction mapping theorem the interval contains exactly one fixed point. State the theorem you have proved.",
      expectedOutcome:
        "r = 0.014: 0.014 + (0.02 + 0.0098)(0.014) = 0.0144172, which exceeds 0.014, so the test fails. r = 0.015: 0.014 + (0.02 + 0.0105)(0.015) = 0.0144575 < 0.015, so it passes. Theorem: f has exactly one zero in [1.385, 1.415]. Indeed the square root of 2 is 1.41421..., at distance 0.01421 from 1.4.",
      hint: "For x in the interval, |T(x) - x0| <= |T(x) - T(x0)| + |T(x0) - x0| <= Z(r) r + Y.",
      conceptsExplored: ["math-computer-assisted-proof-newton-kantorovich"],
    },
    {
      instruction:
        "Repeat the test with the large radius r = 1. What does a pass at a large radius add to the result at r = 0.015? Then return to g(x) = x^2 + 0.0001 at the guess 0 and show that the test fails for every r and every nonzero A.",
      expectedOutcome:
        "r = 1: 0.014 + (0.02 + 0.7)(1) = 0.734 < 1, so the zero is the only one in [0.4, 2.4]: a small radius locates the zero, a large one gives uniqueness on a wide interval. For g, T'(0) = 1 - 2 * A * 0 = 1, so Z(r) >= 1 and Y + Z(r) r >= Y + r > r, because Y = 0.0001 |A| > 0. The method refuses to certify a zero that does not exist.",
      hint: "Z(r) is at least |T'(x0)|, and g'(0) = 0 leaves nothing for A to invert.",
      conceptsExplored: ["math-computer-assisted-proof-newton-kantorovich"],
    },
    {
      instruction:
        "Make the check rigorous. Decimals such as 0.35 and 0.7 are not exact binary floating-point numbers, so redo the r = 0.015 test in exact fractions: A = 7/20, f(x0) = -1/25, r = 3/200. In a program you would instead use interval arithmetic, where each operation returns an interval guaranteed to contain the exact result, and test the upper end.",
      expectedOutcome:
        "Y = (7/20)(1/25) = 7/500 and Z(r) = 1/50 + (7/10)(3/200) = 61/2000. Then Y + Z(r) r = 7/500 + 183/400000 = 5783/400000, while r = 6000/400000, so the inequality holds exactly. With intervals the test is that the upper end of Y + Z(r) r - r is negative; outward rounding can only widen an interval, so it can make the test fail but never pass wrongly.",
      hint: "Put everything over the common denominator 400000.",
      conceptsExplored: ["math-computer-assisted-proof-newton-kantorovich","logic-local-completeness-abstract-interpretation"],
    },
    {
      instruction:
        "Read the source's setting against yours. The unknown is now a periodic function, x0 is a trigonometric polynomial, and the ball lives in the space of C^1 periodic functions. In a state-dependent delay equation the solution is evaluated at a time that itself depends on the solution. Why would a defect bound like your Y need the Fourier coefficients of such terms, and what must hold of the computed coefficients for the proof to stand?",
      expectedOutcome:
        "A defect bound like Y measures how far the trigonometric polynomial is from satisfying the equation, delayed terms included, so when that residual is measured through Fourier coefficients, those of the delayed terms enter it. They must be rigorous enclosures, not floating-point estimates. The paper obtains them by adapting validated discrete Fourier transform techniques for analytic nonlinearities and applies the framework to three examples: a periodically forced toy model, an autonomous scalar equation with two state-dependent delays, and a threshold-type delay model from operon dynamics in gene regulation (arXiv 2610.36216, 2026).",
      hint: "Your 0.04 was an exact residual of a polynomial; for a delayed term the residual itself has to be enclosed.",
      conceptsExplored: ["math-computer-assisted-proof-newton-kantorovich","math-trig-functions"],
    },
  ],
};
