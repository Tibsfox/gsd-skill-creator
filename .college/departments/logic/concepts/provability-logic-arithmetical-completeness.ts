/**
 * Provability Logic Arithmetical Completeness -- logic concept (November-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2611.17165 (2026).
 *
 * @module departments/logic/concepts/provability-logic-arithmetical-completeness
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 57 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const provabilityLogicArithmeticalCompleteness: RosettaConcept = {
  id: "logic-provability-logic-arithmetical-completeness",
  name: "Provability Logic Arithmetical Completeness",
  domain: 'logic',
  description:
    "Provability logic GL is the modal logic whose box is read as 'provable in a formal theory of arithmetic', such as Peano arithmetic. An arithmetical realization assigns an arithmetic sentence to each propositional variable and reads box A as 'the translation of A is provable'. GL adds to the modal logic K the axiom of Löb, box(box A implies A) implies box A; with falsity for A it becomes the second incompleteness theorem: a theory that proves its own consistency is inconsistent. Solovay's arithmetical completeness theorem says that GL derives exactly the modal formulas all of whose realizations are provable in arithmetic, so one decidable propositional logic captures the general laws of formal provability. The classical proof embeds Kripke models into arithmetic. The cited paper (arXiv 2611.17165, 2026) gives an alternative proof that embeds failed proof searches instead; its methodology requires only a well-behaved sequent calculus and does not rely on completeness with respect to Kripke semantics, and it yields a new proof of arithmetical completeness for the logic ER. Distinct from justification logic, which replaces the provability box by explicit proof terms: this concept keeps the box and measures it against arithmetic itself.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python holds a finite GL frame as a dict from each world to the frozenset of its strict successors and a formula as a nested tuple such as ('box', ('var', 'p')). A recursive holds(w, f) evaluates box with all() over the successors, and itertools.product sweeps every valuation of p. A short script confirms Löb's axiom at all worlds of a three-world chain and refutes box p implies p at a dead-end world.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores a frame of up to 64 worlds as a std::array of uint64_t successor masks and the truth set of each subformula as one uint64_t. Box sets bit w exactly when the successors of w, masked with the complement of the argument's truth set, give zero, so evaluation is a bottom-up pass of bitwise operations. A loop over all 2^n truth sets for p reports whether Löb's axiom holds at every world of a strict order.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison declares `type Formula = Var Text | Bot | Imp Formula Formula | Box Formula` and writes backward proof search for a GL sequent calculus as a pure function returning `Either FailedSearch Proof`. A failed search is ordinary immutable data, a tree of the sequents tried, so it can be stored and inspected like a countermodel. A test finds a proof of Löb's axiom and returns a failure for box p implies p.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-justification-logic",
      description: "Justification logic replaces the box read as provable by explicit proof terms t:A; provability logic keeps the bare box, interprets it as the arithmetised provability predicate and asks which modal laws arithmetic proves.",
    },
    {
      type: "cross-reference",
      targetId: "logic-godel-modal-embedding-intuitionistic-logic",
      description: "The Gödel embedding uses the reflexive and transitive box of S4; GL adds the opposite lesson, that a box meaning formal provability cannot be reflexive, since box A implies A is not derivable.",
    },
    {
      type: "dependency",
      targetId: "log-formal-proof-systems",
      description: "Both the provability predicate and the proof search in the new argument presuppose a formal proof system with explicit rules, whose derivations can be coded as numbers and searched backwards from a goal.",
    },
    {
      type: "analogy",
      targetId: "logic-guarded-recursion",
      description: "Guarded recursion admits a self-referential definition only under a guard; GL's Löb axiom has the same shape for provability: box A follows once it is provable that box A implies A.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
