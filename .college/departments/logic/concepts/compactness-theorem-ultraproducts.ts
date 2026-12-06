/**
 * Compactness Theorem Ultraproducts -- logic concept (October-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2610.23278 (2026).
 *
 * @module departments/logic/concepts/compactness-theorem-ultraproducts
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 50 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const compactnessTheoremUltraproducts: RosettaConcept = {
  id: "logic-compactness-theorem-ultraproducts",
  name: "Compactness Theorem Ultraproducts",
  domain: 'logic',
  description:
    "The compactness theorem says that a set of first-order sentences has a model whenever each of its finite subsets has a model, so satisfiability of an infinite theory is determined by its finite pieces. A standard proof builds the model as an ultraproduct. An ultrafilter on an index set is a family of subsets, called large, closed under finite intersection and superset and containing exactly one of each subset and its complement. The ultraproduct of a family of structures identifies two sequences when they agree on a large set, and Łoś's theorem states that a first-order sentence holds in it exactly when the set of indices where it holds is large. Kamsma and Tendas (arXiv 2610.23278, 2026) carry this toolkit to enriched logic, an extension of positive (coherent) logic whose arities are objects of a symmetric monoidal closed category V: they define ultraproducts of enriched structures, prove enriched versions of Łoś's theorem, and show that a set of V-enriched sequents has a model internal to V if every finite subset has a model, recovering the classical case when V = Set. Distinct from predicate logic, which names Gödel's completeness and incompleteness theorems; this concept adds compactness and the ultraproduct construction that proves it.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python makes the finite side concrete. Encode the sentences c > n for n = 0, 1, 2, ... as predicates on int; for any finite list of them max(bounds) + 1 is a witness, so every finite subset has a model in the naturals although no single integer satisfies all. Sequences stored as functions on range(n) and compared at one fixed index show an ultraproduct over a principal ultrafilter collapsing to a single factor.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ evaluates a sentence in each of N finite structures and records the indices where it holds in a std::bitset<N>. A principal ultrafilter at k is the predicate bits.test(k), and Łoś's theorem becomes one line: the sentence holds in the ultraproduct exactly when that test succeeds. Enumerating the families of subsets for small N confirms that every ultrafilter on a finite set is principal, so the proof needs infinite index sets.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes a sequence of elements, one per index, as a function Nat -> s and a filter as (Nat -> Boolean) -> Boolean on index predicates. Equality in the ultraproduct is the pure function asking whether the predicate 'the two sequences agree at i' is accepted by the filter; for the principal filter at k it compares the k-th components. A nonprincipal ultrafilter has no such program: its existence is proved from a choice principle.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "log-predicate-logic",
      description: "Compactness is a theorem about models of predicate-logic sentences; it also follows from the completeness theorem named there, taken in its form for sets of sentences (every consistent set has a model), because a derivation of a contradiction uses only finitely many premises.",
    },
    {
      type: "cross-reference",
      targetId: "logic-nonstandard-models-hoare-logic",
      description: "The unintended models of arithmetic cited there are a standard product of compactness: adding a constant above every numeral keeps each finite subset satisfiable, so the whole theory has a model.",
    },
    {
      type: "cross-reference",
      targetId: "logic-gaifman-locality-normal-form",
      description: "Compactness fails when only finite structures are allowed, so finite model theory cannot use it to show a property is not first-order definable; Gaifman locality is a tool that still works there.",
    },
    {
      type: "analogy",
      targetId: "math-stone-duality-relational-extension",
      description: "Ultrafilters of a Boolean algebra are the points of its Stone space, and compactness of propositional logic is the topological compactness of the Stone space of formulas modulo equivalence, which gives the theorem its name.",
    },
    {
      type: "cross-reference",
      targetId: "logic-omitting-types-theorem",
      description: "A standard proof of compactness builds the model as an ultraproduct, where Łoś's theorem says which first-order sentences hold, whereas the omitting types theorem covers models that avoid realizing a type, obtained for Lukasiewicz logic by a refinement of Robinson's infinite forcing.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
