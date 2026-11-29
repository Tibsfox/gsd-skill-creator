/**
 * Model Handoff Tax -- agent-systems concept (August-2026 arXiv scan, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2608.24358 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/model-handoff-tax
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 187 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const modelHandoffTax: RosettaConcept = {
  id: "agent-model-handoff-tax",
  name: "Model Handoff Tax",
  domain: 'agent-systems',
  description:
    "Switching the model that drives an agent run is not free: the receiver must continue a non-native trajectory produced by another model, and on escalation that continuation carries a cost-quality penalty. The Handoff Tax study (arXiv 2608.24358, 2026) pairs low-cost, low-capability (LC) and high-cost, high-capability (HC) models from the Claude and GPT families on coding-agent runs and varies handoff direction, timing, and interface, comparing full-trajectory transfer, compaction, and trajectory removal while preserving the repository state. Across both families, full-trajectory escalation recovers less than half of the LC-to-HC quality gap while incurring a substantial cost premium; downshift, by contrast, offers a favorable cost-quality point. The preferred interface reverses with direction: reducing LC-model trajectory information improves escalation quality, whereas removing the HC-model trajectory reduces downshift quality. Distinct from cross-model memory adaptation, which adapts stored memory so a different backbone can use it: the handoff tax prices a mid-run switch on the live in-context trajectory and makes what the receiver inherits depend on direction. Implication for building agent systems: budget for the switch itself, trim the weaker model's history when escalating, and keep the stronger model's history when downshifting.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "agent-cross-model-memory-adaptation",
      description: "Cross-model memory adaptation treats stored memory as a cross-backbone transfer problem; the handoff tax finds the same model mismatch in the live trajectory a receiving model must continue mid-run.",
    },
    {
      type: "cross-reference",
      targetId: "trajectory-escalation-router",
      description: "The shipped skill decides from the partial trajectory when to escalate; the handoff tax prices that switch and indicates the stronger model should inherit less of the weaker model's history.",
    },
    {
      type: "cross-reference",
      targetId: "agent-conformal-cascade-deferral",
      description: "Conformal cascade deferral decides when a cheaper tier should defer to a stronger one; the handoff tax adds what the receiving model loses by continuing a trajectory it did not produce.",
    },
    {
      type: "cross-reference",
      targetId: "agent-inherited-work-acceptance-bias",
      description: "The model handoff tax advises on the history a receiving model inherits, trimmed when escalating from the weaker model and kept when downshifting from the stronger one; inherited work acceptance bias advises verifying inherited work against the original request on resume or handoff.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
