/**
 * User Simulator Fidelity Confound -- agent-systems concept (November-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2611.34044 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/user-simulator-fidelity-confound
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 260 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const userSimulatorFidelityConfound: RosettaConcept = {
  id: "agent-user-simulator-fidelity-confound",
  name: "User Simulator Fidelity Confound",
  domain: 'agent-systems',
  description:
    "In interactive evaluation the LLM-based user simulator is part of the measuring instrument: a simulator can drift from its assigned goal or fail to explore all specified options, causing evaluation errors incorrectly attributed to the assistant. A benchmark of 500 Hierarchical Task Network (HTN) workflows (arXiv 2611.34044, 2026) measures simulator fidelity in multi-step workflows with sequential tasks, fallback logic and cross-task dependencies. Fidelity degrades sharply with workflow complexity, goal drift accounts for the majority of failures, and the same simulator scores substantially better or worse across assistant response styles. ReUST (Reasoning + User State Tracking), a prompting strategy that maintains state information across dialogue turns, improves goal success rate by more than 12 points for mid-sized and large models and reduces sensitivity to response style. Distinct from the evaluator validity audit, which covers failures on the scoring side: this adds the simulated user, which generates the test dialogue, as a fallible part of the instrument. Implication for building agent systems: measure simulator fidelity on the workflows under test, across assistant response styles, before attributing a failed dialogue to the assistant.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-evaluator-validity-audit",
      description: "The evaluator validity audit treats the scoring harness as a fallible artifact with named failure modes; the simulator fidelity confound extends that scrutiny to the simulated user that generates the dialogue being scored.",
    },
    {
      type: "analogy",
      targetId: "agent-version-dependent-judge-error",
      description: "A fixed judge's error is not invariant to the agent it scores, and a user simulator's fidelity varies with the assistant's response style: in both, the instrument's error depends on the system being measured.",
    },
    {
      type: "analogy",
      targetId: "agent-self-correction-grading-bias",
      description: "Both are instrument-side hazards with their own mechanism: there the executing agent silently self-corrects and grades the patched output as passing, here the simulated user drifts and the failure is charged to the assistant.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
