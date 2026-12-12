/**
 * Canonical Linear Logic Proof Nets -- logic concept (November-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2611.24235 (2026).
 *
 * @module departments/logic/concepts/canonical-proof-nets-linear-logic
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 54 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const canonicalProofNetsLinearLogic: RosettaConcept = {
  id: "logic-canonical-proof-nets-linear-logic",
  name: "Canonical Linear Logic Proof Nets",
  domain: 'logic',
  description:
    "Linear logic treats each hypothesis as a resource used exactly once. Its intuitionistic multiplicative fragment has tensor (A * B) and linear implication (A -o B, consume A to obtain B), with a unit 1 for the empty resource. A sequent calculus derivation fixes an order of rule applications, so derivations that differ only by swapping independent rules are different trees for one proof. A proof net is instead a graph on the formulas of the sequent whose links record which occurrences are connected; a correctness criterion says which graphs come from derivations, and sequentialization recovers a derivation from a correct net. The syntax is canonical when equivalent derivations get the same net. Acclavio, Heijltjes and Hughes (arXiv 2611.24235, 2026) show that, contrary to the classical case, intuitionistic multiplicative linear logic with units has proof nets that are canonical and efficient, with polynomial-time sequentialization: derivations differing only by a permutation of independent rule applications are translated to the same net, and the two translations are inverse to each other. Distinct from weak normalization of proofs, which rewrites a proof to remove detours; this adds proof identity, a syntax in which permutation-equivalent derivations are one object.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python holds a proof net as a networkx graph: one node per subformula occurrence of the sequent, tree edges from each connective to its two arguments, and the axiom links as a set of frozenset pairs of atom-occurrence ids. A short program translates two sequent derivations, given as nested tuples of rule names, into their link sets and asserts the sets are equal when the derivations differ only by swapping independent rules.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the formula forest in a std::vector of nodes with a tag enum class Kind { Atom, Tensor, Lolli, One } and child indices, and the axiom links as a sorted std::vector of std::pair<int,int>, so two nets compare with operator==. A sequentialization routine searches the graph for a connective that can be the last rule, removes it and recurses, emitting a derivation; a test round-trips derivation to net and back.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison declares a data type Formula with constructors Atom Text, Tensor Formula Formula, Lolli Formula Formula and One, and a net as the list of sequent formulas plus a Set of link pairs. Translating a derivation tree is a pure structural recursion that forgets the rule order, so two permutation-equivalent derivations evaluate to equal values, and a test> watch expression checks that a sample pair of derivations yields the same net.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-weak-normalization-of-proofs",
      description: "Weak normalization rewrites a proof to remove cuts or detours; proof nets answer the complementary question of proof identity, giving derivations that differ only by rule permutation one shared graph.",
    },
    {
      type: "dependency",
      targetId: "log-formal-proof-systems",
      description: "Proof nets presuppose a formal proof system with explicit inference rules, here a sequent calculus, and replace its derivation trees by graphs that forget the order of independent rule applications.",
    },
    {
      type: "analogy",
      targetId: "logic-decreasing-diagrams-confluence",
      description: "Confluence lets computations that diverge from a common object be rejoined; swapping independent rules is a divergence of the same shape, and a canonical proof net is the single representative all orderings share.",
    },
    {
      type: "cross-reference",
      targetId: "logic-relevant-logic-variable-sharing",
      description: "Relevant logic requires premises and conclusion to share content, so unused hypotheses are refused; linear logic goes further and demands each hypothesis be used exactly once, the discipline proof nets draw as links.",
    },
    {
      type: "cross-reference",
      targetId: "logic-graded-modal-types-erasure",
      description: "Canonical proof nets identify permutation-equivalent derivations in intuitionistic multiplicative linear logic with units, where each hypothesis is used exactly once; graded modal types with erasure annotate each variable with a usage grade from an ordered semiring, so erasable arguments can be deleted before running.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
