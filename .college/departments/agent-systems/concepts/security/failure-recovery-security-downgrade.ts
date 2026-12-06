/**
 * Failure Recovery Security Downgrade -- agent-systems concept (November-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2611.33605 (2026).
 *
 * @module departments/agent-systems/concepts/security/failure-recovery-security-downgrade
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 267 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const failureRecoverySecurityDowngrade: RosettaConcept = {
  id: "agent-failure-recovery-security-downgrade",
  name: "Failure Recovery Security Downgrade",
  domain: 'agent-systems',
  description:
    "Recovery from a failed operation is a security boundary: an agent that replans autonomously may preserve task functionality while silently discarding the security protections the original workflow required. Workflow security downgrade (arXiv 2611.33605, 2026) names this failure-induced threat and evaluates it by fault injection in an executable MCP/Skill environment spanning seven LLMs, twelve task templates, and three security-sensitive domains. ARGUS, an obligation-preserving recovery framework, combines resource-bound security evidence, isolated recovery-plan validation, and execution-time enforcement; in a separate 864-run evaluation reported by the paper, it prevents all observed protection-loss events under enforcement, while recovery assistance yields model-dependent improvements in protected task completion over blocking alone. Distinct from least-privilege tool selection, which covers an agent escalating to a higher-privilege tool after a transient failure: this adds that a replanned path can complete the task while shedding a protection, exploiting recovery decisions without modifying instructions or tool definitions. Implication for building agent systems: bind each security obligation to the resource it protects, validate the recovery plan in isolation before it runs, and enforce the obligation at execution time.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-least-privilege-tool-selection",
      description: "Least-privilege selection studies an agent choosing or escalating to a higher-privilege tool despite a sufficient alternative; the recovery downgrade is the neighbouring failure, where the replanned path keeps the task and drops the protection.",
    },
    {
      type: "dependency",
      targetId: "agent-constraint-drift",
      description: "Constraint drift is the parent failure, a declared constraint lost or relaxed as it flows through an agent system; this is the specific case where the loss happens at failure-triggered replanning.",
    },
    {
      type: "cross-reference",
      targetId: "agent-runtime-skill-spec-enforcement",
      description: "Runtime skill-spec enforcement checks an execution trace against a skill's specification; ARGUS binds the security evidence to the resource instead, so the obligation is preserved across workflow changes.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
