/**
 * Ternary Tests for Partial Identification -- data-science concept (arXiv 18-month scan 3 2025-2026, Statistical Inference wing).
 *
 * Source: arXiv:2602.23020 (2026).
 *
 * @module departments/data-science/concepts/ternary-tests-partial-identification
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 122 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const ternaryTestsPartialIdentification: RosettaConcept = {
  id: "data-science-ternary-tests-partial-identification",
  name: "Ternary Tests for Partial Identification",
  domain: 'data-science',
  description:
    "A causal query is partially identified when several causal models induce the same observational distribution yet disagree on its answer. Assumed is a class of causal models and observational data; tested is a yes-or-no causal query; the guarantee sought is uniform consistency, error probabilities shrinking uniformly over the hypotheses as data accumulate. Each hypothesis corresponds to a set of observational distributions, and the two sets can overlap. On overlap data a binary test must still accept or reject, and no sample size makes that choice reliable, since a causal model that makes it wrong produces the same data. A ternary test adds a third outcome reporting the query undetermined. Bhadane, Mooij, Boeken and Zoeter (arXiv 2602.23020, 2026) propose ternary tests for partially-identifiable causal queries, establish testability requirements in terms of uniform consistency with equivalent topological conditions on the hypotheses, prove that obtaining ternary tests by combining binary tests is complete, and construct tests for the instrumental variable (IV) inequalities and for comparing treatment efficacy. Distinct from epistemic-potency experiment selection, which chooses experiments to narrow a partially identified query's bounds, this concept supplies the testing side: a decision rule that may answer undetermined.",
  panels: new Map([
    ["python", {
      panelId: "python",
      explanation: "In Python a few lines of NumPy turn observed frequencies into the no-assumption bounds on a treated mean, from P(Y=1, D=1) up to 1 - P(Y=0, D=1), and a three-way function returns H1, H0 or undetermined according to whether a one-sided confidence limit of each bound clears the threshold. Simulating many samples from a distribution well inside the overlap shows the function almost always answers undetermined.",
    }],
    ["cpp", {
      panelId: "cpp",
      explanation: "In C++ the observed cell counts of treatment and outcome sit in a std::array<int, 4>, the two bounds are computed as doubles, and the verdict is an enum class Verdict { H0, H1, Undetermined } chosen by comparing each bound's confidence limit with the threshold. A Monte Carlo loop with std::binomial_distribution estimates how often each verdict occurs for distributions inside each region and near a region boundary.",
    }],
    ["unison", {
      panelId: "unison",
      explanation: "In Unison the verdict is a data type with three constructors, type Verdict = H0 | H1 | Undetermined, so every caller must pattern-match on the undetermined case instead of ignoring it. The bounds are pure functions of observed Float frequencies, and test> watches pin the verdict for one distribution in each of the three regions, with content hashes recording exactly which decision rule produced each verdict.",
    }],
  ]),
  relationships: [
    {
      type: "cross-reference",
      targetId: "data-science-epistemic-potency-experiment-selection",
      description: "Epistemic potency chooses which experiment best narrows the bounds of a partially identified causal query; a ternary test decides, from the data in hand, whether those bounds settle a yes-or-no question or leave it undetermined.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-overlap-obstruction-hypothesis-testability",
      description: "Overlap obstruction says hypotheses whose induced sets of distributions overlap admit no uniformly consistent test; a ternary test responds by allowing an undetermined verdict where the observational evidence is compatible with both hypotheses.",
    },
    {
      type: "dependency",
      targetId: "data-hypothesis-testing",
      description: "A ternary test extends the classical accept-or-reject procedure with a third outcome, and the paper shows such tests can be obtained by combining ordinary binary tests, so the classical toolbox remains the building material.",
    },
    {
      type: "analogy",
      targetId: "logic-ltl-finite-infinite-trace-semantics",
      description: "A runtime monitor reading a finite trace prefix can answer inconclusive when the prefix extends to both satisfying and violating traces; a ternary test answers undetermined when the data fit causal models on both sides.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
