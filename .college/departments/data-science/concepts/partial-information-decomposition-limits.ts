/**
 * Partial Information Decomposition Limits -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2508.05530 (2025).
 *
 * @module departments/data-science/concepts/partial-information-decomposition-limits
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 97 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const partialInformationDecompositionLimits: RosettaConcept = {
  id: "data-science-partial-information-decomposition-limits",
  name: "Partial Information Decomposition Limits",
  domain: 'data-science',
  description:
    "Mutual information measures what a set of sources tells about a target, not how they share it. Partial information decomposition (PID) splits that total into nonnegative atoms: redundant information available from each source alone, unique information carried by one source only, and synergistic information present only jointly. For two sources, three Shannon equations constrain four atoms, I(Xi;Y) = R + Ui and I(X1,X2;Y) = R + U1 + U2 + S, so a chosen redundancy measure fixes the rest. The cited work (arXiv 2508.05530, 2025) resolves the two-source case with explicit closed-form formulas for all atoms that satisfy the full set of axioms and desirable properties. It proves that for three or more sources PID suffers from fundamental inconsistencies, extending the known three-variable counterexample, where the sum of atoms exceeds the total information, to an impossibility theorem: no lattice-based decomposition can be consistent for all subsets when the number of sources exceeds three. It then proposes multivariate unique and synergistic measures outside the lattice that satisfy additivity and continuity. Distinct from the agent-team emergence test, which applies PID as a detector of cross-agent synergy, this concept teaches the atoms, their consistent two-source form and where the lattice breaks.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python the dit library models a joint distribution of sources and target as a dit.Distribution, and its pid module returns redundant, unique and synergistic atoms under several redundancy measures. With plain numpy one tabulates p(x1, x2, y) in an array, sums out axes for marginals, computes I(X1;Y), I(X2;Y) and I(X1,X2;Y), and checks the three consistency equations, as for XOR, where the one bit is all synergy.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "C++ stores the joint pmf p(x1, x2, y) in a flat std::vector<double> with stride indexing, sums out axes to get marginals, and accumulates p*log2(p/(pa*pb)) terms for each mutual information. A small struct Atoms {red, uniq1, uniq2, syn} is filled once a redundancy rule, such as the smaller single-source information, is chosen, and an assertion flags any negative atom or a sum that misses I(X1,X2;Y).",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison a joint distribution can be a Map from (x1, x2, y) tuples to Float probabilities, with mutual information a pure function over it and the redundancy measure passed in as a function argument, so trying another measure changes one argument while every result stays content-addressed and cached. A test asserts that the four atoms are nonnegative and sum to I(X1,X2;Y) on XOR and copy examples.",
    }],
  ]),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-decision-induced-uncertainty-measures",
      description: "Under log loss the uncertainty measure induced by a decision problem is entropy and its expected reduction is mutual information, the total that partial information decomposition then splits into atoms.",
    },
    {
      type: "analogy",
      targetId: "data-science-causal-variance-decomposition",
      description: "Both apportion how much several explanatory variables account for an outcome; the variance version follows an ordering of the variables, while PID seeks order-free redundant, unique and synergistic shares of mutual information.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-markov-boundary-causal-discovery",
      description: "Purely synergistic sources, like the two inputs of an XOR target, each have zero mutual information with the target alone, so a search that adds variables by marginal dependence misses them although they form the Markov boundary.",
    },
    {
      type: "cross-reference",
      targetId: "adaptive-systems-boundary-path-emergence-bound",
      description: "Both ask what observing a whole reveals beyond its parts: synergy is information about a target present only in the sources jointly, while the emergence bound locates such whole-beyond-parts effects structurally in a network.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
