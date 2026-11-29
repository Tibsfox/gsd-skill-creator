/**
 * Gödel Modal Embedding of Intuitionism -- logic concept (September-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2609.24673 (2026).
 *
 * @module departments/logic/concepts/godel-modal-embedding-intuitionistic-logic
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 44 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const godelModalEmbeddingIntuitionisticLogic: RosettaConcept = {
  id: "logic-godel-modal-embedding-intuitionistic-logic",
  name: "Gödel Modal Embedding of Intuitionism",
  domain: 'logic',
  description:
    "The Gödel modal embedding is a translation that sends each formula of intuitionistic logic to a formula of the modal logic S4, whose box operator is a reflexive and transitive necessity, so that a formula is intuitionistically provable exactly when its translation is provable in S4. One standard form puts a box in front of every atom and every implication and leaves conjunction, disjunction and falsum unchanged. Reading the box as 'it is provable that' turns intuitionistic truth into classical provability. Soundness says theorems are sent to theorems; faithfulness is the converse. The cited document (arXiv 2609.24673, 2026) is an English translation of Maehara's 1954 paper; its abstract recounts that Gödel's original publication proved only soundness for intuitionistic propositional logic, that McKinsey and Tarski proved the converse fifteen years later, and that Maehara independently obtained the same results using proof-theoretic methods, even extending the embedding to one from intuitionistic first-order logic into intuitionistic first-order modal logic. Distinct from intuitionistic modal logic, which studies box and diamond added over an intuitionistic base, this concept interprets intuitionistic logic itself inside a modal logic.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python holds a formula as a nested tuple such as ('imp', 'p', ('bot',)) and writes the translation as a short recursive function that wraps atoms and implications in ('box', ...). A finite S4 model is a dict from each world to the worlds it sees plus a valuation; an evaluator using all() over successors shows that the image of p or not p is false at the root of a two-world chain, while the image of p implies not not p holds everywhere.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ models a formula as a std::variant over Atom, Bot, And, Or, Imp and Box nodes held by std::shared_ptr, and the translation as a std::visit overload set that returns a new tree. With worlds numbered 0 to n-1 and one std::bitset row of the accessibility relation per world, a recursive evaluator returns the bitset of worlds satisfying each subformula, so a formula holds in the model exactly when that bitset is all ones.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison declares a sum type Formula with constructors Atom, Bot, And, Or, Imp and Box and writes the translation as a total pattern-matching function. Like every Unison definition it is stored under the hash of its syntax tree, so two identical definitions of the translation share one hash. A Kripke model is a pure function from a world to its list of successors plus a valuation, and a test checks that the image of excluded middle is false at the root of a two-world chain.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-intuitionistic-modal-logic",
      description: "Intuitionistic modal logic adds box and diamond over an intuitionistic base, whereas the Gödel embedding uses the box of S4 to interpret the intuitionistic connectives; Maehara's extension lands in an intuitionistic first-order modal logic.",
    },
    {
      type: "cross-reference",
      targetId: "logic-justification-logic",
      description: "The embedding reads the box of S4 as 'it is provable that', and justification logic replaces that same provability box by explicit terms, so that t:A names a particular proof of A.",
    },
    {
      type: "dependency",
      targetId: "log-formal-proof-systems",
      description: "Soundness and faithfulness of the embedding are statements about derivability in two formal proof systems, Heyting's calculus for intuitionistic logic and a calculus for S4, compared formula by formula through the translation.",
    },
    {
      type: "analogy",
      targetId: "logic-dynamic-epistemic-logic",
      description: "Dynamic epistemic logic reads the box of S5 models as what an agent knows, while the Gödel embedding reads the box of S4 as what is provable: one modal language under two readings.",
    },
    {
      type: "analogy",
      targetId: "logic-semantical-embedding-universal-metalogic",
      description: "The Gödel modal embedding interprets intuitionistic logic inside the modal logic S4 by translating each formula, much as a semantical embedding into a universal metalogic represents a logic inside classical higher-order logic, where each connective becomes a definition.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
