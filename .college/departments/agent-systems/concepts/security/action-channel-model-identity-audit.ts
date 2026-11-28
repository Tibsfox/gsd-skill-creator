/**
 * Action-Channel Model Identity Audit -- agent-systems concept (August-2026 arXiv scan, Security & Governance wing).
 *
 * Source: arXiv:2609.00052 (2026).
 *
 * @module departments/agent-systems/concepts/security/action-channel-model-identity-audit
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 191 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const actionChannelModelIdentityAudit: RosettaConcept = {
  id: "agent-action-channel-model-identity-audit",
  name: "Action-Channel Model Identity Audit",
  domain: 'agent-systems',
  description:
    "Which model an agentic API serves can be audited from its actions instead of its text. A provider may silently substitute, quantize, or wrap the advertised model, and text-channel audits are fragile for agentic APIs: serving stacks discard text and expose only structured actions when the model calls a tool, and provider-injected system prompts can distort text distributions enough that text-channel tests falsely accuse honest providers. Agentic post-training internalizes tool use into the weights, opening an audit channel the serving stack still exposes and that is largely invariant to deployment context. AgentProv (arXiv 2609.00052, 2026) fingerprints a deployed model through its categorical tool-call distribution and decides identity via an MMD permutation test. It catches every substituted model (100% on 630 evaluated checkpoint pairs) while holding the false-positive rate under system-prompt injection at 7%, vs. 67% for MET and 53% for RUT. Distinct from model dependency audit, which reconstructs a model's provenance graph from public artifacts: this is a runtime black-box test of what an endpoint serves. Implication for building agent systems: verify the model behind a third-party endpoint by its tool-call distribution, not by its label or text.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-model-dependency-audit",
      description: "Model dependency audit reconstructs a model's provenance graph from public artifacts before it is trusted; the action-channel audit tests at runtime whether an endpoint is serving the model it advertises.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-self-recognition-signatures",
      description: "Both identify a model from a signal it leaves in its own outputs: self-recognition signatures live in generated text, while this fingerprint lives in the distribution of tool calls.",
    },
    {
      type: "analogy",
      targetId: "agent-per-component-skill-identity",
      description: "Per-component skill identity gives skills a fingerprint that governance can compare; the action-channel audit gives the served model one, drawn from behavior the serving stack still exposes.",
    },
    {
      type: "analogy",
      targetId: "agent-canary-tool-probes",
      description: "Both read a model's tool choices as a measurement: canary tools turn wrong-tool outcomes into a susceptibility profile, and the identity audit turns the tool-call distribution into a model fingerprint.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
