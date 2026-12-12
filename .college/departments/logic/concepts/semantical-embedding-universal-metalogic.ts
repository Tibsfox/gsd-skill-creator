/**
 * Semantical Embedding Universal Metalogic -- logic concept (October-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2610.08214 (2026).
 *
 * @module departments/logic/concepts/semantical-embedding-universal-metalogic
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 48 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const semanticalEmbeddingUniversalMetalogic: RosettaConcept = {
  id: "logic-semantical-embedding-universal-metalogic",
  name: "Semantical Embedding Universal Metalogic",
  domain: 'logic',
  description:
    "A semantical embedding represents one logic inside another by defining the first logic's semantics as terms of the second. With classical higher-order logic (HOL) as the host, a modal proposition becomes a predicate on possible worlds, each connective becomes a definition (box A holds at a world when A holds at every world accessible from it), and validity becomes truth at all worlds. Questions about the object logic become HOL statements, and another logic is reached by changing definitions or adding a condition on the accessibility relation, so HOL acts as a universal metalogic. Mathematical Proof Assistants for Teaching Logic: The LogiKEy Methodology (arXiv 2610.08214, 2026) reports on teaching logic with this methodology, used for more than a decade in courses, summer schools, and tutorials: a single proof assistant (e.g. Isabelle/HOL), with its automated theorem provers and (counter-)model finders, becomes one environment in which students learn, experiment with, and compare logics, through graded examples reaching modal, dynamic epistemic, deontic and dyadic deontic logic. Distinct from the Gödel modal embedding, which translates one object logic into another preserving provability, this concept hosts many object logics at once by defining their semantics in one higher-order metalogic.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python writes the embedding with higher-order functions: a proposition is a function from worlds to bool, box = lambda R: lambda A: lambda w: all(A(v) for v in W if R(w, v)), and valid = lambda A: all(A(w) for w in W). Looping itertools.product over all 512 relations on three worlds acts as a small counter-model finder: exactly the 64 reflexive relations make box A -> A valid for every proposition A.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ packs a proposition over N worlds into a std::bitset<N> and an accessibility relation into a std::array of N bitsets, one row of successors per world. Negation and conjunction are bitwise operators, box sets bit w when row w is a subset of the proposition, and validity is all(). Enumerating every relation for N = 3 takes 512 iterations and reports a counter-model whenever a candidate axiom fails.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison states the embedding as types: a proposition is World -> Boolean, and box takes a relation World -> World -> Boolean and a proposition and returns a proposition, so the connectives of the object logic are ordinary higher-order definitions. Validity checks a proposition at every world. Each logic is a set of pure definitions; changing the relation or adding a frame condition gives another logic in the same codebase.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "logic-godel-modal-embedding-intuitionistic-logic",
      description: "The Gödel modal embedding translates formulas of one object logic, intuitionistic logic, into another, S4; a semantical embedding instead defines the semantics of many object logics as terms of a single classical higher-order metalogic.",
    },
    {
      type: "cross-reference",
      targetId: "logic-dynamic-epistemic-logic",
      description: "Dynamic epistemic logic is one of the object logics in the paper's graded sequence, reached through the Wise Men puzzle; its knowledge operator can be defined in HOL as a quantifier over the worlds an agent cannot distinguish.",
    },
    {
      type: "cross-reference",
      targetId: "logic-deontic-logic",
      description: "Deontic logic adds an operator O for what ought to be the case; in the paper Chisholm's paradox takes the graded sequence of classroom examples into deontic logic, and from standard to dyadic deontic logic.",
    },
    {
      type: "dependency",
      targetId: "log-predicate-logic",
      description: "Predicate logic supplies predicates, variables and quantifiers; the embedding uses their higher-order extension, in which a proposition is a predicate on worlds and box is defined by quantifying over accessible worlds.",
    },
    {
      type: "cross-reference",
      targetId: "logic-type-theory-internal-language",
      description: "A semantical embedding turns questions about many object logics into statements of one higher-order metalogic inside a single proof assistant, while with a type theory's internal language an argument made inside the type theory is a theorem in every category of its class.",
    },
    {
      type: "analogy",
      targetId: "logic-linear-regime-intensional-semantics",
      description: "A semantical embedding defines box in higher-order logic as truth at every accessible world; linear regime intensional semantics finds that, in vector spaces, such a modal over two or more accessible indices becomes a linear accumulation followed by a decision.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
