/**
 * Evidentiary Adequacy Criterion -- agent-systems concept (arXiv 18-month scan 2025-2026, Security & Governance wing).
 *
 * Source: arXiv:2607.00941 (2026).
 *
 * @module departments/agent-systems/concepts/security/evidentiary-adequacy-criterion
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 294 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const evidentiaryAdequacyCriterion: RosettaConcept = {
  id: "agent-evidentiary-adequacy-criterion",
  name: "Evidentiary Adequacy Criterion",
  domain: 'agent-systems',
  description:
    "The existence or integrity of an agent's runtime records does not by itself make an oversight finding recoverable: a record can answer a determination only if it carries both a typing that maps recorded events to the legally operative category and the relation, such as provenance, authority, derivation, or temporal validity, on which the determination's truth depends. A technical report (arXiv 2607.00941, 2026) defines this evidentiary-adequacy criterion for binary findings of fact about specific events and their relations, such as whether protected data crossed a boundary, whether a human could intervene, or whether delegated authority was valid at the moment of use. The claim is one of necessity, not sufficiency. The criterion is instantiated against selected EU AI Act oversight obligations, explaining why tamper-proof logs, generic process frameworks and provenance structures alone cannot establish the relevant findings. Distinct from the typed-claim assurance ledger, which merges claims of differing strength: this states what the record itself must carry before any finding can be recovered. Implication for building agent systems: derive the log schema from the findings it must support.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-typed-claim-assurance-ledger",
      description: "The assurance ledger merges claims of differing strength, each method deciding only what its information exposes; the adequacy criterion states what a runtime record must carry for a finding to be answerable.",
    },
    {
      type: "cross-reference",
      targetId: "agent-run-dependency-graph",
      description: "The run dependency graph adds a second edge layer to the record of what ran in what order; the adequacy criterion names relations such as provenance and derivation as what a finding's truth depends on.",
    },
    {
      type: "cross-reference",
      targetId: "agent-episode-package",
      description: "An episode package captures what the harness was responsible for during one task; the adequacy criterion is a necessary condition on such records before a binary finding about specific events can be answered.",
    },
    {
      type: "cross-reference",
      targetId: "agent-compliance-trace-check",
      description: "Compliance trace checking turns an operating manual into machine-checkable evidence for a tool-using agent; the adequacy criterion says such evidence needs event typing and the truth-bearing relation, not only intact records.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
