/**
 * Weak Normalization of Proofs -- logic concept (September-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2609.14314 (2026).
 *
 * @module departments/logic/concepts/weak-normalization-of-proofs
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 45 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const weakNormalizationOfProofs: RosettaConcept = {
  id: "logic-weak-normalization-of-proofs",
  name: "Weak Normalization of Proofs",
  domain: 'logic',
  description:
    "A proof contains a cut, or detour, when a formula is derived by an introduction rule and at once used as the major premise of the matching elimination rule; a proof without cuts is normal (with disjunction, textbooks also exclude cut segments). Contracting a cut removes the detour: when A implies B is introduced and immediately applied, the proof of A is substituted for the discharged assumption. Weak normalization is the theorem that every proof can be brought to a normal proof by some sequence of contractions; strong normalization says every sequence ends. The choice of step matters because a contraction can copy subproofs and their cuts. Normal proofs are direct, which is what consistency proofs exploit. The cited paper (arXiv 2609.14314, 2026) presents new proofs of weak normalization for intuitionistic and classical propositional logics with the full set of operators (falsum, implication, conjunction and disjunction); they work with cuts rather than cut segments and give explicit local rules for whether to contract a whole proof or reduce one of its subproofs, and the paper presents a deterministic algorithm. Distinct from formal proof systems, which sets out inference rules, natural deduction and sequent calculus, this concept transforms proofs themselves into normal form.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python can write a proof as a lambda term, following the proofs-as-programs reading: nested tuples ('lam', x, body), ('app', f, a), ('pair', a, b) and ('fst', p), where a cut is an 'app' whose head is a 'lam' or a projection of a 'pair'. A normalize loop picks one cut by a fixed rule and contracts it by substitution; counting steps on a pairing function applied to a term with its own cut gives 2 steps inner-first and 3 outer-first.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores a derivation as a tree of std::variant nodes (Var, Lam, App, Pair, Fst, Snd) owned through std::unique_ptr, and std::visit finds the cuts: an App whose function is a Lam, or a projection applied to a Pair. Contraction is a substitution that clones the argument subtree once per use of the bound assumption, so a node counter run before and after each step shows what a given choice of cut costs in copied subproofs.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes proofs as a sum type Proof with constructors Var, Lam, App, Pair, Fst and Snd and a function step : Proof -> Optional Proof that returns None exactly on normal proofs. Since step is a pure function, the strategy is deterministic and normalize is plain recursion on its result; the content hash of step fixes which cut is contracted first, so two people who run it see the same sequence of intermediate proofs.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "log-formal-proof-systems",
      description: "Normalization acts on the derivations that a formal proof system produces from its explicit inference rules, rewriting a derivation with detours into a normal one that proves the same conclusion.",
    },
    {
      type: "dependency",
      targetId: "log-propositional-logic",
      description: "The proofs being normalized derive propositional formulas built from falsum, implication, conjunction and disjunction, and the degree of a cut counts the connectives in the formula that was introduced and then eliminated.",
    },
    {
      type: "analogy",
      targetId: "logic-cyclic-proofs-infinite-descent",
      description: "Cyclic proofs are sound by infinite descent along traces, and the textbook weak normalization argument is also a descent: a measure on the cuts of a proof falls at every well-chosen contraction.",
    },
    {
      type: "cross-reference",
      targetId: "logic-ai-verified-proof",
      description: "The paper discusses a formalization of its entire normalization proof in Lean, the kind of formal verification that the AI-verified proof pattern places between a proposed argument and its human audit.",
    },
    {
      type: "cross-reference",
      targetId: "logic-decreasing-diagrams-confluence",
      description: "Weak normalization of proofs guarantees a normal proof by some sequence of contractions and notes that the choice of step matters, while decreasing diagrams confluence addresses whether computations diverging from a common object can be continued to a common object.",
    },
    {
      type: "cross-reference",
      targetId: "logic-canonical-proof-nets-linear-logic",
      description: "Weak normalization of proofs brings every proof to a normal proof by some sequence of contractions, whereas canonical linear logic proof nets turn a sequent derivation into a graph of links from which sequentialization recovers a derivation in polynomial time.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
