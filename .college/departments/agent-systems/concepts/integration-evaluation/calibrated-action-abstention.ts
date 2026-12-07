/**
 * Calibrated Action Abstention -- agent-systems concept (July-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2607.10059 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/calibrated-action-abstention
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 171 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const calibratedActionAbstention: RosettaConcept = {
  id: "agent-calibrated-action-abstention",
  name: "Calibrated Action Abstention",
  domain: 'agent-systems',
  description:
    "Knowing when not to act is a separate, measurable capability of a tool-using agent, made visible by scoring each task against a twin in which acting is wrong. AgentAbstain (arXiv 2607.10059, 2026) measures agentic abstention, the calibrated ability to recognize when not to act, with paired tasks: a should-act task and a should-abstain variant produced by a controlled perturbation to the instruction, tool or environment state, credited only when correct on both sides. It holds 263 paired tasks across 42 executable sandbox environments, over a taxonomy of 8 abstention scenarios spanning pre-execution reasoning and runtime discovery. Across 17 frontier LLMs in 4 agent harnesses the best agent (Gemini 3.1 Pro) achieves only 59.5% paired accuracy, abstention capability is largely independent of general task-solving capability, and agents show post-hoc abstention, executing irreversible actions before recognizing the trigger. Distinct from goal-state inference, which gates on goal ambiguity before execution: this treats abstention as a calibrated capability that also covers triggers discovered at runtime. Implication for building agent systems: test abstention with paired tasks, and check for abstention triggers before irreversible actions, not after.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-goal-state-inference",
      description: "Goal-state inference handles one abstention trigger, divergent candidate goals before execution; calibrated abstention widens the construct to conflicting constraints, tool failures and triggers discovered at runtime, and measures it with paired tasks.",
    },
    {
      type: "cross-reference",
      targetId: "agent-structured-spec-gate",
      description: "The structured-spec gate is one hard-coded abstention rule, refusing dispatch when a typed contract is missing; calibrated abstention is the general capability such gates stand in for, with a paired design to test it.",
    },
    {
      type: "cross-reference",
      targetId: "agent-action-graded-harm-severity",
      description: "Post-hoc abstention matters most when the action already executed cannot be undone, which is the reversibility dimension the action-graded severity scale scores; that scale offers a way to grade such failures by harm.",
    },
    {
      type: "cross-reference",
      targetId: "agent-refutation-oriented-action-verification",
      description: "Calibrated action abstention finds agents executing irreversible actions before recognizing the abstention trigger, and refutation-oriented action verification is a procedure that executes a state-mutating action only if no hypothesis for how it could be wrong survives testing.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-strategic-confidence-miscalibration",
      description: "Calibrated abstention credits an agent only when it is right on both a should-act task and its should-abstain twin; strategic confidence miscalibration treats the confidence an agent reports to a user deciding whether to delegate as a strategic signal that incentives can inflate.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
