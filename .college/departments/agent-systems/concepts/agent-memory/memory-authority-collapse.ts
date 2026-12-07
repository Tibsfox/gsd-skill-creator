/**
 * Memory Authority Collapse -- agent-systems concept (August-2026 arXiv scan, Agent Memory wing).
 *
 * Source: arXiv:2608.01679 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/memory-authority-collapse
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 178 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const memoryAuthorityCollapse: RosettaConcept = {
  id: "agent-memory-authority-collapse",
  name: "Memory Authority Collapse",
  domain: 'agent-systems',
  description:
    "Memory consolidation is an implicit authorization boundary: it determines whether stored information may later be consumed as a user fact, an attested observation or a standing instruction. Authority collapse is the failure in which consolidation preserves a claim while erasing the source constraints governing its authorized use, so the stored memory implies greater authority than its source permits. AuthMem-Bench (arXiv 2608.01679, 2026) is a controlled paired benchmark that holds the focal claim and downstream task fixed while varying only source authority; across seven consolidators and seven LLM backbones, collapse appears in 48 of 49 evaluated configurations. In a controlled action-grounded evaluation, collapsed memories without authority metadata yield a mean unauthorized-action rate of 50.3%; end to end, automatically predicted and persisted authority labels reduce the observed unauthorized-action rate from 16.9% to 0.0% while benign task success remains essentially unchanged. Distinct from governance decay under compaction, where a constraint is dropped outright: here the claim survives and only its authority is lost. Implication for building agent systems: persist an authority label with every consolidated memory, preserving the authority under which it may be reused.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "agent-governance-decay-compaction",
      description: "Compaction there drops a governance constraint from context; consolidation here keeps the claim and drops the source constraints on its use, so both make a context-management step a safety-critical failure surface.",
    },
    {
      type: "dependency",
      targetId: "agent-memory-consolidation",
      description: "Authority collapse happens at the consolidation phase that merges and re-indexes long-lived memory; the remedy is an authority label carried through whatever that phase writes.",
    },
    {
      type: "cross-reference",
      targetId: "agent-memory-use-warrant",
      description: "The use warrant is a read-side check on whether a retrieved memory should be surfaced; authority preservation is the write-side counterpart, recording what kind of use the source ever permitted.",
    },
    {
      type: "cross-reference",
      targetId: "agent-compaction-summary-source-grounding",
      description: "Memory authority collapse is countered by persisting an authority label with every consolidated memory, preserving the authority under which a surviving claim may be reused, whereas compaction summary source grounding scores each summary entry for a source and removes the entries without one.",
    },
    {
      type: "cross-reference",
      targetId: "agent-learned-behavior-ambient-authority",
      description: "Memory authority collapse is countered by persisting an authority label with every consolidated memory, while the remedy for learned behavior ambient authority binds each learned artifact of a self-evolving agent to its episode's policy key and filters by that label before ranking.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
