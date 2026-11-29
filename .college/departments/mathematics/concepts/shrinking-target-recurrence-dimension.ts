/**
 * Shrinking Target Recurrence Dimension -- mathematics concept (October-2026 arXiv, Complex Analysis wing).
 *
 * Source: arXiv:2610.19546 (2026).
 *
 * @module departments/mathematics/concepts/shrinking-target-recurrence-dimension
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 65 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const shrinkingTargetRecurrenceDimension: RosettaConcept = {
  id: "math-shrinking-target-recurrence-dimension",
  name: "Shrinking Target Recurrence Dimension",
  domain: 'mathematics',
  description:
    "A shrinking target set of a map T on a metric space collects the points x whose orbit enters a ball of radius r_n about a prescribed centre y at infinitely many times n, where r_n decreases to zero; a recurrence set collects the points whose orbit returns within r_n of its starting point infinitely often. Both are limsup sets: x belongs when the level-n event holds for infinitely many n. When r_n shrinks fast the sets typically have measure zero by the Borel-Cantelli lemma, and Hausdorff dimension, the exponent s at which s-dimensional Hausdorff measure drops from infinity to zero, measures what is left. The survey (arXiv 2610.19546, 2026) reviews this dimension theory for expanding conformal systems, irrational rotations, affine iterated function systems and matrix transformations, with the comparison of the Hausdorff dimensions of the two classes as a central theme, and includes Hausdorff measure refinements, badly approximating orbits, non-recurrent sets and winning properties. Distinct from the Birkhoff spectrum concept, which computes the dimension of level sets of orbit averages by a variational principle; this concept measures limsup sets of orbits hitting a shrinking target or returning near their start.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the doubling map is exact on fractions.Fraction: iterate x = (2*x) % 1 and test the circle distance from T^n(x) to the centre, or to x itself, against r_n. With centre 0 and r_n = 2**-n, a loop over n builds the level-n intervals around k/2**n (target) and k/(2**n - 1) (recurrence), and summing count * length**s shows the covering sum switching from divergent to convergent at s = 1/2, the upper bound on the dimension.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ represents a point by its binary digits in a std::deque of bool, so the doubling map is pop_front and no floating-point error accumulates along the orbit. A loop over n holds the number of level-n intervals in a std::uint64_t and accumulates count * std::pow(length, s) in long double, printing partial covering sums for several exponents s to locate the critical one where the sums stop growing.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "Lisp rationals are exact, so (mod (* 2 x) 1) iterates the doubling map without rounding and (expt 2 n) stays an exact integer. A function (level-intervals n kind) returns a list of (centre . radius) pairs for kind :target or :recurrence, and (reduce #'+ (mapcar ...)) forms the covering sum. Passing the map as a closure runs the same code on a rotation, where hits depend on x and returns do not.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-thermodynamic-formalism-birkhoff-spectrum",
      description: "Both assign Hausdorff dimensions to measure-zero sets of orbits; the Birkhoff spectrum takes level sets of orbit averages through a variational principle, while shrinking target and recurrence sets are limsup sets of infinitely many close approaches.",
    },
    {
      type: "cross-reference",
      targetId: "math-fractal-geometry",
      description: "Fractal geometry shows iteration of a simple rule producing self-similar structure at every scale; shrinking target sets are fractal sets cut out by iterating a map, and Hausdorff dimension is the number that sizes them.",
    },
    {
      type: "cross-reference",
      targetId: "math-perron-frobenius-flow-semigroup",
      description: "The Perron-Frobenius semigroup follows how a dynamical system transports densities, the behaviour of typical points; shrinking target and recurrence sets isolate exceptional orbits that carry no density and need dimension instead.",
    },
    {
      type: "analogy",
      targetId: "math-kemeny-constant",
      description: "Kemeny's constant averages expected first-hitting times to a target state of a Markov chain; the shrinking target problem asks the deterministic counterpart, how often an orbit hits a target that shrinks with time.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
