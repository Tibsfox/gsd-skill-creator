/**
 * Justification Logic -- logic concept (July-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2607.24433 (2026).
 *
 * @module departments/logic/concepts/justification-logic
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 27 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const justificationLogic: RosettaConcept = {
  id: "logic-justification-logic",
  name: "Justification Logic",
  domain: 'logic',
  description:
    "Justification logic is a modal logic in which the box operator, read as provable, is replaced by explicit terms: the formula t:A says that t is a proof of A. Terms are built by operations that mirror reasoning steps; application turns a proof s of A → B and a proof t of A into the proof s·t of B. The logic can therefore say which proof establishes a formula, not merely that one exists, and can reason about its own proofs. The Curry-Howard correspondence adds a second reading: typed lambda-terms correspond to proofs of intuitionistic propositional logic, so a proof is also a program. A justification logic of the lambda-calculus joins the two (arXiv 2607.24433, 2026): where standard justification logics embed Hilbert-style axiomatic proofs as proof terms, it takes exactly the typed lambda-terms as proof terms, with an axiomatisation, a natural deduction system with a Curry-Howard interpretation, and a Gentzen-style sequent calculus with cut-elimination, giving a normalisation result by working in the negative fragment. Distinct from formal proof systems, which describe derivations from outside the language, this concept places proofs inside formulas as first-class terms.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python represents proof terms and formulas as frozen dataclasses: Var, Lam and App for terms; Atom, Arrow and Just(term, formula) for formulas, where Just stands for t:A. A recursive infer function types a lambda-term against a context dict, so checking t:A means running the type checker, and a second function beta-normalises the term. A short script confirms the type of the composition term λf. λg. λx. g (f x).",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ models terms as a std::variant of Var, Lam and App nodes held through std::shared_ptr, and formulas as a second variant whose Just node pairs a term with a formula. std::visit drives a type checker that returns a std::optional formula, empty when the term proves nothing. A short program checks a proof term against the formula it claims to prove, then prints its beta-normal form.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison declares type Term = Var Text | Lam Text Formula Term | App Term Term and type Formula = Atom Text | Arrow Formula Formula | Just Term Formula, with a pure infer function from a context Map to Optional Formula. Pattern matching performs beta-reduction. Because Unison names every definition by the hash of its syntax tree, a proof term saved as a definition is content-addressed: identical proofs share one hash.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "log-formal-proof-systems",
      description: "Formal proof systems supply the derivations that justification logic turns into objects: a derivation of A built from explicit inference rules becomes a term t, and the formula t:A speaks about it inside the language.",
    },
    {
      type: "dependency",
      targetId: "log-propositional-logic",
      description: "Justification logic extends propositional logic: formulas use the same connectives plus the new form t:A, and the lambda-term proofs in this concept are proofs of intuitionistic propositional formulas.",
    },
    {
      type: "analogy",
      targetId: "logic-deontic-logic",
      description: "Deontic logic adds an operator for what ought to be the case; justification logic starts from the same modal pattern for what is provable, then replaces the bare operator with an explicit proof term.",
    },
    {
      type: "cross-reference",
      targetId: "log-epistemic-standards",
      description: "Epistemology asks what justifies a belief; justification logic gives that question a formal syntax, reading t:A as the statement that t is the evidence or reason that justifies A.",
    },
    {
      type: "cross-reference",
      targetId: "logic-intuitionistic-modal-logic",
      description: "The lambda-calculus variant of justification logic takes typed lambda-terms, which correspond to proofs of intuitionistic propositional logic, as its proof terms; intuitionistic modal logic studies box and diamond over an intuitionistic propositional base, where excluded middle is not assumed.",
    },
    {
      type: "cross-reference",
      targetId: "logic-dynamic-epistemic-logic",
      description: "Justification logic can say which proof establishes a formula, by terms whose operations mirror reasoning steps, while dynamic epistemic logic gives each agent a knowledge operator and lets public announcements delete the worlds where the announced formula is false.",
    },
    {
      type: "analogy",
      targetId: "logic-quantum-logic-lambda-calculus",
      description: "Justification logic, in its lambda-calculus variant, takes typed lambda-terms as proof terms, much as the quantum logic lambda calculus ties a typed lambda calculus to a natural deduction system for quantum logic, where ordinary currying is not available in general.",
    },
    {
      type: "cross-reference",
      targetId: "logic-provability-logic-arithmetical-completeness",
      description: "Justification logic uses explicit terms to say which proof establishes a formula, not merely that one exists; provability logic keeps the box read as provable in arithmetic, and its arithmetical completeness theorem shows one decidable propositional logic capturing the general laws of formal provability.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
