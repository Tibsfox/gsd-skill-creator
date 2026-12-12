/**
 * Monotonicity Coordination Criterion -- logic concept (arXiv 18-month scan 3 2025-2026, Applied Logic wing).
 *
 * Source: arXiv:2602.18673 (2026).
 *
 * @module departments/logic/concepts/monotonicity-coordination-criterion
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 72 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const monotonicityCoordinationCriterion: RosettaConcept = {
  id: "logic-monotonicity-coordination-criterion",
  name: "Monotonicity Coordination Criterion",
  domain: 'logic',
  description:
    "A task specification is monotone when every conclusion it draws from a history of inputs survives as the history grows: if history I is contained in history J, the outputs on I are contained in the outputs on J. Reachability is monotone; 'no node has an incoming link' and 'spending is within budget' are not, because one late message can falsify them. Distributed systems theory turns this into a criterion, CALM (consistency as logical monotonicity): a monotone task can be split across agents that act on partial histories in any order, while a non-monotone task needs coordination, such as agreeing that the input is complete, to be correct. Ju (arXiv 2602.18673, 2026) shows that Thompson's classic taxonomy of interdependence maps to this criterion, formalizes the correspondence in a bridge theorem, and applies the resulting decision rule to 65 APQC workflows and, with a calibrated LLM, 13,417 O*NET tasks: under the paper's decompositions, 74% of workflows and 42% of O*NET tasks are monotonic, implying that up to 24-57% of coordination spending is unnecessary for correctness. Distinct from reconciling conflicting concurrent agent writes after the fact, this concept says when coordination can be dropped altogether.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python can represent a history as a frozenset of facts and a task as a function from histories to sets of conclusions. A property test with the hypothesis library draws histories I and J with I <= J, Python's subset test, and asserts f(I) <= f(J); a reachability query passes, while a 'no incoming link' or 'fewer than k replies' check yields a counterexample, marking a task that must wait for complete input.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ can hold monotone state as a join-semilattice, as state-based CRDTs do: a struct wrapping a std::set of facts whose merge is set union, which is commutative, associative and idempotent. A test feeds the same messages to replicas in orders shuffled with std::shuffle and checks that every output a replica emits along the way is in the final answer; a query using set difference can emit a conclusion a later message refutes.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a history can be a Set of facts from base and a task a pure function from one Set to another. A test> watch checks the monotonicity law on generated pairs: whenever one history is contained in another, so is its output. Because Unison names each definition by a hash of its content, the function the test checked is exactly the one the agents run, so the coordination verdict cannot drift from the code.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "logic-decreasing-diagrams-confluence",
      description: "Confluence lets diverging rewrite sequences rejoin at a common result; a monotone task gives the same order-independence to agents that receive messages in different orders, so their outputs agree without coordination.",
    },
    {
      type: "dependency",
      targetId: "log-validity-soundness",
      description: "Classical validity is monotone, since adding premises never turns a valid argument invalid; the coordination criterion applies that property to growing histories of messages instead of to premise sets.",
    },
    {
      type: "cross-reference",
      targetId: "logic-multi-agent-agm-belief-revision",
      description: "AGM revision handles the case where an accepted sentence contradicts current beliefs and forces some out; a task whose conclusions can be withdrawn this way is non-monotone and so needs coordination for correctness.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-dual-variable-consensus-constraint-coordination",
      description: "Dual-variable consensus prices a resource limit that agents share; such a limit is non-monotone, since one more agent's demand can break a total that was feasible, so the criterion says it needs coordination.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
