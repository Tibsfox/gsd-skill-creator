/**
 * Refusal Message Disclosure Channel -- agent-systems concept (November-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2611.33879 (2026).
 *
 * @module departments/agent-systems/concepts/security/refusal-message-disclosure-channel
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 266 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const refusalMessageDisclosureChannel: RosettaConcept = {
  id: "agent-refusal-message-disclosure-channel",
  name: "Refusal Message Disclosure Channel",
  domain: 'agent-systems',
  description:
    "A guardrail's rejection message is an output channel with two readers: the authorized user whose task has to recover, and any attacker observing the trajectory. A fixed refusal leaves benign users unable to recover, whereas an explanation can tell the attacker what to try next, so what the guardrail blocks and what it reveals must be designed and tested together. FORK (arXiv 2611.33879, 2026) frames this as safe disclosure and co-evolves a guardrail's natural-language decision and disclosure skills with an attacker that reads every public message. Averaged over three agents on FORK-World, it cuts attack success rate (ASR) under adaptive attack from 78.4% to 14.1% and keeps utility above 85%; on MT-AgentRisk, whose environments and tasks are unseen in training, ASR falls from 70.6% to 9.1% with 93.1% benign utility. Distinct from partial-order recovery admission, which treats a runtime gate as a search operator whose criterion shapes which trajectories are reachable: this adds the information content of the refusal itself. Implication for building agent systems: test every block message against an attacker who reads it, and measure benign recovery beside attack success.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-partial-order-recovery-admission",
      description: "Recovery admission shows that a rejected proposal is followed by another at the same state; the disclosure channel adds that the wording of the rejection tells both the user and an attacker what to propose next.",
    },
    {
      type: "analogy",
      targetId: "agent-hint-channel-privilege-separation",
      description: "Both bound the information that crosses a safety boundary: the hint channel limits what passes from untrusted observations to privileged execution, and this limits what a refusal reveals to whoever observes the trajectory.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
