/**
 * Judge Panel Role Allocation -- agent-systems concept (August-2026 arXiv scan, Integration & Evaluation wing).
 *
 * Source: arXiv:2608.19802 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/judge-panel-role-allocation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 182 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const judgePanelRoleAllocation: RosettaConcept = {
  id: "agent-judge-panel-role-allocation",
  name: "Judge Panel Role Allocation",
  domain: 'agent-systems',
  description:
    "Designing a judge panel is an allocation problem: not only which judge is best, but which judges should be called, on which examples, and when panel construction should stop. A role-conditioned allocation method (arXiv 2608.19802, 2026) takes a small labeled audit set, declared slices and judge costs and estimates target-relative roles for candidates such as reward models, safety classifiers and task-specific verifiers: copies add no conditional information, complements improve the global panel, and specialists help only on slices. The roles induce a policy: drop copies, add complements globally, route specialists conditionally, and stop when validation gain falls below a threshold. Across reasoning, code, safety, preference, reward-model, summarization and math audits, compared with single judges, flat panels, reliability juries and frugal cascades, the output is a regime map for judge calls and a reusable, auditable call plan for the next evaluation batch. Distinct from logit-expectation verifier scoring, which draws a finer signal out of a single verifier: this adds allocation across a panel of heterogeneous judges. Implication for building agent systems: add a judge only for the conditional information it contributes.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-logit-expectation-verifier-scoring",
      description: "Logit-expectation scoring draws a finer-grained signal out of one judge; role allocation decides which of several judges to call at all, on which slices, and when to stop adding them.",
    },
    {
      type: "cross-reference",
      targetId: "agent-nugget-grounded-judging",
      description: "Nugget-grounded judging separates defining what a good answer must contain from checking whether an output contains it; role allocation works one level up, valuing each judge by what it adds to a panel.",
    },
    {
      type: "analogy",
      targetId: "agent-conformal-cascade-deferral",
      description: "A model cascade decides when a task should be deferred to another tier; a judge panel's stopping rule makes the same kind of call about whether one more evaluator is worth its cost.",
    },
    {
      type: "cross-reference",
      targetId: "agent-correlated-failure-reliability-composition",
      description: "A copy judge that adds no conditional information parallels a same-model agent whose failures track its peer's: in both, an extra component raises the count without raising the assurance.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
