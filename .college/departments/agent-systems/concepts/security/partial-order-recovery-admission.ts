/**
 * Partial-Order Recovery Admission -- agent-systems concept (September-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2609.04629 (2026).
 *
 * @module departments/agent-systems/concepts/security/partial-order-recovery-admission
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 215 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const partialOrderRecoveryAdmission: RosettaConcept = {
  id: "agent-partial-order-recovery-admission",
  name: "Partial-Order Recovery Admission",
  domain: 'agent-systems',
  description:
    "A runtime gate in a propose-reject loop is a search operator, not a filter: a rejected proposal is followed by another at the same state, so its criterion shapes which trajectories are reachable. In post-violation recovery, where progress must be admitted while the system is still in violation, an aggregate-score gate accepts a locally improving proposal and commits the trajectory to a plateau (the scalar projection trap). SiLR (arXiv 2609.04629, 2026) shadow-executes each proposal and admits it under a product order over branch-level violation state, with a proof that no scalar surrogate is sound for this order, so the failure is representational, not a tuning matter. On mined Gym-ANM scenarios SiLR recovers 21/21 multi-action episodes against 0/21 for terminal and 9/21 for the best scalar gate; with two constraint families active, every tested scalar projection admits physically unsafe actions. Distinct from per-call capability authorization, which decides whether one specific call is authorized: this adds the rule for comparing proposals during recovery. Implication for building agent systems: keep violation state structured and compare proposals under a partial order, not one aggregate score.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-capability-gate-authorization",
      description: "The authorization gate decides whether one specific side-effecting call is authorized; recovery admission supplies the criterion for a gate that must accept partial progress while the system is still in violation.",
    },
    {
      type: "cross-reference",
      targetId: "agent-semantic-tool-transactions",
      description: "Both evaluate an action before its effects are final: tool transactions give a task-scoped boundary for commit and rollback, and recovery admission shadow-executes each proposal to decide whether it is admitted.",
    },
    {
      type: "analogy",
      targetId: "elec-control-barrier-function-safety-filter",
      description: "A control barrier function safety filter enforces a constraint by modifying a nominal control input; the admission gate also sits between a proposer and the controlled system, but rejects proposals and waits for another instead of modifying them.",
    },
    {
      type: "cross-reference",
      targetId: "agent-least-intrusive-supervisory-control",
      description: "Partial-order recovery admission observes that a rejected proposal is followed by another at the same state and admits proposals under a product order over violation state; least-intrusive supervisory control looks at the same retries and prices each one as an inference call.",
    },
    {
      type: "cross-reference",
      targetId: "agent-refusal-message-disclosure-channel",
      description: "Partial-order recovery admission treats a runtime gate as a search operator whose criterion shapes which trajectories are reachable, while the refusal message disclosure channel treats a guardrail's rejection message as an output channel read by the authorized user and any attacker observing the trajectory.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
