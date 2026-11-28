/**
 * Intuitionistic Modal Logic -- logic concept (August-2026 arXiv scan, Formal Logic wing).
 *
 * Source: arXiv:2608.29708 (2026).
 *
 * @module departments/logic/concepts/intuitionistic-modal-logic
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 38 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const intuitionisticModalLogic: RosettaConcept = {
  id: "logic-intuitionistic-modal-logic",
  name: "Intuitionistic Modal Logic",
  domain: 'logic',
  description:
    "Intuitionistic modal logic studies box (necessarily) and diamond (possibly) over an intuitionistic propositional base, where excluded middle is not assumed. Classically diamond is definable as not-box-not, so one base system K fixes both. Intuitionistically that duality fails, diamond needs its own axioms, and different choices give different logics. Two contested principles are that diamond distributes over disjunction and that falsity is never possible. The base intuitionistic system IK accepts both, the base constructive system CK accepts neither, and the intermediate WK accepts only the second. Yuta Sato's survey (arXiv 2608.29708, 2026), for readers who know classical modal logic, discusses why intuitionistic modal logics (IMLs) and constructive modal logics (CMLs) form two prominent families, what motivates them and how they compare, then covers the logics lying between the two traditions, extensions and diamond-free and box-free fragments; it points out a small defect in the original semantics for CK and proves Lyndon interpolation theorems for CK and WK. Distinct from justification logic, which replaces the box with explicit proof terms, and deontic logic, whose standard system reads the box as obligation over a classical base, this concept changes the propositional base and follows what box and diamond then become.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python checks formulas on a finite birelational model: worlds in a list, the information order `le` and the modal relation `R` as sets of pairs, and formulas as nested tuples such as ('imp', A, B). A recursive `forces(w, f)` quantifies implication and box over every `le`-successor; swapping the diamond clause between the two readings and looping itertools.product over small valuations finds countermodels to candidate axioms.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ packs a finite model into std::bitset<N> rows: one matrix for the information order, one for the modal relation and one bitset per atom. A formula is a std::variant tree walked with std::visit; each case returns the bitset of worlds forcing that subformula, so box and implication become loops over order-successors. Evaluating both diamond clauses on one frame shows where distribution over disjunction fails.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison declares `type Formula = Atom Text | Bot | And Formula Formula | Or Formula Formula | Imp Formula Formula | Box Formula | Dia Formula` and a pure `forces : Model -> World -> Formula -> Boolean` by pattern matching. The two diamond clauses are separate definitions with separate hashes, so a countermodel test records exactly which reading of diamond it was checked against.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-justification-logic",
      description: "Justification logic unfolds the box into explicit proof terms, whereas intuitionistic modal logic keeps box and diamond as operators and makes the propositional base beneath them constructive.",
    },
    {
      type: "cross-reference",
      targetId: "logic-deontic-logic",
      description: "Standard deontic logic reads the box as obligation in the classical normal system KD, where permission is defined as not-obligatory-not; over an intuitionistic base that way of defining the dual operator is no longer available.",
    },
    {
      type: "dependency",
      targetId: "log-propositional-logic",
      description: "The intuitionistic base is propositional logic with excluded middle and double-negation elimination withdrawn, so every intuitionistic modal system rests on a weakened form of the classical connective rules taught there.",
    },
    {
      type: "analogy",
      targetId: "logic-many-valued-logic",
      description: "Both leave classical two-valued semantics, one by enlarging the set of truth values and the other by evaluating formulas across ordered information states, and each must then decide afresh how its operators behave.",
    },
    {
      type: "cross-reference",
      targetId: "logic-godel-modal-embedding-intuitionistic-logic",
      description: "Intuitionistic modal logic changes the propositional base beneath box and diamond, so that diamond needs its own axioms, while the Gödel modal embedding of intuitionism translates intuitionistic formulas into a modal logic, preserving provability in both directions.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
