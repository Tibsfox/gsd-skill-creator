/**
 * Pressure Field Stigmergic Coordination -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2601.08129 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/pressure-field-stigmergic-coordination
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 307 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const pressureFieldStigmergicCoordination: RosettaConcept = {
  id: "agent-pressure-field-stigmergic-coordination",
  name: "Pressure Field Stigmergic Coordination",
  domain: 'agent-systems',
  description:
    "Agents can coordinate without messages or hierarchy by working locally on a shared artifact: measurable quality signals define a pressure landscape, agents act where pressure is high, and temporal decay prevents premature convergence. Pressure-field coordination (arXiv 2601.08129, 2026) formalizes this as optimization over a pressure landscape and proves convergence guarantees under mild conditions. On meeting room scheduling across 1,350 trials it reaches a 48.5% aggregate solve rate versus 12.6% for conversation-based coordination, 1.5% for hierarchical control, and 0.4% for sequential and random baselines (all pairwise comparisons p < 0.001). Disabling temporal decay reduces solve rate by 10 percentage points, easy problems reach 86.7%, and performance stays consistent from 1 to 4 agents, all on this one scheduling task. Distinct from simultaneous-revision aggregate overshoot, where agents revising a shared aggregate at once under full visibility fail together and update and information policy are the repair, this drops messages entirely and steers agents only by the artifact's quality gradients. Implication for building agent systems: when the work product exposes a measurable quality signal, let agents act on it directly instead of routing coordination through a manager or conversation.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-simultaneous-revision-aggregate-overshoot",
      description: "Both concern agents changing one shared artifact at the same time; overshoot shows simultaneous revision with a full view can fail together, while pressure fields steer each agent by local quality gradients damped by decay.",
    },
    {
      type: "cross-reference",
      targetId: "agent-coordination-surface",
      description: "A pressure field is one concrete design for the coordination surface, in which an agent's information access reduces to reading quality gradients off the shared artifact instead of receiving routed messages.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-cross-inhibition-collective-decision",
      description: "Both obtain a collective outcome from local rules alone: cross-inhibition through pairwise opinion encounters among members, pressure-field coordination through each agent reading a decaying quality landscape on the shared artifact.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
