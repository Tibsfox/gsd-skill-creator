/**
 * Type System Polynomial Time Characterization -- logic concept (arXiv 18-month scan 2025-2026, Applied Logic wing).
 *
 * Source: arXiv:2507.19176 (2025).
 *
 * @module departments/logic/concepts/type-system-polynomial-time-characterization
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 67 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const typeSystemPolynomialTimeCharacterization: RosettaConcept = {
  id: "logic-type-system-polynomial-time-characterization",
  name: "Type System Polynomial Time Characterization",
  domain: 'logic',
  description:
    "A type system characterizes a complexity class when it is sound and complete for that class: every program that type-checks runs within the class's resource bound, and every problem in the class is solved by some program that type-checks. For polynomial time the textbook route restricts how the results of loops or recursion may be reused, as in Bellantoni and Cook's safe recursion, where a value built by a recursion may not control another recursion; this blocks repeated squaring while keeping every polynomial-time function definable. Termination and the time bound then hold by construction. Completeness concerns problems, not programs: whether an arbitrary program runs in polynomial time is undecidable, so some polynomial-time programs are rejected. Weijun Chen, Yuxi Fu and Huan Long (arXiv 2507.19176, 2025) introduce a new imperative programming language grounded in a static type system and establish the equivalence: all definable programs are guaranteed to run in polynomial time, and conversely all problems solvable in polynomial time can be solved by some programs of the language; an interpreter has been implemented. Distinct from descriptive complexity, which captures a class by the logic that defines its properties on finite structures; this captures it by typing programs.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python can prototype such a discipline as a small checker over an abstract syntax tree: dataclasses for Assign, Seq and Loop nodes, a dict mapping each variable to a tier (may bound a loop, or may be updated in one), and a recursive function that rejects any flow from an updated variable into a loop bound. A companion interpreter counts executed steps, so accepted programs can be timed against a polynomial in the input length.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the program tree is a std::variant of node structs visited with std::visit; the checker returns a tier per expression and reports an error when a loop bound depends on a variable assigned inside a loop. An interpreter over the same tree keeps values in a multiprecision integer class and a std::uint64_t step counter, so a test harness can print steps against input bit length for each accepted program.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison expresses the object language as an algebraic data type, for example a type Stmt with constructors Assign, Seq and Loop, and the checker as a pure function from Stmt to Either Text Tiers defined by pattern matching. Evaluation is a second pure function that threads a Nat step count beside the store, so a test can assert that every program the checker accepts stays under a chosen polynomial of the input length on sample inputs.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "logic-descriptive-complexity",
      description: "Descriptive complexity captures a complexity class by the logic that defines its problems on finite structures; a polynomial-time type system captures the class by the programs a static discipline admits, with the bound holding by construction.",
    },
    {
      type: "cross-reference",
      targetId: "logic-primitive-recursion-time-bound-characterization",
      description: "Both characterize a class of computable functions by a resource bound: there a primitive recursive bound on Turing machine running time, here a polynomial bound enforced on every program by the type system.",
    },
    {
      type: "analogy",
      targetId: "logic-guarded-recursion",
      description: "Guarded recursion is a type-based principle that admits recursive definitions without inconsistency; a polynomial-time type system likewise restricts recursion and loops by typing, but the property secured is a running-time bound.",
    },
    {
      type: "cross-reference",
      targetId: "logic-weak-normalization-of-proofs",
      description: "Weak normalization says a proof can be brought to a normal form without detours, a termination guarantee read through proofs as programs; polynomial-time typing strengthens termination to a bound on how long evaluation takes.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
