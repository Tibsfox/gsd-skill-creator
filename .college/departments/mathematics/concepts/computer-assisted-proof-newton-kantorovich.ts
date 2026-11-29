/**
 * Computer-Assisted Proof Newton-Kantorovich -- mathematics concept (October-2026 arXiv, Calculus wing).
 *
 * Source: arXiv:2610.36216 (2026).
 *
 * @module departments/mathematics/concepts/computer-assisted-proof-newton-kantorovich
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 68 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const computerAssistedProofNewtonKantorovich: RosettaConcept = {
  id: "math-computer-assisted-proof-newton-kantorovich",
  name: "Computer-Assisted Proof Newton-Kantorovich",
  domain: 'mathematics',
  description:
    "A computer-assisted existence proof turns a numerical approximation into a theorem. Pose F(x) = 0 in a Banach space, compute an approximate zero x0, pick an injective approximate inverse A of DF(x0), and form the Newton-like map T(x) = x - A F(x), whose fixed points are the zeros of F. The Newton-Kantorovich argument needs two bounds: Y on the norm of A F(x0), and Z(r) on the norm of DT on the r-ball about x0. If Y + Z(r) r < r, T contracts that ball into itself, so it contains exactly one zero. Interval arithmetic makes both bounds rigorous, so the computation is part of the proof. To the authors' knowledge the source gives the first computer-assisted proofs of existence of periodic solutions of state-dependent delay differential equations outside perturbative regimes: a trigonometric polynomial approximation, a Newton-Kantorovich argument in the space of C^1 periodic functions, and rigorous enclosures of Fourier coefficients obtained by adapting validated discrete Fourier transform techniques (arXiv 2610.36216, 2026). Distinct from AI-verified proof, where an AI-proposed proof is checked formally: here numerical enclosures verify the hypotheses of a fixed-point theorem.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the mpmath library supplies interval arithmetic through its iv context: iv.mpf('1.4') is an interval and each operation rounds outward, so the result encloses the exact value. A short program evaluates Y = |A f(x0)| and Z(r) = |1 - A f'(x)| over the ball as intervals, tests that the upper end of Y + Z(r) r - r is negative, and prints r; a passing test proves a zero lies within r of x0.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ expresses the same check with Boost.Interval: boost::numeric::interval<double> overloads the arithmetic operators and controls the floating-point rounding mode so that each result encloses the exact one. A program keeps the coefficients of the approximate solution in a std::vector of intervals, evaluates the defect bound Y and the derivative bound Z, and returns true only if upper(Y + Z * r - r) is negative.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp an interval is a cons of two exact rationals, (lo . hi), and Common Lisp's built-in ratio type makes (* 7/20 1/25) exactly 7/500, so no rounding error enters at all. Define (i+ a b) and (i* a b) on such pairs; then (certify f df a x0 r) computes the bounds Y and Z as intervals and returns T when the upper end of Y + Z r lies below r, which is the checked hypothesis of the contraction argument.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-ai-verified-proof",
      description: "AI-verified proof pairs an AI-proposed argument with formal verification; here the machine's role differs, since rigorous numerical enclosures verify the hypotheses of an analytic fixed-point theorem around a computed approximate solution.",
    },
    {
      type: "dependency",
      targetId: "math-trig-functions",
      description: "The approximate solution is a trigonometric polynomial, a finite sum of the sines and cosines taught there, and the proof rests on rigorous enclosures of the Fourier coefficients of the terms in which the solution is evaluated at a time that itself depends on the solution.",
    },
    {
      type: "cross-reference",
      targetId: "math-equivariant-hopf-wave-selection",
      description: "Hopf bifurcation theory yields oscillations born where a steady state loses stability, a local analytic result; a Newton-Kantorovich computer-assisted proof certifies one specific periodic solution wherever a numerical approximation is accurate enough for the inequality Y + Z(r) r < r to hold.",
    },
    {
      type: "analogy",
      targetId: "logic-local-completeness-abstract-interpretation",
      description: "Abstract interpretation executes a program over an abstract domain such as intervals, each standing for a set of concrete states; interval arithmetic encloses real numbers in the same sound way, which makes the computed bounds rigorous.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
