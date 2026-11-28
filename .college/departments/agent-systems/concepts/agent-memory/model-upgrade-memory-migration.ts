/**
 * Model Upgrade Memory Migration -- agent-systems concept (September-2026 arXiv, Agent Memory wing).
 *
 * Source: arXiv:2609.05339 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/model-upgrade-memory-migration
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 199 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const modelUpgradeMemoryMigration: RosettaConcept = {
  id: "agent-model-upgrade-memory-migration",
  name: "Model Upgrade Memory Migration",
  domain: 'agent-systems',
  description:
    "A model or embedding upgrade is a migration of an existing memory store: a new model may interpret old notes differently, and mixed embedding versions may break retrieval. A controlled study (arXiv 2609.05339, 2026) holds one history as verbatim long context (LC-RAW), retrieval chunks (RAG), model-compressed notes (NOTES) or a fixed-schema knowledge graph (KG-fixed), on 48 synthetic histories and two open-weight models under 10 billion parameters. KG-fixed accuracy changes by only +0.0004 ± 0.0020 following a writer swap, while NOTES shift by +9.91 or -13.28 percentage points depending on the migration direction. A 50/50 mixed index captures only 4.96 points of the 11.90-point gain from full re-embedding. Store-only repair of NOTES misses a 90% recovery target in all 48 cases; retaining raw source history recovers 34 of 48 for one tested direction. Distinct from cross-model memory adaptation, which makes one backbone's memory usable by another: this adds embedding-space isolation, direction-specific migration testing and source retention. Implication for building agent systems: keep embedding spaces strictly isolated, test each migration direction, and retain raw histories for repair.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-cross-model-memory-adaptation",
      description: "Cross-model adaptation frames memory as a cross-backbone transfer problem to be solved by adapting how memory is stored and presented; migration instead tests what an existing store loses when its model or embedder is upgraded.",
    },
    {
      type: "analogy",
      targetId: "agent-model-handoff-tax",
      description: "The handoff tax is the cost a receiving model pays to continue another model's trajectory within a run; migration finds the same writer-reader coupling in notes that outlive a model upgrade.",
    },
    {
      type: "cross-reference",
      targetId: "agent-read-time-memory-curation",
      description: "Both argue for retaining raw source history: read-time curation keeps it so abstraction can wait for the task, and migration keeps it because store-only repair of compressed notes failed after a swap.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
