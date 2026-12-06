/**
 * Cross-API Conversation Preservation -- agent-systems concept (November-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2611.15543 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/cross-api-conversation-preservation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 255 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const crossApiConversationPreservation: RosettaConcept = {
  id: "agent-cross-api-conversation-preservation",
  name: "Cross-API Conversation Preservation",
  domain: 'agent-systems',
  description:
    "A request translated between LLM APIs can be accepted by the target while silently losing instruction roles, tool interactions, error states or generation controls, so preservation is a correctness requirement separate from acceptance. The deterministic isloss oracle (arXiv 2611.15543, 2026) maps source and translated requests and replies to a shared intermediate representation, ConvIR, and applies explicit rules separating legitimate representation changes from information loss, and avoidable loss from target API limitations. On held-out tests it detects 95/125 planted faults (76.0%) with 2/100 false alarms (2.0%). On a synthetic request suite spanning six configurations of five translator codebases, 127/685 completed translations (18.5%) pass static target checks while silently changing prompt, role or tool information the target API could have preserved, and 203/558 translated reply streams (36.4%) cause exceptions or silent corruption in at least one tested official OpenAI SDK. Distinct from tool-output truncation field attrition, which covers a harness cutting one tool result at a fixed length: this adds loss at the translation boundary between APIs and a reference-free oracle. Implication for building agent systems: test translators, gateways and compatibility layers for preservation, not only for acceptance.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "agent-tool-output-truncation-field-attrition",
      description: "Both are silent losses introduced by the layer around the model: truncation deletes fields near the end of one tool result, while API translation drops roles, tool interactions or error states from a whole conversation.",
    },
    {
      type: "cross-reference",
      targetId: "agent-instruction-delivery-precedence-factors",
      description: "Delivery factors such as an instruction's role affect which conflicting instruction wins, so a translator that silently changes role information alters one of those factors without the application knowing.",
    },
    {
      type: "analogy",
      targetId: "agent-tool-call-return-assumption",
      description: "Both separate being accepted from being correct: a command can exit 0 without performing its action, and a translated request can pass the target's static checks while losing information.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
