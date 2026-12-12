/**
 * Shared-History Ultrametric World Similarity -- logic concept (arXiv 18-month scan 2025-2026, Formal Logic wing).
 *
 * Source: arXiv:2508.12502 (2025).
 *
 * @module departments/logic/concepts/shared-history-ultrametric-world-similarity
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 70 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const sharedHistoryUltrametricWorldSimilarity: RosettaConcept = {
  id: "logic-shared-history-ultrametric-world-similarity",
  name: "Shared-History Ultrametric World Similarity",
  domain: 'logic',
  description:
    "A similarity measure on possible worlds says which worlds count as close to the actual one, and counterfactual semantics depends on it: 'if A had been the case, C would have been' is judged at the A-worlds most similar to ours. One concrete measure treats each world as a history and calls two worlds closer the longer they share a common past. A distance of this kind is an ultrametric: besides the usual metric axioms it satisfies d(x,z) <= max(d(x,y), d(y,z)). Consequently 'within distance epsilon' is an equivalence relation, and the classes for growing epsilon nest into a tree, so closeness is graded and hierarchical. Marta Esteves (arXiv 2508.12502, 2025) proposes a metric under which two worlds are the more similar the longer they share a common history, proves that it satisfies the properties of an ultra-metric, axiomatizes a multi-modal logic of similarity, demonstrates its soundness and completeness with respect to the class of ultra-metric spaces, and explores modal definability. Distinct from selection-function conditionals, which evaluate a conditional at the antecedent world a selection function picks as most similar and leave similarity unanalysed: this concept says what similarity is and gives it a logic of its own.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python stores each world as a tuple of states and counts the shared history with itertools.takewhile over zip(w, v); the distance is 2 ** -k for a common prefix of length k, and 0 for identical worlds. An itertools.permutations sweep over triples asserts d(x,z) <= max(d(x,y), d(y,z)), and grouping worlds by their first k states lists the balls of each radius, the classes a box operator quantifies over.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps worlds as std::vector<State> and reads the shared history with std::mismatch, which returns the first position where two sequences differ; std::ldexp(1.0, -k) turns that length k into the distance. A triple loop checks the strong triangle inequality, and inserting every world into a trie makes the hierarchy explicit: the ball of radius 2^-k around a world is the subtree below its depth-k ancestor.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes a world as a List of states and a pure recursive function sharedLength that walks two lists while their heads agree. Distance is then a function of that Nat, and boxWithin k p w is List.all p over the worlds whose sharedLength with w is at least k. Because every definition is pure, a test can enumerate all triples of a small model and check the strong triangle inequality exhaustively.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "logic-selection-function-conditionals",
      description: "Selection-function conditionals evaluate 'if A then C' at the antecedent world chosen as most similar and take similarity as given; the shared-history ultrametric supplies a concrete distance from which such closeness can be computed.",
    },
    {
      type: "analogy",
      targetId: "logic-ltl-finite-infinite-trace-semantics",
      description: "A monitor for linear temporal logic judges a property of an infinite trace from the finite prefix seen so far; the shared-history distance likewise compares two worlds by the prefix of history they have in common.",
    },
    {
      type: "analogy",
      targetId: "logic-dynamic-epistemic-logic",
      description: "Epistemic logic gives each agent an equivalence relation of indistinguishable worlds; an ultrametric gives one equivalence relation per radius epsilon, and these relations are nested as the radius grows.",
    },
    {
      type: "cross-reference",
      targetId: "logic-temporal-deontic-stit-logic",
      description: "Both concepts model a world as a history that agrees with others up to some time and then diverges; STIT logic uses the branching to define an agent's choices, this concept to measure similarity.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
