/**
 * Harness Instruction Privilege Escalation -- agent-systems concept (August-2026 arXiv scan, Security & Governance wing).
 *
 * Source: arXiv:2608.27299 (2026).
 *
 * @module departments/agent-systems/concepts/security/harness-instruction-privilege-escalation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 192 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const harnessInstructionPrivilegeEscalation: RosettaConcept = {
  id: "agent-harness-instruction-privilege-escalation",
  name: "Harness Instruction Privilege Escalation",
  domain: 'agent-systems',
  description:
    "A model-side instruction hierarchy is only as sound as the harness that assembles each context: the hierarchy assigns privilege levels by source, but the harness constructs the context for every model invocation and can elevate low-level content to a higher instruction level. Instruction privilege escalation (arXiv 2608.27299, 2026) is the resulting attack: an attacker induces an agent to elevate low-level malicious content, which then causes the agent to execute instructions it would not follow at their original level. Using multi-agent mechanisms, the attacks pursue 13 objectives spanning confidentiality, integrity, availability and remote code execution across six coding-agent harnesses: with unrestricted action execution they achieve all 13 on all six harnesses, and under automatic permission review all 13 on all three harnesses that provide this mode. The vulnerability also reproduces through harness-provided persistent goals and scheduled tasks. Distinct from instruction-hierarchy repair, which diagnoses why a model disobeys a hierarchy it is shown: here the failure sits upstream, in context construction that grants content greater model-facing privilege. Implication for building agent systems: treat every harness path that raises content to a higher instruction level as a privilege boundary.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-instruction-hierarchy-repair",
      description: "Hierarchy repair fixes why a model disobeys an instruction hierarchy it is shown; this concept shows the harness can present content at the wrong level, which model-side repair alone leaves open.",
    },
    {
      type: "analogy",
      targetId: "agent-governance-decay-compaction",
      description: "Both locate a safety failure in the harness's context-management layer and not in the model: compaction drops governing constraints, while context construction promotes low-level content to a higher instruction level.",
    },
    {
      type: "cross-reference",
      targetId: "agent-stored-prompt-injection",
      description: "Stored injection plants adversarial content in long-lived agentic state for later sessions; persistent goals and scheduled tasks are harness-provided mechanisms through which this escalation was also reproduced.",
    },
    {
      type: "cross-reference",
      targetId: "agent-reserved-token-injection-authority",
      description: "Harness instruction privilege escalation arises when the harness's context construction elevates low-level malicious content to a higher instruction level, whereas reserved-token injection authority traces much of a template-wrapped injection's authority to the learned vector of a reserved control token.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
