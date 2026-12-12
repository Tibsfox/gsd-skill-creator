/**
 * Reread-Revert Ambiguity -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Agent Memory wing).
 *
 * Source: arXiv:2610.07715 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/reread-revert-ambiguity
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 297 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const rereadRevertAmbiguity: RosettaConcept = {
  id: "agent-reread-revert-ambiguity",
  name: "Reread-Revert Ambiguity",
  domain: 'agent-systems',
  description:
    "Observing a value again is not evidence that it changed: a re-read of an old source and a genuine revert can produce the same observed sequence of values while requiring opposite current answers, so a memory system can restore a retired value just because an old statement reappears. A study (arXiv 2610.07715, 2026) on 130 extractor-selected atomic transitions derived from software fixes finds that identity-based temporal memory reaches 98.5% model-judged accuracy in the ordinary transition condition, while appending a verbatim re-read reduces accuracy to 10.8% and raises the stale-value rate to 88.5%. A guard that refuses to reactivate a retired value restores accuracy to 97.7% and reduces that rate to 0.8% in the constructed re-read condition, but cannot also recognize a legitimate revert without change provenance. Distinct from temporal supersession memory, which retires an older value when a newer observation of the same key arrives, this shows such a rule cannot tell a re-read from a revert. Implication for building agent systems: record where a change came from separately from what was observed before letting a retired value become current again.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-temporal-supersession-memory",
      description: "Supersession retires an older value when a newer observation of the same key arrives; a verbatim re-read supplies exactly such an observation, so this concept adds the change-provenance check that supersession lacks.",
    },
    {
      type: "cross-reference",
      targetId: "agent-bi-temporal-fact-invalidation",
      description: "Bi-temporal invalidation also acts on a later contradicting fact; the re-read case shows that a freshly ingested old statement can reinstate a retired value unless ingestion is kept apart from evidence of change.",
    },
    {
      type: "analogy",
      targetId: "logic-replication-corroboration-lineage-quotient",
      description: "Both separate repetition from new evidence: the lineage quotient counts a relayed report as one evidential root, and a re-read old statement is likewise a repeated observation, not evidence the value changed.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
