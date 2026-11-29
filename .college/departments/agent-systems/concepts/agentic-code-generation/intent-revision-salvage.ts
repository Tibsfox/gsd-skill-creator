/**
 * Intent Revision Salvage -- agent-systems concept (September-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2609.37453 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/intent-revision-salvage
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 202 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const intentRevisionSalvage: RosettaConcept = {
  id: "agent-intent-revision-salvage",
  name: "Intent Revision Salvage",
  domain: 'agent-systems',
  description:
    "When a user changes their mind mid-task, salvage (deciding which cached sub-results to keep, patch or discard) is a matter of role design, not model capability: restarting wastes valid work and continuing unchanged answers the old question. Asked the question one node at a time, a language model is unreliable; asked to classify the revision once, with a deterministic layer propagating the decision, it reaches the cost-optimal oracle on all three models tested. A belief-revision account (arXiv 2609.37453, 2026) models the plan as a commitment hierarchy and proves that no policy observing only a node's local view can be both safe and cost optimal, while the single-classification design is both; across three environments the policy is reported to recover the full achievable savings, 43% cheaper than restart, at 100% correctness. Distinct from LLM-as-code, where a deterministic program owns control flow and the model fills each call: this adds the mid-task intent change and the node-local impossibility proof. Implication for building agent systems: have the model classify a revision once and let code propagate keep, patch or discard through the plan.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-llm-as-code",
      description: "Salvage applies the LLM-as-code division of labour to a mid-task intent change: the model makes one classification of the revision and a deterministic layer propagates the decision through the commitment hierarchy.",
    },
    {
      type: "analogy",
      targetId: "agent-bi-temporal-fact-invalidation",
      description: "The same shape in memory: stale facts are invalidated without spending a model call per fact, as salvage replaces per-node keep, patch or discard judgments with one classification propagated by code.",
    },
    {
      type: "cross-reference",
      targetId: "agent-cost-aware-speculation",
      description: "Both weigh the cost of redoing work already paid for: speculation prices each speculative call against its latency savings, weighted by a misprediction probability, with a wrong speculation rolled back by re-execution, while salvage decides which cached sub-results remain valid after the user revises intent.",
    },
    {
      type: "cross-reference",
      targetId: "agent-mentioned-as-in-effect-confusion",
      description: "Intent revision salvage has the model classify a user's mid-task change of mind once while a deterministic layer propagates the decision, whereas mentioned-as-in-effect confusion is the failure where a change the user proposed and then rejected can derail execution.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
