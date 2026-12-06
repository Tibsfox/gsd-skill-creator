/**
 * Markov Boundary Causal Discovery -- data-science concept (September-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2609.23535 (2026).
 *
 * @module departments/data-science/concepts/markov-boundary-causal-discovery
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 57 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const markovBoundaryCausalDiscovery: RosettaConcept = {
  id: "data-science-markov-boundary-causal-discovery",
  name: "Markov Boundary Causal Discovery",
  domain: 'data-science',
  description:
    "The Markov boundary of a target variable is a minimal set of other variables that, once known, makes every remaining variable irrelevant to predicting the target. In a distribution faithful to a directed acyclic graph it is unique and consists of the target's parents, children and children's other parents. Without further assumptions, observational data determine a graph only up to Markov equivalence: graphs with the same skeleton and v-structures imply the same conditional independences, and the class is drawn as a completed partially directed acyclic graph (CPDAG) whose directed edges are shared by every member. Decoupled Causal Discovery (arXiv 2609.23535, 2026) identifies the boundary without conditional independence tests, structure scores or restrictive functional assumptions: weighting functions decouple the non-target variables so that only variables within the boundary preserve dependence with the target under the decoupled distribution, and the CPDAG is then constructed iteratively by exploiting structural asymmetries within the boundaries. The authors establish its theoretical identifiability, soundness and completeness, and report empirical evaluations showing strong performance, particularly in challenging noise regimes. Distinct from d-separation, which reads conditional independences off a given graph, this concept covers the inverse problem: learning the graph's equivalence class from data through each variable's Markov boundary.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "With networkx the boundary of T in a known DiGraph G is a set expression: parents set(G.predecessors(T)), children set(G.successors(T)) and co-parents {p for c in G.successors(T) for p in G.predecessors(c)}, minus T itself; nx.is_d_separator confirms that this set separates T from the rest. From data, pandas groupby tables estimate conditional frequencies, and np.average with a weights argument recomputes them after reweighting.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ keeps parent and child lists as a std::vector of std::vector of int; the boundary of T is a std::set of int filled by a loop over its parents, a loop over its children and a nested loop over each child's parents that skips T itself. A CPDAG fits in a boolean adjacency matrix where entries (i,j) and (j,i) both set mean an undirected edge. One pass over unshielded triples marks the v-structures, then orientation rules repeat until no edge changes.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison models the DAG as a Map from each node to the Set of its parents; the boundary is a pure function that unions parents, children and the children's other parents, minus the target. A CPDAG is a value built from an edge type with Directed and Undirected constructors, and a function comparing skeletons and v-structure sets decides Markov equivalence. Definitions are content-addressed, so each graph and its test are pinned by hash.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-d-separation",
      description: "D-separation reads conditional independences off a given graph; Markov boundary discovery runs that inference backwards, and the parents, children and co-parents form of the boundary is itself derived by d-separation.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-causal-density-ratio",
      description: "The causal density ratio reweights observational samples so that they reproduce an interventional law; decoupling also reweights observational samples, but toward a law in which only boundary members stay dependent on the target.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-bipartite-graphical-causal-models",
      description: "Bipartite graphical causal models state a Markov property through a separation criterion on a graph that is given; this concept covers the opposite direction, recovering a graph's Markov equivalence class from observational data.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-functional-identifiability",
      description: "Functional identifiability asks whether distinct dynamics produce distinct observations; Markov equivalence is the same question for graphs, where graphs sharing a skeleton and v-structures imply identical conditional independences and cannot be told apart.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-causal-graph-confidence-regions",
      description: "Markov boundary causal discovery identifies each boundary without conditional independence tests, then constructs the CPDAG from structural asymmetries within the boundaries; causal graph confidence regions use perturbed PC, which generates plausible CPDAGs by perturbing the conditional independence tests inside PC.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
