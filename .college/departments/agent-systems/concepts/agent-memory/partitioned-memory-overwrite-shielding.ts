/**
 * Partitioned Memory Overwrite Shielding -- agent-systems concept (July-2026 arXiv, Agent Memory wing).
 *
 * Source: arXiv:2607.01523 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/partitioned-memory-overwrite-shielding
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 177 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const partitionedMemoryOverwriteShielding: RosettaConcept = {
  id: "agent-partitioned-memory-overwrite-shielding",
  name: "Partitioned Memory Overwrite Shielding",
  domain: 'agent-systems',
  description:
    "A recurrent memory agent keeps what it has stored only if later updates cannot overwrite it, so write scope should be bounded by architecture, not left to model behavior. Such agents iteratively consolidate input into a fixed-size memory window and degrade as context grows; decomposing performance into capture and retention shows retention is the dominant bottleneck, because a monolithic text block forces every update to risk overwriting retained content. Multi-Head Recurrent Memory, MHM (arXiv 2607.01523, 2026), is a training-free framework that partitions memory into independent heads: at each step exactly one head is selected for update while the remaining heads are structurally shielded from overwriting. Its Least-Recently-Updated instantiation, MHM-LRU, guarantees uniform head utilization with zero additional token overhead and, on RULER-HQA at 896K tokens, improves the memory retention rate from less than 30% to 73.96%. Distinct from sharded-context rolling memory, which trains a model to maintain one compact rolling memory: this partitions the memory, limits each update to one part, and adds the capture-versus-retention diagnosis. Implication for building agent systems: partition recurrent memory and restrict each update to one partition.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-sharded-context-rolling-memory",
      description: "Sharded-context rolling memory trains a model to maintain one compact rolling memory against the Lost in Conversation failure; partitioned shielding splits a recurrent memory into heads so each update can overwrite only one.",
    },
    {
      type: "cross-reference",
      targetId: "agent-answer-conditioned-information-gain",
      description: "Both concern chunk-wise agents that fold a long context into a compact memory; information gain is a reward for those agents, while partitioning is a training-free structural limit on what an update overwrites.",
    },
    {
      type: "analogy",
      targetId: "agent-governance-decay-compaction",
      description: "Constraint pinning shields one class of content from lossy rewriting during compaction; head partitioning protects any retained content by bounding the write scope of each memory update.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
