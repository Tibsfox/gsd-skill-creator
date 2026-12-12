/**
 * Retention Selection Disentanglement -- agent-systems concept (memory-2025-2026, Agent Memory wing).
 *
 * Source: arXiv:2610.00366 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/retention-selection-disentanglement
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 283 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const retentionSelectionDisentanglement: RosettaConcept = {
  id: "agent-retention-selection-disentanglement",
  name: "Retention Selection Disentanglement",
  domain: 'agent-systems',
  description:
    "An evaluation of bounded agent memory measures three decisions at once unless it separates them: what is retained as information arrives, what is selected once a query appears, and what history the method can access. A streaming-recall benchmark (arXiv 2610.00366, 2026) crosses retention and selection rules over the same 300 seeded episodes. Holding access fixed, query-aware selection improves required-fact recall by 15.5 percentage points (95% CI: 12.8 to 18.2), whereas a mixed comparison that also changes history access reports a 68.7-point advantage, of which 53.2 points are attributable to access. Under bounded retention, query-aware, dense and oracle selection reach the retention ceiling, all 319 observed failures in the bounded recency condition are caused by eviction rather than ranking errors, and recall falls to 0% as targets recede far into the past. Distinct from ablation identifiability conditions, which ask when a workload can reveal a memory tier's benefit, this concept decomposes a reported gain into retention, selection and access. Implication for building agent systems: compare memory designs at fixed access and report retention and selection gains separately before crediting a retriever.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-memory-ablation-identifiability-conditions",
      description: "Builds on the question of when an ablation can show a memory benefit by adding a decomposition that attributes a measured gain to retention, selection or access.",
    },
    {
      type: "cross-reference",
      targetId: "agent-load-bearing-eviction",
      description: "Load-bearing eviction chooses what to drop when history outgrows the budget; the disentangled benchmark shows that under bounded recency every observed failure was eviction, not ranking.",
    },
    {
      type: "cross-reference",
      targetId: "agent-delivered-memory-use-audit",
      description: "Both refuse to credit memory from a single end score: the use audit checks whether a delivered entry was used, this concept checks whether a gain came from retention, selection or access.",
    },
    {
      type: "cross-reference",
      targetId: "agent-render-matched-memory-evaluation",
      description: "Retention-selection disentanglement found that 53.2 points of a 68.7-point mixed advantage were attributable to history access; render-matched memory evaluation finds presentation playing that role, with an apparent +0.182 RevisionLedger gain on changed-then-restored values coming almost entirely from easier presentation.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
