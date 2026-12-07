/**
 * Simultaneous Revision Aggregate Overshoot -- agent-systems concept (December-2026 arXiv, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2612.06884 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/simultaneous-revision-aggregate-overshoot
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 273 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const simultaneousRevisionAggregateOvershoot: RosettaConcept = {
  id: "agent-simultaneous-revision-aggregate-overshoot",
  name: "Simultaneous Revision Aggregate Overshoot",
  domain: 'agent-systems',
  description:
    "When several agents revise contributions to a shared aggregate at the same time, a full view of the state can make coordination worse, because each corrects the visible gap without sufficiently scaling its correction to the number of agents revising at once. A study of 1,817 organizations of 14 LLM agents (GPT-6 Luna and DeepSeek V4.1) on threshold-provision, congestion and renewable-commons tasks (arXiv 2612.06884, 2026) found that under simultaneous revision, full visibility reduced goal attainment below isolation by 41 percentage points for GPT-6 Luna and 15 for DeepSeek, whereas sequential revision raised attainment in congestion and the commons over 97%. In congestion the failure was aggregate overshoot, which a team-total dashboard did not prevent; in threshold provision, visible nonparticipation triggered further withdrawal for GPT-6 Luna, which the dashboard substantially reduced. Distinct from the homogeneous-agent symmetry trap, where like agents collide without communication and roles fix it, this covers agents sharing an accurate view that overshoot because their updates land together, which a new update schedule fixes and more information does not. Implication for building agent systems: choose update policy with information policy, matched to the failure mechanism.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-homogeneous-agent-symmetry-trap",
      description: "Both are failures of agents acting concurrently on shared targets; the symmetry trap arises without communication and is fixed by roles, while overshoot arises under full visibility and is fixed by sequencing updates.",
    },
    {
      type: "cross-reference",
      targetId: "agent-context-divergence",
      description: "Context divergence blames stale or mismatched views of shared state; overshoot occurs even when every agent's view is accurate and complete, so the update schedule rather than the information decides the outcome.",
    },
    {
      type: "analogy",
      targetId: "agent-semantic-concurrency-control",
      description: "Concurrency control resolves conflicting simultaneous writes to shared state; overshoot is the numeric analogue, where simultaneous correct-looking updates to one aggregate compound, and serializing them restores the intended total.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
