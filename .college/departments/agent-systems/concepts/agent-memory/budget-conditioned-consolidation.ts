/**
 * Budget-Conditioned Consolidation -- agent-systems concept (July-2026 arXiv, Agent Memory wing).
 *
 * Source: arXiv:2607.17545 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/budget-conditioned-consolidation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 175 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const budgetConditionedConsolidation: RosettaConcept = {
  id: "agent-budget-conditioned-consolidation",
  name: "Budget-Conditioned Consolidation",
  domain: 'agent-systems',
  description:
    "Whether agent memory should keep raw records or consolidate them is a decision conditioned on budget pressure, not a fixed design choice. Retention preserves exact details but may not fit under a tight budget; consolidation improves coverage per token but risks losing query-critical details. The decision rule (arXiv 2607.17545, 2026) decomposes each operator's utility (Merge, Abstract, or Rewrite) into a coverage effect on evidence omitted by retention and a signed replacement effect on raw evidence that already fits. Offline Abstraction-Safety (OAS) estimates action utilities from pre-generation features with held-out harm calibration. On LongMemEval, consolidation improves absolute accuracy by up to 48% under tight budgets, whereas retention is preferable under loose budgets; LoCoMo replicates this crossover at a smaller budget, and on both datasets cross-note abstraction and merging generally outperform local rewriting when compression is necessary. Distinct from memory consolidation as an offline phase that merges, decays, and re-indexes memory between sessions: this adds the rule for when consolidating beats retaining and which operator to pick. Implication for building agent systems: decide retain versus consolidate from the budget at hand, not once per system.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-memory-consolidation",
      description: "Takes the offline merge, decay and re-index phase as given and adds the decision of when its operators should replace raw retention, a preference that flips with relative budget pressure.",
    },
    {
      type: "cross-reference",
      targetId: "agent-load-bearing-eviction",
      description: "Load-bearing eviction frames memory management as a fidelity problem and refuses compression outright; budget-conditioned consolidation instead weighs compression's signed replacement effect against its coverage effect at each budget.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-experience-compression-spectrum",
      description: "The compression spectrum places memory forms on one quantitative axis and leaves adaptive cross-level compression as a missing interface; this concept supplies a budget-dependent rule for selecting the compression operator.",
    },
    {
      type: "cross-reference",
      targetId: "agent-memory-budget-hysteresis",
      description: "Budget-conditioned consolidation finds consolidation helps under tight budgets and retention under loose ones, while memory budget hysteresis shows any policy that only keeps or drops entries carries a residual-deficit floor, so CrystalMem demotes entries across four fidelity states instead.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
