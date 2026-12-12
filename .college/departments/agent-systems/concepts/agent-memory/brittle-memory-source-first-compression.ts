/**
 * Brittle Memory Source-First Compression -- agent-systems concept (arXiv 18-month scan 2025-2026, Agent Memory wing).
 *
 * Source: arXiv:2606.25449 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/brittle-memory-source-first-compression
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 284 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const brittleMemorySourceFirstCompression: RosettaConcept = {
  id: "agent-brittle-memory-source-first-compression",
  name: "Brittle Memory Source-First Compression",
  domain: 'agent-systems',
  description:
    "A compressed memory that keeps a wrong conclusion but drops the work behind it can lead a model to re-emit the stale value as a confident answer, where an empty memory leads it to abstain. This brittle memory turns on whether the memory kept a re-derivation basis (the source) rather than the answer. Reclaim evaluation (arXiv 2606.25449, 2026) measures it judge-free: induce a known drift, compress at a fixed budget, deliver a correction that names the error, and score exact recovery. Varying only what the compression keeps isolates correctability from capability and size; an 8B model and a frontier one wall in the same place. A one-line source-first policy, keep the recomputable source and drop the re-derivable conclusion, restores correctability at equal budget where the source is compact and identifiable, with a length-matched control, and the finding replicates across three deployed memory systems, MultiWOZ and tau-bench. Distinct from load-bearing eviction, which keeps the exact units the next call consumes: this adds correctability as the criterion for what compression keeps. Implication for building agent systems: compress memory by keeping the recomputable source, not the conclusion alone.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-load-bearing-eviction",
      description: "Load-bearing eviction decides what to keep by fidelity to what the next call consumes; source-first compression decides by whether a later correction can still be applied to what was kept.",
    },
    {
      type: "cross-reference",
      targetId: "agent-budget-conditioned-consolidation",
      description: "Budget-conditioned consolidation chooses between keeping raw records and consolidating them under budget pressure; brittle memory holds the budget fixed and shows that what the consolidation keeps decides correctability.",
    },
    {
      type: "cross-reference",
      targetId: "agent-compaction-summary-source-grounding",
      description: "Both treat a compressed summary's conclusions as weaker than their sources: source grounding separates environment facts from compressor reasoning, and source-first compression keeps the basis from which a conclusion can be re-derived.",
    },
    {
      type: "cross-reference",
      targetId: "agent-support-certificate-memory-repair",
      description: "Both concern stored conclusions after a correction: source-first compression keeps the basis that makes a conclusion correctable, and support certificates say which stored conclusions a corrected source obliges the system to repair.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
