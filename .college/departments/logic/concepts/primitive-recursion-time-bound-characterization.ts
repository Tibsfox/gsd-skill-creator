/**
 * Primitive Recursion Time Bound Characterization -- logic concept (arXiv 18-month scan 2025-2026, Formal Logic wing).
 *
 * Source: arXiv:2510.18283 (2025).
 *
 * @module departments/logic/concepts/primitive-recursion-time-bound-characterization
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 68 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const primitiveRecursionTimeBoundCharacterization: RosettaConcept = {
  id: "logic-primitive-recursion-time-bound-characterization",
  name: "Primitive Recursion Time Bound Characterization",
  domain: 'logic',
  description:
    "The primitive recursive functions are the functions on natural numbers built from zero, successor and projections by composition and primitive recursion, the scheme f(x, 0) = g(x), f(x, y+1) = h(x, y, f(x, y)). Every one is total and computable, but not conversely: the Ackermann function is computable and grows faster than any primitive recursive function. The time-bound characterization says where the line falls: a Turing computable function is primitive recursive exactly when some Turing machine computing it has running time bounded by a primitive recursive function of the arguments. One direction iterates the machine's one-step function, itself primitive recursive on coded configurations, for the bounded number of steps. A running-time estimate thus becomes a proof of primitive recursiveness. Daniel G. Schwartz (arXiv 2510.18283, 2025) provides a new and more direct proof of this assertion, and detailed proofs of two consequences: the Satisfiability Problem, properly construed as a function of natural numbers, is primitive recursive, and all the problems in NP are similarly primitive recursive. Distinct from descriptive complexity, which characterises complexity classes by the logic needed to define their problems; this adds the primitive recursive functions and their characterisation by a bound on machine running time.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python writes the schemes as higher-order functions: compose(f, *gs) and prim_rec(g, h), where prim_rec returns a function that runs a for loop y times, so every definable function is a nest of bounded for loops with no while. Building add, mul and exp from succ and comparing with a while-based Ackermann shows the divide; a clocked simulator run(step, config, t) is the same bounded loop applied to a machine's step function.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ renders a primitive recursive definition as loops whose trip counts are fixed before entry: for (uint64_t i = 0; i < y; ++i) acc = h(x, i, acc). A template prim_rec<G, H> builds the recursor from two callables, and constexpr lets small values be checked by static_assert. A clocked simulator is one such loop over a struct Config {state, head, tape}, calling a step function t times, where t is itself computed by bounded loops.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison states the recursor as a pure function primRec : (Nat -> Nat) -> (Nat -> Nat -> Nat -> Nat) -> Nat -> Nat -> Nat, defined by recursion on its last argument, with one case for zero and one for a nonzero Nat. Addition, multiplication and exponentiation are then one-line applications of primRec, while Ackermann needs general recursion on a pair. A clocked machine run is a fold of a step function over List.range 0 t.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-descriptive-complexity",
      description: "Descriptive complexity characterises a complexity class by the logic needed to define its problems; this theorem characterises the primitive recursive functions by a bound on running time, placing all of NP inside them.",
    },
    {
      type: "cross-reference",
      targetId: "logic-type-system-polynomial-time-characterization",
      description: "A polynomial-time type system and primitive recursion both guarantee termination by restricting the form of definitions; primitive recursion allows any primitive recursive running time, the type system only polynomial ones.",
    },
    {
      type: "analogy",
      targetId: "log-formal-proof-systems",
      description: "A formal proof system derives conclusions by a mechanical procedure; the primitive recursive schemes are the same kind of explicit rule-based definition, applied to functions on numbers instead of to derivations.",
    },
    {
      type: "cross-reference",
      targetId: "logic-algorithmic-information-conservation",
      description: "Kolmogorov complexity is defined through a universal machine and is not computable, so it lies outside the primitive recursive functions, which the time-bound theorem ties to machines with primitive recursively bounded running time.",
    },
    {
      type: "cross-reference",
      targetId: "logic-universal-total-language-recognizability-limit",
      description: "Primitive recursive functions are total and computable but not conversely, characterized by primitive recursively bounded running time; the universal total language recognizability limit shows a language with only total meanings cannot both describe every total computable object and recognize its valid programs.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
