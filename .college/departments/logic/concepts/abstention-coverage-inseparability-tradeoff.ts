/**
 * Abstention Coverage Inseparability Tradeoff -- logic concept (arXiv 18-month scan 3 2025-2026, Formal Logic wing).
 *
 * Source: arXiv:2604.28067 (2026).
 *
 * @module departments/logic/concepts/abstention-coverage-inseparability-tradeoff
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 78 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const abstentionCoverageInseparabilityTradeoff: RosettaConcept = {
  id: "logic-abstention-coverage-inseparability-tradeoff",
  name: "Abstention Coverage Inseparability Tradeoff",
  domain: 'logic',
  description:
    "Disjoint query sets A and B are computably inseparable when no decidable set contains all of A and none of B; a set that does is a separator. The classic pair takes the indices e whose program outputs 0 on input e, and those whose program outputs 1: both sets are computably enumerable, yet a diagonal argument rules out any decidable separator. This is stronger than undecidability: a total procedure fails even when free to answer anything outside A and B. Takuma Imamura (arXiv 2604.28067, 2026) applies inseparability to abstaining systems. Abstaining everywhere trivially avoids hallucination (incorrect definite answers), so the substantive question is how large the domain of guaranteed correct non-abstaining answers can be. Any system that answers Yes on all queries indexed by A and No on all queries indexed by B induces a separator of A from B; combined with the classical existence of Δ_n^0-inseparable pairs of Σ_n^0-sets, this yields a computability-theoretic trade-off between avoiding hallucination by abstention and maintaining a large domain of guaranteed coverage. Distinct from computable inductive logic limits, which show that natural inductive logics over arithmetic assign uncomputable probabilities, this concept bounds every computable Yes, No or abstain answerer through separation.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python makes the separator argument executable on finite samples. Represent an abstaining system as a function returning 'yes', 'no' or None, and sample members of A and B as two Python sets. A short script checks that the system never says 'no' on A or 'yes' on B, reports the fraction of A union B it answers, and builds the induced separator with a set comprehension over the 'yes' answers, checking whether it contains A and misses B.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ can replay the diagonal argument on a toy program table: a std::vector of std::function<int(int)> stands for an enumeration of programs, each returning 0, 1 or a sentinel for no halt within a step budget. A loop fills two std::set<int> with the indices e where program e on input e gives 0 or 1; appending any candidate separator to the table as entry k shows that it misclassifies its own index k.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison can model an answerer as a pure function Nat -> Optional Boolean, with None meaning abstain, and the induced separator as a second function that returns true exactly on Some true. A test over sample lists of A and B indices, filtered with List.filter, checks that no definite answer is wrong and counts the abstentions; because definitions are content-addressed, the audited answerer is pinned by its hash.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-computable-inductive-logic-limits",
      description: "Both are computability limits on automated reasoning: computable inductive logic limits show that natural inductive logics over a language containing arithmetic assign probabilities that are not computable, some not even arithmetically definable, while inseparability limits how much of two disjoint query sets a computable abstainer can cover correctly.",
    },
    {
      type: "cross-reference",
      targetId: "logic-decidable-first-order-fragments",
      description: "A decidable fragment is a class of sentences on which one total procedure answers every satisfiability query correctly, so abstention is never needed; an inseparable pair marks the opposite case, where every total procedure must abstain or err.",
    },
    {
      type: "analogy",
      targetId: "logic-local-completeness-abstract-interpretation",
      description: "A sound abstract interpreter behaves like an abstaining system, never asserting a false property but sometimes returning an imprecise answer, and local completeness asks on which inputs its precision is guaranteed, the analogue of guaranteed coverage.",
    },
    {
      type: "analogy",
      targetId: "data-science-conformal-prediction",
      description: "Conformal prediction hedges by returning larger prediction sets, a statistical form of abstention with coverage holding at probability at least 1 - alpha; inseparability instead bounds error-free coverage in the worst case for every total computable answerer.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
