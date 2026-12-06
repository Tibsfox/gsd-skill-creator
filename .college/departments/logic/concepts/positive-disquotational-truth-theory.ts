/**
 * Positive Disquotational Truth Theory -- logic concept (November-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2611.16597 (2026).
 *
 * @module departments/logic/concepts/positive-disquotational-truth-theory
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 58 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const positiveDisquotationalTruthTheory: RosettaConcept = {
  id: "logic-positive-disquotational-truth-theory",
  name: "Positive Disquotational Truth Theory",
  domain: 'logic',
  description:
    "An axiomatic theory of truth extends a base theory of arithmetic with a predicate T applied to codes of sentences. Disquotational axioms are instances of the T-schema: T of the code of A holds if and only if A. Taken for every sentence of the extended language, the schema is inconsistent in classical logic, because a liar sentence equivalent to its own untruth can be built. Positive disquotation keeps only the instances for sentences in which T occurs positively, under an even number of negations; their truth can only grow as the extension of T grows, so a least fixed-point model exists and is the intended one. The cited paper (arXiv 2611.16597, 2026) starts from the theory PUTB, which satisfies semantic conservativity and trustworthiness but fares poorly in proof-theoretic strength compared to reflective truth frameworks, and adds ill-founded reasoning under suitable soundness restrictions, using cyclic proof theory; the resulting CPUTB is sound relative to the minimal fixed-point model and proves the same arithmetical theorems as the impredicative theory ID1. Distinct from cyclic proofs by infinite descent, which supply the non-well-founded proof method: this concept is the truth predicate, its restricted T-schema and its minimal model.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python models a toy language as a dict from sentence names to tuple-built formulas, with ('T', name) for the truth predicate, and writes the jump as a function from a frozenset S to the set of positive sentences true when T is read as S. Iterating from frozenset() until nothing changes returns the least fixed point; iterating from the set of all names returns the greatest, and the two differ on the truth-teller.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ numbers the sentences 0 to N-1 and holds an interpretation of the truth predicate as a std::bitset. Each sentence is a small std::variant tree whose visitor evaluates T(k) by testing bit k, and a positivity check counts the negations above each T node and rejects odd counts. A loop S = jump(S) from the empty bitset stops after at most N strict increases because the jump is monotone, leaving the minimal model.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes `type Sentence = Base Boolean | T Nat | Not Sentence | Or Sentence Sentence` with a pure function `positive` from Sentence to Boolean that tracks negation parity. The jump, from `Set Nat` to `Set Nat`, is a fold over the sentence list, and the least fixed point is a recursive iteration from `Set.empty`. A test that the jump is monotone on positive sentences is cached by content hash until a definition changes.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "logic-cyclic-proofs-infinite-descent",
      description: "Cyclic proofs supply non-well-founded derivations for predicates defined as least ones closed under rules; here that method is the tool that lets a disquotational theory reason about the least fixed point of truth.",
    },
    {
      type: "cross-reference",
      targetId: "log-propositions-truth-values",
      description: "That concept treats truth as a value a proposition has; a truth theory instead makes truth a predicate inside the language, applied to codes of sentences, so the language can say which sentences are true.",
    },
    {
      type: "cross-reference",
      targetId: "logic-many-valued-logic",
      description: "Many-valued logic enlarges the set of truth values, one classic response to the liar; positive disquotation stays two-valued and instead restricts which sentences receive a T-schema instance.",
    },
    {
      type: "analogy",
      targetId: "logic-provability-logic-arithmetical-completeness",
      description: "Provability is definable inside arithmetic and obeys Löb's axiom, so reflection is unprovable; truth is not definable there, so it is added as a new predicate whose disquotation must be restricted to escape the liar.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
