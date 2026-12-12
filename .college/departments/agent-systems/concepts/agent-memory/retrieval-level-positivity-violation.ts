/**
 * Retrieval-Level Positivity Violation -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Agent Memory wing).
 *
 * Source: arXiv:2610.02070 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/retrieval-level-positivity-violation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 296 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const retrievalLevelPositivityViolation: RosettaConcept = {
  id: "agent-retrieval-level-positivity-violation",
  name: "Retrieval-Level Positivity Violation",
  domain: 'agent-systems',
  description:
    "A stored memory's utility is identifiable only if retrieval exposes that memory with a known, nonzero probability: a memory that is never retrieved produces identical outcomes whether it is kept or deleted, so store-level interventions leave its value unidentified, a retrieval-level positivity violation. Causal Memory Policy, CMP (arXiv 2610.02070, 2026), restores identification by intervening on retrieval itself, reserving a fixed number of context slots for memories sampled with known propensities and estimating utility by self-normalized inverse propensity weighting. Identification fails for 54% of required memories on LongMemEval and 67% on LoCoMo; CMP improves discrimination between required and non-required memories from 0.54 to 0.66 AUC. Per-query utility reaches 0.78 AUC on the query for which it is estimated, yet no aggregation available to a retention policy predicts a memory's value on unseen queries. Distinct from memory-ablation identifiability conditions, which ask whether a workload gives recall anything informative to retrieve, this adds a positivity condition on the retriever itself, with randomized exposure as the repair. Implication for building agent systems: log retrieval propensities through randomized slots before pruning memories by estimated utility.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-memory-ablation-identifiability-conditions",
      description: "Both ask when a memory's value can be identified: the ablation conditions require the workload to give recall something informative, and this adds that each memory must be exposed by the retriever with known nonzero probability.",
    },
    {
      type: "cross-reference",
      targetId: "agent-retention-selection-disentanglement",
      description: "CMP finds per-query utility reaches 0.78 AUC yet no aggregation predicts value on unseen queries, which is why selection-time utility and the retention decision must be measured separately, as the disentanglement concept requires.",
    },
    {
      type: "analogy",
      targetId: "skill-causal-curation",
      description: "Skill causal curation estimates a skill's contribution by randomized masking; reserving retrieval slots for memories sampled with known propensities applies the same randomized-exposure design to stored memories.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
