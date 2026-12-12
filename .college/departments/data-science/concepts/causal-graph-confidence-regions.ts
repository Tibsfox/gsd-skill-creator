/**
 * Causal Graph Confidence Regions -- data-science concept (November-2026 arXiv, Statistical Inference wing).
 *
 * Source: arXiv:2611.17771 (2026).
 *
 * @module departments/data-science/concepts/causal-graph-confidence-regions
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 75 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const causalGraphConfidenceRegions: RosettaConcept = {
  id: "data-science-causal-graph-confidence-regions",
  name: "Causal Graph Confidence Regions",
  domain: 'data-science',
  description:
    "A constraint-based causal discovery algorithm such as PC assumes the data distribution is Markov and faithful to an unknown directed acyclic graph and estimates its Markov equivalence class, drawn as a completed partially directed acyclic graph (CPDAG), from conditional independence tests. A single estimated graph carries no statement of uncertainty. A confidence region instead reports a set of CPDAGs that contains the true one with probability approaching at least 1 - alpha as the sample grows. Jian Kang, Arnav Mazumder, Giovanni Carter Lembo and Armeen Taeb (arXiv 2611.17771, 2026) build on perturbed PC, which generates plausible CPDAGs by perturbing the tests inside PC, and propose a thresholding strategy that suppresses spurious variation across runs while preserving asymptotic coverage. The collection is summarized through confidence balls and model confidence intervals built from the partial order of CPDAGs under model inclusion, with new theory and algorithms for their exact computation; in simulations the regions attain good coverage while being substantially smaller and more interpretable than the original perturbed PC collections. Distinct from Markov boundary causal discovery, which returns one point estimate of the equivalence class: this adds a coverage guarantee for the learned graph, reported as a set.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python a CPDAG is a networkx graph or an adjacency matrix, and causal-learn's pc function returns the point estimate for a chosen independence test and level. A short script enumerates the 25 DAGs on three nodes with itertools, groups them by skeleton and v-structures into 11 CPDAGs, and stores the inclusion order as an nx.DiGraph; an order interval is then every graph reachable upward from the lower bound and downward from the upper.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ a CPDAG on p nodes fits in a std::bitset or a p-by-p byte matrix, hashed into a std::unordered_set so that repeated runs collapse to the distinct graphs they produced. A conditional independence test is a Fisher z statistic from a partial correlation computed with Eigen. Breadth-first search over a precomputed covering relation gives each graph's distance from a centre, and a ball is every graph within radius r.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a CPDAG is an immutable value, for example a Set of edges with constructors Directed and Undirected, so two runs that return the same graph are structurally equal and a collection of runs is a Set of graphs with duplicates already removed. Model inclusion is a pure function Cpdag -> Cpdag -> Boolean, and an order interval is List.filter over candidate graphs, keeping those above the lower bound and below the upper.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-markov-boundary-causal-discovery",
      description: "That concept recovers a single CPDAG as a point estimate from observational data; this one surrounds such an estimate with a set of CPDAGs that carries an asymptotic coverage guarantee.",
    },
    {
      type: "dependency",
      targetId: "data-science-d-separation",
      description: "d-separation reads conditional independences off a given graph; the model-inclusion order used to summarize a confidence region compares two CPDAGs by exactly those implied independence statements.",
    },
    {
      type: "analogy",
      targetId: "data-confidence-intervals",
      description: "A confidence interval covers a real-valued parameter with stated probability; a causal graph confidence region does the same for a discrete parameter, with intervals taken in a partial order of graphs.",
    },
    {
      type: "analogy",
      targetId: "data-science-anytime-valid-distribution-function-bands",
      description: "Both give a set-valued guarantee for a whole structured object and not for one number: a band containing an entire distribution function there, a set of graphs containing the true CPDAG here.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-guess-guided-test-ordering",
      description: "Causal graph confidence regions answer a single PC estimate's lack of an uncertainty statement with a set of CPDAGs carrying asymptotic coverage; guess-guided test ordering targets PC's finite-sample test errors, letting expert or language-model guesses order the tests without settling any edge.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
