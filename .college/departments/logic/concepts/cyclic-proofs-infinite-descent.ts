/**
 * Cyclic Proofs and Infinite Descent -- logic concept (September-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2609.26337 (2026).
 *
 * @module departments/logic/concepts/cyclic-proofs-infinite-descent
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 41 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const cyclicProofsInfiniteDescent: RosettaConcept = {
  id: "logic-cyclic-proofs-infinite-descent",
  name: "Cyclic Proofs and Infinite Descent",
  domain: 'logic',
  description:
    "An inductive definition introduces a predicate as the least one closed under given rules, as in 'zero is a natural number, and so is the successor of any natural number'. Claims about such predicates are usually proved with an induction rule. Infinite descent is the alternative: suppose the claim fails, unfold the definition, and reach a smaller failing case; nothing inductively defined unfolds for ever, so there is no failure. Proof systems capture this by admitting non-well-founded proofs, infinite trees or finite graphs whose open leaves link back to an identical earlier sequent, under a global condition: every infinite path must carry a trace along which an inductive predicate is unfolded infinitely often. The paper (arXiv 2609.26337, 2026) extends the Brotherston-Simpson calculi LKIDω (infinitary) and CLKIDω (cyclic), which restrict to monotone definitions, to sequent calculi SCFO(ID)-inf and SCFO(ID)-cyc for FO(ID), first-order logic with non-monotone inductive definitions, with results regarding soundness, completeness, cut-elimination and the relation with SCFO(ID). Distinct from formal proof systems, where a proof is a finite derivation from axioms: this adds infinite and cyclic proofs whose soundness rests on a global descent condition.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python stores a cyclic proof as a dict from node id to (sequent, rule, premise ids), a back-link being a premise id that names an earlier node. Each node is checked locally against its rule; the global condition is a property of the graph, and for a proof with one loop it reduces to finding a case-split of the traced predicate on that cycle, which networkx.simple_cycles locates. Fixed-point stages are frozensets iterated until equal.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ represents the proof graph as a std::vector of nodes, each holding a sequent, a rule tag and the indices of its premises, so a back-link is an index to an earlier node and no infinite tree is built. Tarjan's strongly connected components algorithm isolates the cyclic parts, and the checker searches each for a trace that progresses. Stages of an inductive definition are std::set values recomputed until operator== reports no change.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes the inductive predicates as ordinary recursive functions on Nat: isEven and isOdd terminate because each call decrements its argument, the same descent a cyclic proof relies on. A proof graph is an immutable Map from node id to a record with a rule and a list of premise ids, a back-link being a repeated id. The trace check is a pure function over that map, and the unrolled infinite tree stays implicit.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "log-formal-proof-systems",
      description: "Formal proof systems define a proof as a finite derivation from axioms by inference rules; cyclic and infinitary systems keep the rules but admit non-well-founded derivations, policed by a global trace condition.",
    },
    {
      type: "dependency",
      targetId: "log-predicate-logic",
      description: "The calculi extend the sequent rules of first-order predicate logic with rules that unfold inductively defined predicates, so quantifiers, substitution and first-order structures are assumed throughout.",
    },
    {
      type: "analogy",
      targetId: "logic-guarded-recursion",
      description: "Guarded recursion accepts a recursive definition only when its self-reference is guarded; a cyclic proof accepts a back-link only when the loop makes progress, so both license circularity through a checkable condition.",
    },
    {
      type: "cross-reference",
      targetId: "logic-weak-normalization-of-proofs",
      description: "Weak normalization rewrites a proof containing cuts step by step into a normal form; the paper cited here includes results regarding cut-elimination for calculi whose derivations are infinite trees or cyclic graphs.",
    },
    {
      type: "cross-reference",
      targetId: "logic-positive-disquotational-truth-theory",
      description: "Cyclic proof systems admit non-well-founded proofs only under a global trace condition, while positive disquotational truth theory adds ill-founded reasoning to a truth theory under soundness restrictions, giving a theory sound relative to the minimal fixed-point model.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
