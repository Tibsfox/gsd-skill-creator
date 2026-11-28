/**
 * Reserved-Token Injection Authority -- agent-systems concept (September-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2609.35932 (2026).
 *
 * @module departments/agent-systems/concepts/security/reserved-token-injection-authority
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 216 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const reservedTokenInjectionAuthority: RosettaConcept = {
  id: "agent-reserved-token-injection-authority",
  name: "Reserved-Token Injection Authority",
  domain: 'agent-systems',
  description:
    "An injected instruction wrapped in a model's own chat template draws much of its authority from the single learned vector of the reserved control token at the forged marker's position: identical text can arrive as that token or as ordinary subword tokens, and since tokenization runs on the server, the defender decides which. With the text held fixed (arXiv 2609.35932, 2026), encoding forged markers as subwords lowers attack success on InjecAgent by 39 to 66 percentage points on three of four open-weight families; on Qwen3-8B the gap is 8 points, widening to 50 when the reasoning block is suppressed. The standard tokenizer option covers only tokens a configuration declares special, leaving tool-protocol tokens intact in 33 of 67 distinct tokenizer configurations, and an adaptive attacker searching for non-reserved markers finds embedding neighbours on three of four families. Distinct from harness instruction privilege escalation, which locates the failure in how the harness assembles each context: this locates it one layer lower, in tokenization. Implication for building agent systems: check that untrusted text, tool output included, cannot be tokenized into reserved ids.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-harness-instruction-privilege-escalation",
      description: "The harness concept places privilege elevation in how each context is assembled from its sources; this places a second serving-side path in how forged template markers inside that context are tokenized.",
    },
    {
      type: "cross-reference",
      targetId: "agent-instruction-hierarchy-repair",
      description: "Hierarchy repair works inside the model on why a reasoning model fails to obey an instruction hierarchy; reserved-token authority identifies an input-side source of unearned privilege, the learned vector of a marker token.",
    },
    {
      type: "analogy",
      targetId: "agent-hint-channel-privilege-separation",
      description: "Privilege separation keeps untrusted observations away from privileged execution at the architecture level; encoding forged markers as subwords applies the same separation at the token level, denying untrusted text the reserved ids.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
