/**
 * Relevant Logic Variable Sharing -- logic concept (November-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2611.16758 (2026).
 *
 * @module departments/logic/concepts/relevant-logic-variable-sharing
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 51 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const relevantLogicVariableSharing: RosettaConcept = {
  id: "logic-relevant-logic-variable-sharing",
  name: "Relevant Logic Variable Sharing",
  domain: 'logic',
  description:
    "A relevant logic accepts an implication only when its antecedent bears on its consequent. The variable-sharing property gives a precise necessary condition: whenever A -> B is a theorem, A and B have at least one propositional variable in common. Classical theorems such as p -> (q -> q) and (p and not p) -> q fail the test and are rejected. The standard models are Routley-Meyer frames, where a ternary relation R on points interprets implication: A -> B holds at x when, for all y and z with Rxyz, A at y gives B at z. Craig interpolation asks more: every theorem A -> B has an interpolant C, built only from shared variables, with A -> C and C -> B theorems. De Martin Polo and Gao (arXiv 2611.16758, 2026) prove that B+, the negation-free fragment of base relevant logic B, enjoys both properties, by a purely syntactic argument in a cut-free nested sequent calculus whose binary nesting operator reflects the ternary relation. Distinct from many-valued logic, which enlarges the set of truth values and designates some of them; this concept constrains implication itself by shared content.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python represents formulas as nested tuples such as ('imp', A, B) and computes atoms(A) recursively as a frozenset; the sharing test is that atoms(A) & atoms(B) is non-empty. A ternary-relation model is a set of triples plus a dict from points to true atoms, and holds(x, formula) loops over the triples that start at x. With itertools.product a short script confirms that p -> (q -> q) is a classical tautology that fails the sharing test.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores a formula as a std::variant tree (Atom, And, Or, Imp held through std::unique_ptr) and collects its atoms with std::visit into a std::bitset, so variable sharing is one bitwise AND. A frame is a std::vector of std::array<int,3> triples; an evaluator memoises truth per (point, subformula) in a table and prints, for a given small model, the points at which p -> p fails.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison declares `type Formula = Atom Text | And Formula Formula | Or Formula Formula | Imp Formula Formula` and a pure `atoms : Formula -> Set Text`; sharing is a non-empty set intersection. The ternary relation is a `Set (Point, Point, Point)` and `holds` is structural recursion with no effects, so checking a model is a pure fold. Definitions are stored by content hash, so renaming the evaluator leaves it the same definition.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-many-valued-logic",
      description: "Many-valued logics such as LP and FDE block explosion by adding a truth value such as 'both' and designating it; relevant logic instead restricts implication itself, requiring antecedent and consequent to share a variable, and models it with a ternary relation.",
    },
    {
      type: "dependency",
      targetId: "logic-weak-normalization-of-proofs",
      description: "Variable sharing and interpolation are read off cut-free derivations, so the argument builds on the idea of a proof without cuts or detours; weak normalization is the theorem that natural-deduction proofs of intuitionistic and classical propositional logic can be brought to such a normal form.",
    },
    {
      type: "analogy",
      targetId: "logic-selection-function-conditionals",
      description: "Both replace the truth-table conditional by a clause over other points of a model: a selection function picks the closest antecedent world, while a ternary relation pairs a point for the antecedent with one for the consequent.",
    },
    {
      type: "analogy",
      targetId: "logic-canonical-proof-nets-linear-logic",
      description: "Both are proof formats shaped to a substructural logic: proof nets give canonical graphs for linear logic proofs, and binary nested sequents give cut-free derivations for a relevant logic in which irrelevant premises cannot be added freely.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
