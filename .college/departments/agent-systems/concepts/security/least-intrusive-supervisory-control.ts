/**
 * Least-Intrusive Supervisory Control -- agent-systems concept (October-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2610.31376 (2026).
 *
 * @module departments/agent-systems/concepts/security/least-intrusive-supervisory-control
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 238 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const leastIntrusiveSupervisoryControl: RosettaConcept = {
  id: "agent-least-intrusive-supervisory-control",
  name: "Least-Intrusive Supervisory Control",
  domain: 'agent-systems',
  description:
    "When a refused agent proposes again and each retry costs an inference call, the most permissive safe supervisor need not be the least intrusive. A Petri-net formalization (arXiv 2610.31376, 2026) models the execution harness as supervisory control with marks for capabilities, approvals and budgets: a transition fires only if the marks it needs are present, so an injected request with unmet or spent preconditions is refused regardless of wording. In a replanning closed loop the conventional maximally permissive supervisor can be arbitrarily more intrusive than a stricter safe one, and for a given proposer model the maximally permissive least-intrusive supervisor is a value-threshold refinement of the conventional one. The results are formal; synthesis on an autonomous release agent finds safe deployment requires a step the supervisor can refuse after a rollout starts. Distinct from the result that a gate's admission criterion in a propose-reject loop shapes which trajectories are reachable: this prices each refusal, changing which safe supervisor is best. Implication for building agent systems: where refusals trigger replanning, count their inference cost before assuming the most permissive safe gate interferes least.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-partial-order-recovery-admission",
      description: "Builds on the view that a gate in a propose-reject loop is a search operator shaping reachable trajectories, and adds a per-refusal inference cost under which the maximally permissive safe supervisor need not be least intrusive.",
    },
    {
      type: "cross-reference",
      targetId: "agent-capability-gate-authorization",
      description: "Per-call authorization separates exposing a tool from authorizing a specific call; here that authorization is structural, since a transition fires only when the capability, approval and budget marks it needs are present.",
    },
    {
      type: "cross-reference",
      targetId: "agent-skill-oversight-loosening-directives",
      description: "Loosening directives are skill text telling an agent to proceed without approval; holding approvals as marks in the harness is the enforcement side, because wording cannot supply a mark that is absent.",
    },
    {
      type: "cross-reference",
      targetId: "agent-role-gated-feedback-starvation",
      description: "Least-intrusive supervisory control shows the most permissive safe supervisor need not be the least intrusive when each retry costs an inference call, and role-gated feedback starvation shows a reviewer withholding submission approval can starve a team of an external evaluator's corrective feedback.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
