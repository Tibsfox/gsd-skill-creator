/**
 * Contradiction Resolution Isolation Contract -- agent-systems concept (arXiv 18-month scan 2025-2026, Agent Memory wing).
 *
 * Source: arXiv:2606.06240 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/contradiction-resolution-isolation-contract
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 286 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const contradictionResolutionIsolationContract: RosettaConcept = {
  id: "agent-contradiction-resolution-isolation-contract",
  name: "Contradiction Resolution Isolation Contract",
  domain: 'agent-systems',
  description:
    "Resolving a contradiction between a new claim and a stored one is write-time concurrency control, so a resolution rule needs a declared contract: its assumed isolation level and admitted anomalies. Production systems use four heuristics (last-writer-wins, evidence-weighted merge, await-confirmation, per-rule policy) and none declares either. TOKI (arXiv 2606.06240, 2026) types the four as one family of bitemporal operators over a dual-row schema, each with an isolation precondition and a provenance annotation preserving the losing fact in an audit row. Within the relational schedule model, keyed logging of the adjudicating judge is proved necessary for replay consistency. Across eight systems, every baseline that keeps a language-model judge on the write path admits at least one of three anomalies (replay inconsistency, belief-drift skew, audit erasure). On one natural-workload slice the audit-row defence moves LoCoMo by 0.86 and ablating the typed memory layer removes 0.49 accuracy on 1,444 answerable LoCoMo questions; the cross-system comparison claims no superiority. Distinct from bi-temporal fact invalidation, which resolves a contradicted fact without LLM adjudication: this adds the correctness contract that resolution heuristics leave undeclared. Implication for building agent systems: log each judge verdict under a key and keep the losing fact.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-bi-temporal-fact-invalidation",
      description: "Bi-temporal fact invalidation resolves a contradicted fact by closing its valid-time interval with no per-fact LLM adjudication; the isolation contract states what resolution heuristics assume and admit, including keyed logging when a language-model judge adjudicates the write.",
    },
    {
      type: "analogy",
      targetId: "agent-semantic-concurrency-control",
      description: "Semantic concurrency control brings the database toolkit to several agents writing shared state; the isolation contract brings the same toolkit to one memory's belief updates, where a new claim conflicts with a stored one.",
    },
    {
      type: "cross-reference",
      targetId: "agent-event-sourced-memory",
      description: "Event-sourced memory derives state deterministically from an append-only store; the contract shows that replaying a memory with a language-model judge on the write path also requires that judge's verdicts to be logged under a key.",
    },
    {
      type: "cross-reference",
      targetId: "agent-temporal-supersession-memory",
      description: "Temporal supersession memory retires a contradicted fact structurally, through a keyed bi-temporal ledger with no similarity threshold and no LLM call; the isolation contract states the guarantees under which such a resolution is made and the losing fact kept.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
