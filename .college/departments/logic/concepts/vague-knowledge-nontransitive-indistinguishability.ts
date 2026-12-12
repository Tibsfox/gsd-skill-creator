/**
 * Vague Knowledge Nontransitive Indistinguishability -- logic concept (arXiv 18-month scan 3 2025-2026, Formal Logic wing).
 *
 * Source: arXiv:2512.05833 (2025).
 *
 * @module departments/logic/concepts/vague-knowledge-nontransitive-indistinguishability
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 82 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const vagueKnowledgeNontransitiveIndistinguishability: RosettaConcept = {
  id: "logic-vague-knowledge-nontransitive-indistinguishability",
  name: "Vague Knowledge Nontransitive Indistinguishability",
  domain: 'logic',
  description:
    "Standard models of information give an agent an indistinguishability relation that is an equivalence relation: the states she cannot tell apart from the true one form a cell of a partition, and she knows an event when her cell lies inside it. Perception and measurement often break transitivity: 3 cm may look like 4 cm and 4 cm like 5 cm while 3 cm and 5 cm are told apart. A reflexive, symmetric but non-transitive relation gives possibility sets that overlap without partitioning the states. Knowledge can still be defined as containment of the possibility set in the event, and what is known is still true, but positive introspection fails: knowing an event no longer guarantees knowing that one knows it. Xiao (arXiv 2512.05833, 2025) relaxes transitivity and partition structure in economic models of information to formalize vague knowledge as non-transitive indistinguishability over states, shows that it remains informative by distinguishing some states from others, and shows that it can only be faithfully expressed through vague communication with blurred boundaries. Distinct from dynamic epistemic logic, whose knowledge operator rests on an equivalence relation, this drops transitivity and keeps knowledge informative without a partition.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python holds the states as range(1, 6), the tolerance test as close(x, y) = abs(x - y) <= 1, and each possibility set as a frozenset built by a comprehension. The knowledge operator K(E) = {w for w in S if P[w] <= E} is plain set inclusion, so K(K(E)) can be compared with K(E) directly, and networkx.connected_components on the tolerance graph shows that its transitive closure is one block that rules nothing out.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ indexes the states 0..n-1 and stores each possibility set as a std::bitset<64>, so knowing an event E at state w is the test (P[w] & ~E).none(). A loop computes K(E) and K(K(E)) as bitsets and prints a state in the first but not the second, exhibiting the failure of positive introspection, and Warshall's triple loop over a bool matrix gives the transitive closure for comparison.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison holds states as Nat values and events as Set Nat from base, writes the tolerance test and the knowledge operator k as pure functions that keep every state whose possibility set is contained in the event, and pins the failure of introspection with a test> watch asserting that state 2 lies in k e but not in k (k e) for e = {1, 2, 3}.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "logic-dynamic-epistemic-logic",
      description: "Vague knowledge keeps the possible-worlds reading of knowledge from epistemic logic but drops transitivity from its S5 indistinguishability relation, so possibility sets overlap instead of forming equivalence classes.",
    },
    {
      type: "cross-reference",
      targetId: "logic-shared-history-ultrametric-world-similarity",
      description: "Under an ultrametric, being within distance r is transitive by the strong triangle inequality, so similarity classes nest; vague knowledge rests on an ordinary tolerance such as |x - y| <= 1, where it is not.",
    },
    {
      type: "cross-reference",
      targetId: "logic-many-valued-logic",
      description: "Many-valued logic enlarges the set of truth values, for example with a third value for the undefined or indeterminate, whereas vague knowledge keeps two values and produces borderline states from the relation itself, states where neither a low claim nor a high claim is known.",
    },
    {
      type: "cross-reference",
      targetId: "logic-simplicial-models-distributed-knowledge",
      description: "In a simplicial model two worlds look alike to an agent when they share her vertex, which is an equivalence; vague knowledge lets indistinguishability chain across states without closing into classes.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
