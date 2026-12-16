/**
 * Metaproductivity-Performance Mismatch -- agent-systems concept (self-improving agents 2026-12, Integration & Evaluation wing).
 *
 * Source: arXiv:2510.21614, arXiv:2505.22954, arXiv:2602.04837 (2025, 2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/metaproductivity-performance-mismatch
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 324 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const metaproductivityPerformanceMismatch: RosettaConcept = {
  id: "agent-metaproductivity-performance-mismatch",
  name: "Metaproductivity-Performance Mismatch",
  domain: 'agent-systems',
  description:
    "In self-improving search, a variant's own benchmark score is a poor guide to how far its descendants will get, so greedily expanding the top scorer can abandon lineages that would have gone further. In the Darwin Gödel Machine, DGM (arXiv 2505.22954, 2025), always expanding the best node reached 39.7% on SWE-bench and 30.0% on Polyglot, against the full system's 50.0% and 38.0%. The Huxley-Gödel Machine, HGM (arXiv 2510.21614, 2025), names the gap the Metaproductivity-Performance Mismatch and steers search by estimated clade-metaproductivity (CMP), which aggregates the benchmark performances of an agent's descendants: SICA's and DGM's selection criteria correlate with empirical CMP at only 0.444 and 0.285 on SWE-Verified-60, where HGM's estimator reaches a weighted 0.778, and HGM beats prior self-improving coding-agent methods on SWE-bench Verified and Polyglot with fewer allocated CPU hours. Group-Evolving Agents (arXiv 2602.04837, 2026) share experience across a parent group and more effectively convert early-stage exploratory diversity into sustained, long-term progress; the worst of its top-5 agents (58.3%) beats the best DGM agent (56.7%) on SWE-bench Verified. Distinct from integrate-not-select self-improvement, which drops candidate task evaluation and merges sibling mechanisms, this concerns the selection signal itself: a score measures the variant, not its lineage's potential. Implication for building agent systems: choose which skill or agent to refine next by its descendants' evidence, not by its own rating.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-integrate-not-select-self-improvement",
      description: "Integrate-not-select stops choosing one evaluated child and merges sibling mechanisms instead; the mismatch questions the signal such selection used, since SICA's and DGM's selection criteria correlate weakly with the best results reachable among an agent's descendants.",
    },
    {
      type: "cross-reference",
      targetId: "agent-improvement-dynamics-forecasting",
      description: "Improvement dynamics forecasting predicts a single modification's task-level outcomes before evaluation, whereas clade-metaproductivity estimates a variant's improvement potential from the pooled evaluations of the descendants already built from it.",
    },
    {
      type: "cross-reference",
      targetId: "agent-stepping-stone-archives",
      description: "Keeping non-best variants available as parents is what the mismatch calls for: in the Darwin Gödel Machine, always expanding the best node finished below the full system on both SWE-bench and Polyglot.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
