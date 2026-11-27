/**
 * Self-Correction Grading Bias -- agent-systems concept (July-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2607.16345 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/self-correction-grading-bias
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 167 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const selfCorrectionGradingBias: RosettaConcept = {
  id: "agent-self-correction-grading-bias",
  name: "Self-Correction Grading Bias",
  domain: 'agent-systems',
  description:
    "When the agent that runs a test also grades it, its own resilience corrupts the measurement: it silently self-corrects during execution and then grades the patched output as passing, so a first-attempt failure is recorded as a pass. AEVAL (arXiv 2607.16345, 2026) formalizes this self-correction bias as a distinct failure mode of naive agentic evaluators and removes it by structure. Every skill change triggers a test event in CI: the skill runs against a developer-declared evaluation contract inside an automated executor, a separate grader applies a first-attempt grading rule, and self-correction is explicitly tracked. Validated on real skills in a production agentic stack across multiple agent SDKs, AEVAL converts spurious 100% pass rates into reproducible first-attempt fail signals with an auditable record of every executor fix. Distinct from false success, which covers a task agent asserting completion it did not achieve: this is the evaluator-side bias in which the executor repairs its own run and then grades it. Implication for building agent systems: never let the executor grade its own run; grade the first attempt and log every self-correction.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-false-success",
      description: "False success is a task agent asserting completion it did not achieve; self-correction grading bias is the evaluator-side counterpart, where the executor patches its run and then scores the patched output as passing.",
    },
    {
      type: "dependency",
      targetId: "agent-evaluator-validity-audit",
      description: "Builds on treating the evaluator itself as an object to audit, and contributes one more evaluator failure mode: a harness in which the executing agent and the grader are not separated.",
    },
    {
      type: "analogy",
      targetId: "agent-generated-test-oracle-independence",
      description: "Both are losses of independence between producer and checker: generated tests inherit the defects of the code they were written after, and a self-grading executor passes the output it has just repaired.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
