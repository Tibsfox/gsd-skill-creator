/**
 * Probabilistic Circuits: Tractable Inference -- logic concept (August-2026 arXiv scan, Applied Logic wing).
 *
 * Source: arXiv:2608.16565, arXiv:2608.22632 (2026).
 *
 * @module departments/logic/concepts/probabilistic-circuits-tractable-inference
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 31 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const probabilisticCircuitsTractableInference: RosettaConcept = {
  id: "logic-probabilistic-circuits-tractable-inference",
  name: "Probabilistic Circuits: Tractable Inference",
  domain: 'logic',
  description:
    "A probabilistic circuit is a computation graph that represents a probability distribution: its leaves are simple distributions over single variables, its product nodes multiply sub-distributions and its sum nodes form weighted mixtures. Exact inference is intractable for general probabilistic models, but structural constraints on the graph change that. If every product multiplies children over disjoint variables (decomposability) and every sum mixes children over the same variables (smoothness), a marginal is obtained in one bottom-up pass, linear in circuit size, by setting each summed-out leaf to 1. The habilitation thesis of Robert Peharz (arXiv 2608.16565, 2026) presents structural constraints as what ensures exact polynomial-time computation of marginals, conditionals, most probable explanations and expectations, although probabilistic inference is NP-hard in almost all probabilistic models. A second paper (arXiv 2608.22632, 2026) maps cycle-free parametric Markov chains to arithmetic circuits, reducing reachability probability computations to weighted model counting, and maps a subclass of arithmetic circuits with probabilistic semantics back to parametric Markov chains. Distinct from d-separation, which reads conditional independence off a directed acyclic graph without touching the numbers; this adds a representation whose structure makes the numbers themselves exactly computable.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python stores a circuit as a list of nodes in topological order, each a tuple of kind ('leaf', 'prod' or 'sum'), child indices and weights, and evaluates it with one loop that fills a numpy array of node values, using np.logaddexp at sum nodes when working in log space. Evidence fixes leaf values and a variable to be summed out gets leaf value 1. A short script returns a marginal, then a conditional as the ratio of two passes.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ lays the circuit out as a std::vector of Node structs sorted so that children precede parents; each node holds a type tag, the indices of its children and, for sums, an array of double weights. One forward loop computes every node value, so the cost is linear in the number of edges, and std::max in place of the sum in that loop gives the most probable explanation when sums are deterministic.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison writes the circuit as a recursive type, type Pc = Leaf Text Float | Times [Pc] | Plus [(Float, Pc)], where a leaf names a Boolean variable and its probability of being true. Evaluation is a structural recursion over a Map from Text to Boolean of evidence: a variable absent from the map makes its leaf return 1.0, which marginalises it. A second function checks that the children of every Times node have disjoint variable sets.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-d-separation",
      description: "D-separation reads which independences a directed graph implies without touching the numbers; a probabilistic circuit instead encodes the computation itself, so its structure bounds the cost of marginals and conditionals.",
    },
    {
      type: "dependency",
      targetId: "log-propositional-logic",
      description: "Weighted model counting sums weights over the satisfying assignments of a propositional formula; compiling the formula into a deterministic, decomposable circuit turns that sum into one arithmetic pass over the compiled circuit.",
    },
    {
      type: "cross-reference",
      targetId: "logic-stochastic-workflow-substitution-equivalence",
      description: "The second cited paper discusses transferring bisimulation minimization between probabilistic model checking and weighted model counting; that concept explains the underlying move, quotienting a stochastic kernel by an equivalence without changing the probability of any equivalence-closed event.",
    },
    {
      type: "dependency",
      targetId: "stat-conditional-probability",
      description: "A conditional query on a circuit is a ratio of two marginal evaluations, the joint over the evidence, so the definition of conditional probability is applied directly to two bottom-up passes.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
