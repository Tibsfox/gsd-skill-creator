/**
 * Implicit Specification Acquisition -- agent-systems concept (July-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2607.09794 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/implicit-specification-acquisition
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 155 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const implicitSpecificationAcquisition: RosettaConcept = {
  id: "agent-implicit-specification-acquisition",
  name: "Implicit Specification Acquisition",
  domain: 'agent-systems',
  description:
    "Learning a task from its context requires not only recovering local content but also acquiring local specifications — domain-specific formats, local rules, and completeness conditions — that the query often leaves unstated but the context distributes. Even frontier models score under 24% task success at context learning, and a study on CL-Bench (arXiv 2607.09794, 2026) finds twelve retrieval, reflection, and verification baselines give limited gains over direct full-context prompting. Across all 31,592 rubric items, 55.4% clearly evaluate specification acquisition and only 22.6% content acquisition; 76.7% of specifications are unspecified in the user query yet 95.5% are traceable to the context: learnable obligations, not hidden requirements. PSCI (private specification-contract induction) extracts local specifications and enforces them through adversarial checking and repair, achieving state-of-the-art 28.14% with GPT-5.1 (+5.59 pp absolute and +24.8% relative), replicated on Qwen3.5-27B (+5.28 pp) and Gemini 3 Pro (+6.17 pp). Distinct from the structured spec gate, which refuses dispatch when an explicit specification is missing: this adds inducing the unstated specification from the context itself. Implication for building agent systems: extract a long context's local rules as a contract and check the output against it.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-structured-spec-gate",
      description: "The spec gate refuses dispatch when a typed schema or API contract is absent; implicit specification acquisition instead recovers the unstated local specification from the context and enforces it by adversarial check and repair.",
    },
    {
      type: "analogy",
      targetId: "agent-tool-contract-inference",
      description: "Same move on a different object: tool contract inference derives a contract for a tool beyond its invocation schema, while this induces a contract of formats, rules and completeness conditions from task context.",
    },
    {
      type: "cross-reference",
      targetId: "agent-compliance-trace-check",
      description: "Both turn natural-language obligations into checkable items; the compliance trace check derives them from an operating manual to grade an agent, while this induces them from task context to repair the answer.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
