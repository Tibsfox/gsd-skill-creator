/**
 * Base-Extension Semantics -- logic concept (October-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2610.23822, arXiv:2611.00030 (2026).
 *
 * @module departments/logic/concepts/base-extension-semantics
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 47 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const baseExtensionSemantics: RosettaConcept = {
  id: "logic-base-extension-semantics",
  name: "Base-Extension Semantics",
  domain: 'logic',
  description:
    "Base-extension semantics is a proof-theoretic semantics: it explains logical consequence by derivability, not by truth in a model. An atomic base is a set of inference rules that mention only atoms. An atom is supported in a base when it is derivable there, and a compound formula by a clause that follows the rules of its connective: an implication is supported when every extension of the base that supports the antecedent also supports the consequent. A formula is valid when every base supports it. A generalised and modular proof-theoretic semantics for sequent systems (arXiv 2610.23822, 2026) indexes support by multisets of atomic resources, guides the clauses by left introduction rules, and establishes soundness and completeness for classical and intuitionistic propositional logic and for multiplicative-additive fragments of classical and intuitionistic linear logic. Towards an Operational Proof-theoretic Semantics (arXiv 2611.00030, 2026) shows that Sandqvist's semantics for intuitionistic propositional logic is executable: bases are logic programs, and intuitionistic validity becomes the success of a single query against the empty program. Distinct from formal proof systems, which covers derivations judged sound or complete against a separately given notion of logical validity, this concept makes derivability from atomic rules the semantics itself.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python stores an atomic base as a set of (frozenset_of_premises, conclusion) pairs and computes its derivable atoms by forward chaining to a least fixed point. Formulas are nested tuples; supports(base, formula) recurses on the connective, and for an implication whose antecedent is an atom it adds that atom as a fact and checks the consequent. A short script confirms that the empty base supports p -> (q -> p) but not p -> q.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ represents a rule as a struct with a std::vector<int> of premises and an int conclusion, and a base as a std::vector of rules, saturating a std::bitset of derived atoms in a loop to a fixed point. An implication goal copies the base, adds the antecedent atom as a premise-free rule and saturates again, so the quantifier over all extensions becomes one hypothetical extension. Formulas are a std::variant walked with std::visit.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes the formulas as a sum type with atom, conjunction and implication cases and keeps a base as an immutable set of rules, so extending a base returns a new value and the old base stays available for comparison. A pure fixed-point function maps a base to its set of derivable atoms, and support is structural recursion on the formula; no ability is needed because checking support performs no effects.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "log-formal-proof-systems",
      description: "Formal proof systems supply derivations built from explicit inference rules; base-extension semantics takes derivability in a system of atomic rules as its primitive and defines the meaning of every connective from it.",
    },
    {
      type: "cross-reference",
      targetId: "logic-weak-normalization-of-proofs",
      description: "Both are proof-theoretic accounts: normalization removes detours, in which an introduction is at once followed by the matching elimination, while base-extension semantics reads each connective's support clause off its inference rules.",
    },
    {
      type: "analogy",
      targetId: "logic-godel-modal-embedding-intuitionistic-logic",
      description: "The Gödel embedding explains intuitionistic logic through S4, whose box is a reflexive and transitive necessity; base-extension semantics explains it through support that must hold in every extension of a base, a reflexive and transitive ordering of bases.",
    },
    {
      type: "cross-reference",
      targetId: "logic-compactness-theorem-ultraproducts",
      description: "The compactness theorem is a model-theoretic result proved through ultraproducts of structures; base-extension semantics works on the proof-theoretic side, where no structures appear and derivability from atomic rules does the semantic work.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
