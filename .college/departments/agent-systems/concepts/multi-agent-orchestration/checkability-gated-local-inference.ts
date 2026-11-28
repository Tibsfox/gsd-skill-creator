/**
 * Checkability-Gated Local Inference -- agent-systems concept (September-2026 arXiv, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2609.31540 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/checkability-gated-local-inference
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 212 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const checkabilityGatedLocalInference: RosettaConcept = {
  id: "agent-checkability-gated-local-inference",
  name: "Checkability-Gated Local Inference",
  domain: 'agent-systems',
  description:
    "Whether a task can stay on a cheap local model is a property of the task: a task is checkable when it exposes a cheap, deterministic test, an intrinsic check, that rejects outputs violating a necessary correctness condition. Touchstone (arXiv 2609.31540, 2026) is a local-first pipeline for network automation, where sending every input to a third-party frontier LLM exports sensitive artifacts. It generates candidates with seven off-the-shelf small language models (1-8B parameters), rejects responses with task-specific intrinsic checks, and escalates unresolved inputs to a frontier LLM. On conflict detection and intent translation it reaches 98.6% and 93.8% end-to-end accuracy while escalating only 16% and 17% of inputs, respectively; on TeleQnA, a knowledge-only control with no task-specific intrinsic checks, it cannot match the frontier baseline's accuracy. Distinct from conformal cascade deferral, which decides when to defer from a calibrated prediction set: this adds a task-level criterion for whether cheap-first is viable at all, with the task's own check as the escalation signal. Implication for building agent systems: keep inference on a small local model only where task semantics support a precise, low-cost check, and escalate the rest.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-conformal-cascade-deferral",
      description: "Both gate a cheap-first cascade: conformal deferral accepts a tier when its calibrated prediction set collapses to one answer, checkability accepts when a deterministic task check does not reject the output.",
    },
    {
      type: "cross-reference",
      targetId: "trajectory-escalation-router",
      description: "The shipped router decides mid-run, from the partial trajectory, whether to escalate; checkability answers the earlier question of which tasks can start and stay on the cheap model.",
    },
    {
      type: "analogy",
      targetId: "agent-guarded-behavior-compilation-deopt",
      description: "Same shape of a cheap path behind a guard with a stronger fallback: there a calibrated guard protects compiled behavior, here a deterministic intrinsic check protects small-model output.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
