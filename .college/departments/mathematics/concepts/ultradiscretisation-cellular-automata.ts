/**
 * Ultradiscretisation Cellular Automata -- mathematics concept (July-2026 arXiv, Calculus wing).
 *
 * Source: arXiv:2607.15627 (2026).
 *
 * @module departments/mathematics/concepts/ultradiscretisation-cellular-automata
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 34 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const ultradiscretisationCellularAutomata: RosettaConcept = {
  id: "math-ultradiscretisation-cellular-automata",
  name: "Ultradiscretisation Cellular Automata",
  domain: 'mathematics',
  description:
    "Ultradiscretisation is a limiting procedure turning a difference equation in positive variables into a piecewise-linear recurrence on integers. Write every variable and parameter as x = exp(X/eps), apply eps*log, and let eps tend to zero from above: products become sums, quotients become differences, and sums become maxima, because eps*log(exp(A/eps) + exp(B/eps)) tends to max(A, B). Subtraction has no image, so the starting discretisation must be sign-free. Integer parameters and initial data stay integer, giving a cellular automaton; applied to a discrete Korteweg-de Vries equation the procedure gives the box-ball system, whose blocks of balls collide like solitons. The paper (arXiv 2607.15627, 2026) notes that in many cases the procedure also yields automata retaining features such as limit cycles of ordinary differential equations, and shows on a simple but generic model that, even from a discrete system whose dynamical features differ from those of its continuum limit, the ultradiscrete limit can be tweaked so that the automaton dynamics is closer to the continuum limit than to the discrete model itself. Distinct from Solitons, which covers solitary waves of continuous equations, this concept is the limiting procedure that builds cellular automata from continuous models.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In numpy the limit is one call: eps*np.logaddexp(A/eps, B/eps) tends to np.maximum(A, B) as eps shrinks, so a sign-free rational map turns into integer code using only maximum, + and -. A short script iterates X = min(X + D, 0) on an int array, overlays eps*np.log(x_n) from the sign-free map x_new = (1 + d)*x/(1 + d*x) to watch the curves converge, and evolves a 0/1 array under the box-ball rule to print two solitons passing through each other.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps the automaton state in std::vector<int> and updates it with std::max, + and - only, so there is no floating point and no rounding drift. A small MaxPlus struct that overloads operator+ as std::max, operator* as + and operator/ as -, with 0 as its unit, lets one function template run the same recurrence on double for the discrete map and on MaxPlus for its ultradiscrete limit, printing both orbits side by side.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp the recurrence is data, so ultradiscretisation is a tree rewrite: (ultradiscretise (quote (/ (* a x) (+ 1 (* d x))))) walks the form, replacing * by +, / by -, + by max and 1 by 0, and signals an error on any subtraction, which makes the sign-free requirement a syntactic check. The rewritten form is wrapped in a lambda, compiled, and iterated on exact integers with (loop repeat n collect ...) to list the orbit.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-solitons",
      description: "The box-ball automaton obtained by ultradiscretising a discrete Korteweg-de Vries equation carries blocks of balls that keep their sizes through collisions and exchange only a phase shift, the cellular-automaton counterpart of soliton scattering.",
    },
    {
      type: "dependency",
      targetId: "math-logarithmic-scales",
      description: "The substitution x = exp(X/eps) is a logarithmic change of scale, so the rule that logarithms turn multiplication into addition is exactly what turns products into sums in the ultradiscrete limit.",
    },
    {
      type: "cross-reference",
      targetId: "math-exponential-decay",
      description: "Under the ultradiscrete substitution, growth or decay at a constant exponential rate becomes a constant integer increment per time step, which is why phases of exponential growth or decay appear as straight-line stretches in orbits of the limiting automaton.",
    },
    {
      type: "analogy",
      targetId: "math-perron-frobenius-flow-semigroup",
      description: "Both study the qualitative dynamics of a nonlinear continuous system through a companion object of a different kind: there a positive, strongly continuous semigroup of contractions on densities, whose strong stability characterises almost global attractivity, here a piecewise-linear integer automaton obtained as a limit.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
