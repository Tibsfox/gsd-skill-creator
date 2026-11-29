/**
 * Instruction Delivery Precedence Factors -- agent-systems concept (October-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2610.33201 (2026).
 *
 * @module departments/agent-systems/concepts/security/instruction-delivery-precedence-factors
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 239 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const instructionDeliveryPrecedenceFactors: RosettaConcept = {
  id: "agent-instruction-delivery-precedence-factors",
  name: "Instruction Delivery Precedence Factors",
  domain: 'agent-systems',
  description:
    "An instruction's source sets its position, role and label at once, and these delivery factors separately affect which conflicting instruction wins. WhoWins (arXiv 2610.33201, 2026) pairs 1,080 code-scored scenarios with seven controlled experiments that vary only how instructions are delivered, studied on 14 open-weight models. Inside one message the first of two conflicting lines wins 72.42 to 94.66%, and across messages it keeps 22.95 to 62.65%. A policy sent first in the system (or developer) message loses most conflicts with later lines in every Qwen model but wins most on gpt-oss when it acts; in tool and file-write tasks it wins less often than the same text sent first as a labelled user message, in every model-mode. By keyword patterns, at most 2.92% of decided pair replies flag or hedge a conflict. Distinct from instruction-hierarchy repair, which takes source rank as given and localizes a violation inside the model's reasoning: this fixes the text and varies only delivery. Implication for building agent systems: do not assume the system slot confers precedence; measure position and label per model, and expect silent conflict resolution.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-instruction-hierarchy-repair",
      description: "Hierarchy repair takes each source's rank as given and localizes a violation inside the model's reasoning; delivery-factor analysis holds the instruction text fixed and varies position, role and label from outside.",
    },
    {
      type: "cross-reference",
      targetId: "agent-harness-instruction-privilege-escalation",
      description: "Privilege escalation shows the harness, in assembling context, decides which privilege level content gets; the delivery factors show that a correctly assigned system role still does not reliably confer precedence over later lines.",
    },
    {
      type: "cross-reference",
      targetId: "agent-reserved-token-injection-authority",
      description: "Reserved-token authority traces how a forged chat-template marker lends an injected instruction weight; this varies the position, role channel and label of genuine instructions and measures which one wins.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
