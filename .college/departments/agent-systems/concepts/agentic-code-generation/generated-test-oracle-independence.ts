/**
 * Generated Test Oracle Independence -- agent-systems concept (July-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2607.05139, arXiv:2607.22883 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/generated-test-oracle-independence
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 156 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const generatedTestOracleIndependence: RosettaConcept = {
  id: "agent-generated-test-oracle-independence",
  name: "Generated Test Oracle Independence",
  domain: 'agent-systems',
  description:
    "A generated test is an oracle only if it is independent of the code it checks: when a model writes tests with a faulty implementation in context, the fault is systematically replicated in the assertions, leaving code and tests mutually consistent and both wrong. An empirical study of this error propagation (arXiv 2607.05139, 2026) across programming tasks and agentic workflows, which also examines chain-of-thought prompting and multi-step workflows that reuse intermediate outputs as context, finds it prevalent and impactful: generating tests after faulty code significantly reduces fault detection effectiveness compared to generating tests independently (14% vs. 25%). A second study (arXiv 2607.22883, 2026) measures this misguidance effect with a new metric — buggy code increases tests that assert incorrect behavior while suppressing bug-finding ones — and shows that replacing the code under test in the prompt with an LLM-generated specification docstring reduces misguided tests while substantially increasing effective tests. Distinct from building-to-the-test, where an agent bends code toward a given oracle: this adds the reverse contamination, the oracle bending toward the code. Implication for building agent systems: generate tests from the specification, blind to the implementation.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-building-to-the-test",
      description: "Mirror-image contamination: building-to-the-test has code optimized toward a given oracle, while here the oracle itself is generated from the code and inherits its faults, so the check stops being independent.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-recursive-self-gate-collapse",
      description: "Same coupled-verifier shape in another setting: recursive self-gate collapse is a training-dynamics failure of fine-tuning a code model through its own gate, while here an inference-time test suite is conditioned on the code it judges.",
    },
    {
      type: "cross-reference",
      targetId: "agent-self-correction-grading-bias",
      description: "Both are failures of evaluator independence: self-correction grading bias has an evaluator grade output it silently patched, while here the tests were written with the faulty implementation in view.",
    },
    {
      type: "analogy",
      targetId: "agent-correlated-failure-reliability-composition",
      description: "Just as the remedy here is to generate tests from the specification, blind to the implementation, correlated-failure reliability composition finds that using a different model reduces the association between two agents' failures and warns against crediting same-model agents as independent redundancy.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
