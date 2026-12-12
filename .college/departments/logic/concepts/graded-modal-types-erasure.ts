/**
 * Graded Modal Types with Erasure -- logic concept (arXiv 18-month scan 2025-2026, Formal Logic wing).
 *
 * Source: arXiv:2603.29716 (2026).
 *
 * @module departments/logic/concepts/graded-modal-types-erasure
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 66 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const gradedModalTypesErasure: RosettaConcept = {
  id: "logic-graded-modal-types-erasure",
  name: "Graded Modal Types with Erasure",
  domain: 'logic',
  description:
    "A graded modal type theory gives every variable a grade recording how it is used. The grades come from a modality structure, a kind of partially ordered semiring: addition combines a variable's uses in two parts of a term, multiplication scales the uses inside an argument by the grade at which a function takes it, and zero marks no use. Under an erasure modality an argument marked erasable is not needed to compute a result and can be deleted before running. Andreas Abel, Nils Anders Danielsson and Oskar Eriksson (arXiv 2603.29716, 2026) present such a theory with dependent types, fully formalized in Agda, establishing subject reduction, consistency, normalization and decidability of definitional equality. They study an extraction function that translates terms to an untyped lambda-calculus and removes erasable content, and for a certain class of modalities they prove extraction sound, in the sense that programs of natural number type have the same value before and after extraction. Distinct from canonical proof nets for linear logic, which treat hypotheses used exactly once, this tracks usage by grades from an ordered semiring in a dependent type theory and adds erasure with a soundness theorem for extraction.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python models a modality as a small class holding the grades and two dict tables, add and mul, for example grades 0, 1 and w with 1 + 1 = w and 0 * g = 0. A usage checker walks a lambda term held as nested tuples and returns a dict from variable name to grade, adding the dicts of an application's parts and scaling the argument's dict by the function's grade. An erase function then drops every argument taken at grade 0.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ encodes grades as enum class Grade { Zero, One, Many } with constexpr operator+ and operator* read from 3x3 std::array tables, so the semiring laws can be checked by static_assert over all triples. Terms are a std::variant of Var, Lam and App nodes; a recursive visitor returns a std::map from variable to Grade, and a second pass rebuilds the term with each Zero-graded argument dropped before evaluation.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison declares type Grade = Zero | One | Many and writes plus and times as pure functions by pattern matching, with a test checking associativity and distributivity over all 27 triples. Terms are a sum type with Var, Lam and App constructors, the Lam carrying a Grade; usage is a pure function to Map Text Grade, and extract returns an untyped term without the Zero-graded arguments, so both can be evaluated and compared.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "logic-canonical-proof-nets-linear-logic",
      description: "Linear logic treats each hypothesis as a resource used exactly once; graded typing generalises that single discipline to grades drawn from an ordered semiring, with erasable arguments as the case studied here.",
    },
    {
      type: "cross-reference",
      targetId: "logic-type-theory-internal-language",
      description: "Both concepts study a type theory as a formal object in its own right; the internal-language view matches types and terms with categorical structure, while grading annotates variables with how they are used.",
    },
    {
      type: "analogy",
      targetId: "logic-guarded-recursion",
      description: "Guarded recursion is a type-based principle that restricts recursive definitions so the system stays consistent; grading is likewise type-based, restricting how variables may be used so that erasable content can be removed safely.",
    },
    {
      type: "cross-reference",
      targetId: "logic-weak-normalization-of-proofs",
      description: "That concept concerns normalizing proofs by removing detours; the formalization establishes normalization for the graded theory, alongside subject reduction, consistency and decidability of definitional equality.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
