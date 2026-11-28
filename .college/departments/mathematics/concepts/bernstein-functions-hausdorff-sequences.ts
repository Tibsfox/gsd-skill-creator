/**
 * Bernstein Functions and Hausdorff Sequences -- mathematics concept (August-2026 arXiv scan, Calculus wing).
 *
 * Source: arXiv:2608.29449 (2026).
 *
 * @module departments/mathematics/concepts/bernstein-functions-hausdorff-sequences
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 43 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const bernsteinFunctionsHausdorffSequences: RosettaConcept = {
  id: "math-bernstein-functions-hausdorff-sequences",
  name: "Bernstein Functions and Hausdorff Sequences",
  domain: 'mathematics',
  description:
    "A completely monotone function g on the positive half-line has derivatives that alternate in sign: (-1)^k g^(k) is non-negative for every k. A Bernstein function is a non-negative function f whose derivative is completely monotone. By Bernstein's theorem the completely monotone functions are exactly the Laplace transforms of positive measures, which gives every Bernstein function the form a + bt + the integral of (1 - e^(-ts)) against a positive measure. The discrete counterpart replaces derivatives by successive differences, and Hausdorff's theorem identifies the completely monotone sequences as the moment sequences of positive measures on [0, 1]. The survey (arXiv 2608.29449, 2026) models the expected number of types in a sample through Bernstein functions and Hausdorff sequences, relating them to continuous-time Poisson point processes and discrete-time IID processes, and proves that the logistic hapax rate model has a non-negative spectrum and hence defines a Bernstein function, solving an earlier posed problem. Distinct from the tail-integral moment representation, which rewrites the moments of one random variable through its survival function; this concept characterises whole classes of functions and sequences by sign patterns tied to sampling processes.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With sympy, a Bernstein check is a loop: differentiate f symbolically k times, evaluate (-1)**(k-1) * f.diff(t, k) on a grid of positive t and test that it is non-negative, which passes for sqrt(t) and log(1 + t) and fails for tanh(t) at k = 3. On the discrete side, numpy.diff applied repeatedly to V(n) = sum(1 - (1 - p)**n) gives rows of alternating sign, and the k-th difference at n = 0 equals plus or minus sum(p**k).",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ handles the discrete side with a std::vector<double> of type probabilities: one loop fills V[n] as the sum of 1 - std::pow(1 - p, n), and std::adjacent_difference, dropping its first output each pass, builds the difference table that a test asserts alternates in sign row by row. A Monte Carlo check draws tokens with std::discrete_distribution, counts distinct types in a std::set, and compares the mean with V[n].",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "Lisp's exact rationals make the Hausdorff side checkable without rounding: (expected-types probs n) sums (- 1 (expt (- 1 p) n)) over a list of fractions such as 1/2 1/4 1/4, and (differences seq), written as (mapcar #'- (cdr seq) seq), yields each order of difference as exact fractions. A predicate then confirms that order k has sign (-1)^(k-1) and that the first entry of each order is, up to that sign, a power sum of the probabilities.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-tail-integral-moment-representation",
      description: "Both are integral representations against a positive measure, and the layer-cake step links them: integrating 1 - e^(-ts) against a measure equals t times the Laplace transform of that measure's tail.",
    },
    {
      type: "dependency",
      targetId: "math-exponential-decay",
      description: "The building block 1 - e^(-st) is one exponential relaxation toward saturation; a Bernstein function is a positive mixture of such curves over rates s, plus a constant and a linear term.",
    },
    {
      type: "cross-reference",
      targetId: "math-logarithmic-scales",
      description: "The logarithm log(1 + t) is a Bernstein function, with derivatives of alternating sign at every order, so slow logarithmic growth is one member of this class of growth curves.",
    },
    {
      type: "analogy",
      targetId: "math-complex-step-harmonic-reconstruction",
      description: "Both identify a class of functions with positive measures through a transform: Laplace transforms for completely monotone functions here, Stieltjes transforms and their inversion formula there.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
