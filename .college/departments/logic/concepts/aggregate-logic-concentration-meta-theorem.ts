/**
 * Aggregate Logic Concentration Meta-Theorem -- logic concept (arXiv 18-month scan 3 2025-2026, Formal Logic wing).
 *
 * Source: arXiv:2602.17752 (2026).
 *
 * @module departments/logic/concepts/aggregate-logic-concentration-meta-theorem
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 77 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const aggregateLogicConcentrationMetaTheorem: RosettaConcept = {
  id: "logic-aggregate-logic-concentration-meta-theorem",
  name: "Aggregate Logic Concentration Meta-Theorem",
  domain: 'logic',
  description:
    "A zero-one law says that every sentence of a logic is, in the limit, almost surely true or almost surely false on random structures. In the Erdős-Rényi model G(n, p), each possible edge on n vertices appears independently with probability p; for constant p, the probability that a fixed first-order sentence holds tends to 0 or 1 as n grows. Concentration is the real-valued counterpart: a sequence of random variables becomes progressively concentrated around the mean. Benedikt and Zhukovskii introduce a real-valued logic with aggregate operators on graphs, including summation, and prove that every term, seen as a random variable on Erdős-Rényi random graphs, is concentrated, for dense and sparse variants (arXiv 2602.17752, 2026). This extends the line of work on zero-one laws for dense random graphs originating with Fagin and Glebskii et al., and the Shelah-Spencer zero-one law for sparse random graphs, and acts as a meta-theorem: a statistic written as a term of the logic inherits concentration from its syntax. Distinct from Gaifman locality, which reads a limit on expressive power off first-order syntax, this concept gives a probabilistic meta-theorem on random graphs, lifting the zero-one law from sentences to real-valued terms.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "Python samples Erdős-Rényi graphs with networkx.gnp_random_graph(n, p) and evaluates summation statistics with numpy on the adjacency matrix A: the edge count is half the sum of A, and the triangle count is the trace of A cubed divided by 6. Sampling a few hundred graphs at n = 50, 100 and 200 and printing standard deviation over mean shows that ratio shrinking, the empirical face of concentration.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ handles larger n: store a sampled G(n, p) as rows of 64-bit words filled with std::bernoulli_distribution, and evaluate summation statistics with C++20 std::popcount. The edge count is half the sum of row popcounts, and summing the popcount of the AND of the two endpoint rows over every edge counts each triangle three times. Logging variance over squared mean for growing n shows it falling toward zero.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "Unison can represent a graph as a Map from vertex to a Set of neighbours and an aggregate term as a data type with constructors for constants, edge tests and sums over a bound vertex, evaluated by a pure recursive interpreter. A seeded random-number handler samples G(n, p); a test evaluates one term on many samples and checks that its relative spread falls as n grows, as the meta-theorem predicts.",
    }],
  ]),
  relationships: [
    {
      type: "analogy",
      targetId: "logic-gaifman-locality-normal-form",
      description: "Gaifman locality reads a structural limit off first-order syntax, that only local properties are expressible; the aggregate logic result reads a probabilistic one off its syntax, that every term concentrates on random graphs.",
    },
    {
      type: "cross-reference",
      targetId: "logic-descriptive-complexity",
      description: "Descriptive complexity measures a problem on finite structures by the logic needed to state it; this concept also classifies by logic, but asks how definable quantities behave on random graphs, not how hard they are.",
    },
    {
      type: "cross-reference",
      targetId: "logic-many-valued-logic",
      description: "Many-valued logic enlarges the truth values beyond true and false; the aggregate logic goes on to real-valued terms, so zero-one laws about truth become concentration statements about quantities.",
    },
    {
      type: "cross-reference",
      targetId: "math-superconcentration-chaos-equivalence",
      description: "Superconcentration starts from the Poincare inequality, a variance bound for functions of independent random inputs; the aggregate logic result instead certifies concentration for every term of a language at once, from syntax.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
