/**
 * Gaifman Locality Normal Form -- logic concept (September-2026 arXiv, Formal Logic wing).
 *
 * Source: arXiv:2609.37337 (2026).
 *
 * @module departments/logic/concepts/gaifman-locality-normal-form
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 42 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const gaifmanLocalityNormalForm: RosettaConcept = {
  id: "logic-gaifman-locality-normal-form",
  name: "Gaifman Locality Normal Form",
  domain: 'logic',
  description:
    "Gaifman's locality theorem says that first-order logic can express only local properties of a structure. Distance is measured in the Gaifman graph, which joins two elements that occur together in a tuple of a relation; the r-neighbourhood of an element is everything within distance r. A basic local sentence asserts that there are k elements, pairwise more than 2r apart, whose r-neighbourhoods each satisfy one first-order formula. Every first-order sentence is equivalent to a Boolean combination of basic local sentences, its Gaifman normal form, so evaluating a sentence reduces to inspecting bounded-radius neighbourhoods. This yields inexpressibility proofs and underlies algorithmic meta-theorems for sparse structures. The cited paper proves a rank-preserving version that yields formulas in exactly the same normal form as Gaifman's original, holds also for first-order logic with modulo-counting quantifiers and for the first-order logic on weighted structures ngFOW+, and gives a simplified proof of the algorithmic meta-theorem that first-order properties of nowhere dense structures can be decided in almost-linear time (arXiv 2609.37337, 2026). Distinct from decidable first-order fragments, which restricts syntax to make satisfiability decidable, this concept keeps full syntax and describes what any sentence can say about a given structure.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python evaluates a basic local sentence on a networkx graph: nx.ego_graph(G, v, radius=r) returns the r-neighbourhood of v, a Boolean function on that subgraph plays the local formula, and nx.single_source_shortest_path_length(G, v, cutoff=2*r) lists the vertices too close to v. A search for k accepted vertices pairwise more than 2r apart gives the truth value; and, or, not over such calls evaluate a normal form. See Gaifman 1982.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the Gaifman graph as std::vector<std::vector<int>> adjacency lists and computes an r-neighbourhood by breadth-first search with a std::queue<int> and a depth cutoff. A std::function<bool(int)> stands for the local formula at a vertex, and a backtracking loop looks for k accepted vertices pairwise more than 2r apart. The program reads only bounded-radius balls, so the normal form suits sparse inputs. See Gaifman 1982.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison holds the structure as a pure adjacency Map Nat (Set Nat) and writes the neighbourhood as ball : Nat -> Nat -> Map Nat (Set Nat) -> Set Nat, a recursive function unioning neighbour sets r times. A local formula is a function from the centre to Boolean, and a basic local sentence is a pure search for k witnesses pairwise more than 2r apart. Definitions are content-addressed, so an evaluator is named by its hash. See Gaifman 1982.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "logic-decidable-first-order-fragments",
      description: "Decidable fragments restrict first-order syntax so that satisfiability becomes decidable; the Gaifman normal form keeps the full syntax and instead bounds what any sentence can say about a given structure, serving evaluation and inexpressibility.",
    },
    {
      type: "dependency",
      targetId: "log-predicate-logic",
      description: "The normal form is assembled from predicate logic's quantifiers and relations: each basic local sentence is an existential block over far-apart elements followed by formulas whose quantifiers are restricted to bounded-radius neighbourhoods.",
    },
    {
      type: "cross-reference",
      targetId: "logic-descriptive-complexity",
      description: "Descriptive complexity characterises complexity classes by the logic needed to define their problems on finite structures; locality is a standard way to show that a problem such as connectivity lies beyond plain first-order definability.",
    },
    {
      type: "analogy",
      targetId: "logic-local-verification-cohomological-obstruction",
      description: "Both relate a global question to local pieces: there overlapping patches of a cover of contexts, here bounded-radius neighbourhoods, which together with counts of far-apart witnesses fix the truth value of a first-order sentence.",
    },
    {
      type: "analogy",
      targetId: "logic-aggregate-logic-concentration-meta-theorem",
      description: "Gaifman's normal form reduces evaluating a first-order sentence to inspecting bounded-radius neighbourhoods; the aggregate logic concentration meta-theorem likewise lets syntax guarantee behaviour, as every term of its real-valued aggregate logic concentrates on Erdős-Rényi graphs.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
