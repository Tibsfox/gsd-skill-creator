/**
 * Metric Dimension Entropy Bound -- mathematics concept (August-2026 arXiv scan, Geometry wing).
 *
 * Source: arXiv:2608.27788 (2026).
 *
 * @module departments/mathematics/concepts/metric-dimension-entropy-bound
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 47 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const metricDimensionEntropyBound: RosettaConcept = {
  id: "math-metric-dimension-entropy-bound",
  name: "Metric Dimension Entropy Bound",
  domain: 'mathematics',
  description:
    "A resolving set of a connected graph is a set of landmark vertices such that no two vertices have the same vector of shortest-path distances to them; the metric dimension is the size of a smallest one. Entropy gives a lower bound: a uniformly random vertex carries log2(n) bits, its distance vector determines it, and by subadditivity that vector carries at most the sum of its coordinate entropies. When a random vertex almost always lies in one distance class of each landmark, every coordinate carries a fraction of a bit and many landmarks are forced. The cited paper uses information theory to prove lower bounds for metric dimension and class dimension in distance-regular graphs and association schemes arising from finite geometry (arXiv 2608.27788, 2026): for classical dual polar graphs, with rank and type fixed and q tending to infinity through the admissible field orders, it proves μ(Γ(q,d,e))=Θ_{d,e}(q^e) for d ≥ 2 and e > 0. Distinct from equilateral dimension, which counts the most points pairwise at one common distance in a normed space, metric dimension counts the fewest landmarks whose distances identify every vertex.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python, dict(networkx.all_pairs_shortest_path_length(G)) gives the distance table. A set S resolves G when the tuples tuple(dist[s][v] for s in S), taken over all vertices v, are pairwise distinct; itertools.combinations finds the metric dimension of a small graph by brute force. collections.Counter over one row of the table gives the distance-class sizes, and math.log2 turns them into the entropy lower bound.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ fills the distance table with one breadth-first search per vertex over a std::vector<std::vector<int>> adjacency list. A candidate landmark set is a bitmask: the test builds each vertex distance list as a std::vector<int>, inserts it into a std::set and stops at the first duplicate. Trying masks in order of std::popcount returns a smallest resolving set, and a std::map from distance to count gives the entropy of one landmark.",
    }],
    ["lisp", {
      panelId: "lisp",
      explanation: "In Lisp a graph is an association list from vertex to neighbours and breadth-first search returns a hash table of distances from one landmark. (signature v landmarks) maps a vertex to its list of distances, and a landmark set resolves the graph when remove-duplicates with an equal test drops no signature. The entropy bound is a fold: reduce with + over class probabilities p of (* p (log (/ 1 p) 2)), then (log n 2) divided by the sum.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "math-equilateral-dimension",
      description: "Equilateral dimension asks for the most points pairwise at one common distance, whereas metric dimension asks for the fewest landmarks whose distances separate all vertices; both are extremal invariants defined by distances alone.",
    },
    {
      type: "analogy",
      targetId: "math-combinatorial-discrepancy",
      description: "Discrepancy and metric dimension are both extremal invariants of a finite structure, one minimising imbalance over two-colourings and the other minimising a landmark set, and each needs lower bounds that defeat every candidate at once.",
    },
    {
      type: "cross-reference",
      targetId: "mathematics-ollivier-ricci-curvature",
      description: "Both invariants are read off the shortest-path metric of a graph: Ollivier-Ricci curvature compares a transport cost with the distance between two vertices, while metric dimension asks how few distance readings identify a vertex.",
    },
    {
      type: "analogy",
      targetId: "logic-algorithmic-information-conservation",
      description: "Both arguments count information: Kolmogorov complexity measures the shortest program that prints a string, and here the log2(n) bits needed to name one vertex among n must pass through the landmark distances.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
