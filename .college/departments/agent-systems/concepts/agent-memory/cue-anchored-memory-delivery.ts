/**
 * Cue-Anchored Memory Delivery -- agent-systems concept (July-2026 arXiv, Agent Memory wing).
 *
 * Source: arXiv:2607.20972 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/cue-anchored-memory-delivery
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 173 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const cueAnchoredMemoryDelivery: RosettaConcept = {
  id: "agent-cue-anchored-memory-delivery",
  name: "Cue-Anchored Memory Delivery",
  domain: 'agent-systems',
  description:
    "Reliable agent memory is a delivery problem, not a storage problem: the dependable channel is one the agent never has to think about. Documents must be deliberately written and read back; situationally-bound operational facts (gotchas, local conventions) need a second tier that is a harness property, not an agent choice. The cue-anchored memory model (arXiv 2607.20972, 2026) gives memories first-class trigger conditions over a composable vocabulary (path, symbol, semantic, event, temporal), evaluated deterministically by the harness. In a controlled evaluation on a real coding task, voluntary memory use was near zero even with a pre-seeded store (0 memory operations in 114 turns) and deterministic injection delivered in every seeded run with zero false alarms; in a repeated-compaction decay probe, facts injected from a harness-owned store arrived intact through all 138 compact-resumes, while the same facts held only in conversation vanished at the first summary. Distinct from prospective memory, which measures whether a model spontaneously recalls a latent constraint: this adds the harness mechanism that removes the agent's read and write decision. Implication for building agent systems: attach trigger conditions to memories and have the harness inject them.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-prospective-memory",
      description: "Prospective memory benchmarks an agent's capacity to spontaneously recall a latent constraint and concludes trigger monitoring is needed; cue-anchored delivery supplies that monitoring as deterministic, harness-evaluated trigger conditions.",
    },
    {
      type: "cross-reference",
      targetId: "agent-anticipatory-memory",
      description: "Anticipatory memory adds write-time triggers that still feed query-conditioned similarity retrieval; cue-anchored delivery makes the trigger a deterministic harness-evaluated condition that fires injection with no agent decision.",
    },
    {
      type: "cross-reference",
      targetId: "agent-governance-decay-compaction",
      description: "Both confront content lost across compaction: constraint pinning protects governance constraints only, while a harness-owned store re-delivers operational facts intact through repeated compact-resumes when summaries carry none.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
