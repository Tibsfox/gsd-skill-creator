/**
 * Compaction Summary Source Grounding -- agent-systems concept (October-2026 arXiv, Agent Memory wing).
 *
 * Source: arXiv:2610.20927 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/compaction-summary-source-grounding
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 222 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const compactionSummarySourceGrounding: RosettaConcept = {
  id: "agent-compaction-summary-source-grounding",
  name: "Compaction Summary Source Grounding",
  domain: 'agent-systems',
  description:
    "A compaction summary adds as well as records: compaction prompts ask for decisions and next steps, so it mixes facts established by the environment with reasoning written by the compressor, and the agent cannot tell the two apart afterwards. In an analysis of a widely used structured compressor, 83% of failed runs trace back to an action that carries out a specific summary entry, most of which no environment output supports. Source-Judged Compaction (SJC) (arXiv 2610.20927, 2026) is a training-free post-processing step that scores each summary entry for whether it has a source in the environment outputs or the previous summary and removes those that do not, using Jev, a non-generative decision model that answers with a calibrated probability. On AppWorld and OfficeBench with two agent models, SJC improves cross-run reliability over the underlying compressor by 2.1%-8.9% without increasing the agent's token usage. Distinct from memory authority collapse, where a sourced claim loses the constraints on its use: this covers entries the compressor wrote with no source. Implication for building agent systems: check each summary entry for a source before treating it as established state.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-memory-authority-collapse",
      description: "Authority collapse covers a sourced claim that loses the constraints on its use during consolidation; source grounding covers summary entries that the compressor wrote with no environment source at all.",
    },
    {
      type: "cross-reference",
      targetId: "agent-governance-decay-compaction",
      description: "Governance decay treats the compaction layer as a failure surface through what a summary drops, such as a constraint; source grounding addresses the opposite error, what a summary adds.",
    },
    {
      type: "cross-reference",
      targetId: "memory-authority-label",
      description: "The shipped skill records what kind of statement a memory was, own inference included, to limit authority at use time; source grounding instead checks each entry for a source and removes the unsourced.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
