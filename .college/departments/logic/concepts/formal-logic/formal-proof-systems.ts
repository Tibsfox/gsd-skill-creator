import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const formalProofSystems: RosettaConcept = {
  id: 'log-formal-proof-systems',
  name: 'Formal Proof Systems',
  domain: 'logic',
  description: 'A formal proof system provides a mechanical procedure for deriving conclusions from premises using explicit inference rules. ' +
    'Axioms: statements accepted without proof within the system. ' +
    'Inference rules: licensed moves from premises to conclusion (modus ponens, conjunction introduction, etc.). ' +
    'Proof: a finite sequence of statements where each is an axiom or follows from earlier statements by a rule. ' +
    'Natural deduction (Gentzen, 1935): introduction and elimination rules for each connective -- reflects how mathematicians actually reason. ' +
    'Sequent calculus: alternative proof system where proofs have a tree structure. ' +
    'Soundness: everything provable in the system is logically valid. ' +
    'Completeness: every logical validity is provable in the system. ' +
    'Proof assistants (Coq, Lean, Isabelle): computer systems that verify formal proofs -- used to verify mathematical theorems and software correctness.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'log-predicate-logic',
      description: 'Formal proof systems typically operate on predicate logic formulas -- FOL provides the language, proof systems provide the deduction mechanism',
    },
    {
      type: 'cross-reference',
      targetId: 'code-debugging-strategies',
      description: 'Type systems in programming languages are formal proof systems -- the type checker verifies that programs are "proofs" of type correctness',
    },
    {
      type: "cross-reference",
      targetId: "logic-justification-logic",
      description: "Formal proof systems supply the derivations that justification logic turns into objects: a derivation of A built from explicit inference rules becomes a term t, and the formula t:A speaks about it inside the language.",
    },
    {
      type: "analogy",
      targetId: "logic-local-completeness-abstract-interpretation",
      description: "Formal proof systems define soundness and completeness of a deduction calculus against its semantics; abstract interpretation applies the same pair to a program analysis measured against concrete execution, and local completeness asks for the completeness half at only one precondition at a time.",
    },
    {
      type: 'cross-reference',
      targetId: 'logic-nonstandard-models-hoare-logic',
      description: 'Formal proof systems cover soundness, completeness and proof assistants that verify software correctness; nonstandard models of Hoare logic concern an axiomatic semantics of programs that has nonstandard models, similar to Skolem\'s for Peano\'s naturals, and proof obligations that standard trace models always satisfy.',
    },
    {
      type: 'cross-reference',
      targetId: 'logic-cyclic-proofs-infinite-descent',
      description: 'Formal proof systems describe sequent calculus proofs as trees and define soundness, while cyclic proofs and infinite descent admit infinite trees or finite graphs whose open leaves link back to an earlier sequent, with a global descent condition keeping them sound.',
    },
    {
      type: 'cross-reference',
      targetId: 'logic-guarded-recursion',
      description: 'Formal proof systems list proof assistants such as Lean, which verify formal proofs, and guarded recursion is a type-based principle, implemented as an embedded language in Lean, for adding recursive definitions to a formal system without making it inconsistent.',
    },
    {
      type: 'cross-reference',
      targetId: 'logic-weak-normalization-of-proofs',
      description: 'Formal proof systems present natural deduction through introduction and elimination rules for each connective, and weak normalization of proofs shows that detours, where an introduction is at once followed by the matching elimination, can be contracted away from every proof.',
    },
    {
      type: 'cross-reference',
      targetId: 'logic-base-extension-semantics',
      description: 'Formal proof systems define soundness and completeness by comparing what is provable with what is logically valid, whereas base-extension semantics explains logical consequence by derivability, calling a formula valid when every atomic base, a set of rules mentioning only atoms, supports it.',
    },
  ],
  complexPlanePosition: {
    real: 0.5,
    imaginary: 0.6,
    magnitude: Math.sqrt(0.25 + 0.36),
    angle: Math.atan2(0.6, 0.5),
  },
};
