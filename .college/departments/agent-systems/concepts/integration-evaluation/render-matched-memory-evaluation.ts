/**
 * Render-Matched Memory Evaluation -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Integration & Evaluation wing).
 *
 * Source: arXiv:2607.16019 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/render-matched-memory-evaluation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 305 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const renderMatchedMemoryEvaluation: RosettaConcept = {
  id: "agent-render-matched-memory-evaluation",
  name: "Render-Matched Memory Evaluation",
  domain: 'agent-systems',
  description:
    "A memory evaluation that changes the mechanism and the prompt presentation together cannot credit its gain to the mechanism; a render-matched control, the same layout with the mechanism disabled, separates the two. A study of Evidence-State Revision (arXiv 2607.16019, 2026), deciding which claims in self-revising records remain in force, compares flat retrieval, coarse edge invalidation and a fine-grained RevisionLedger on 2,907 high-agreement questions from GitHub, multi-repo issue histories, Wikipedia and DyKnow-style temporal streams. When a value is changed and later restored, RevisionLedger appears to beat a flat baseline by +0.182, but almost all of it comes from easier presentation: the fine-grained mechanism residual is indistinguishable from zero (+0.021 to +0.025 across two judge families). With presentation controlled, coarse invalidation is the only mechanism that pays for current-state queries, beating the fine ledger by 0.084. Distinct from retention-selection disentanglement, which separates retention, selection and history-access effects, this isolates presentation as a further confound and adds a query-sufficiency rule: provenance mainly needs retained invalidated evidence, not richer typing. Implication for building agent systems: hold the render fixed when comparing memories, and deploy the coarsest retained state that covers the queries.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-retention-selection-disentanglement",
      description: "Retention-selection disentanglement splits a reported memory gain into retention, selection and history-access effects; render-matched evaluation adds prompt presentation as a further confound, removed by holding the layout fixed with the mechanism disabled.",
    },
    {
      type: "cross-reference",
      targetId: "agent-memory-ablation-identifiability-conditions",
      description: "Ablation identifiability warns that a null memory result can be structural when the workload offers nothing to recall; render-matched evaluation gives the converse warning, that a positive result can come from presentation rather than mechanism.",
    },
    {
      type: "cross-reference",
      targetId: "agent-bi-temporal-fact-invalidation",
      description: "Bi-temporal fact invalidation is a design for retiring stale facts; the render-matched result suggests testing such designs with presentation held fixed and keeping only the coarsest retained invalidation state their queries need.",
    },
    {
      type: "cross-reference",
      targetId: "agent-reread-revert-ambiguity",
      description: "Reread-revert ambiguity concerns values seen again or restored; render-matched evaluation found that on changed-then-restored values the apparent ledger gain of +0.182 came almost entirely from easier presentation.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
