/**
 * Credential-Bound Tool Scope -- agent-systems concept (September-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2609.14780 (2026).
 *
 * @module departments/agent-systems/concepts/security/credential-bound-tool-scope
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 217 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const credentialBoundToolScope: RosettaConcept = {
  id: "agent-credential-bound-tool-scope",
  name: "Credential-Bound Tool Scope",
  domain: 'agent-systems',
  description:
    "A resource selector that a model fills in delegates resource selection to a process whose context may contain attacker-controlled instructions, so validating it against the caller's entitlement does not confine the agent: the stochastic deputy problem. The structural defense (arXiv 2609.14780, 2026) removes tenant identity from the Model Context Protocol (MCP) tool schema, binds scope to a verified credential and enforces it below the agent. In a 373-trial ablation across eight model configurations and two transports, a correctly validated tenant parameter served every out-of-scope attempt, 26 of 26; with the parameter removed, no tool signature could express the read. Twelve of 56 trials instead escaped the interface by forging writable scope, which shows the bound context must be cryptographically protected. Distinct from per-call capability authorization, which authorizes a specific call with its concrete arguments: this takes the scope argument out of the model's hands so the out-of-scope call cannot be expressed. Implication for building agent systems: derive scope from the credential, not from a tool argument, and rest isolation on enforceable interfaces instead of model compliance.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-capability-gate-authorization",
      description: "The authorization gate separates exposing a tool from authorizing a specific call; credential-bound scope covers the case where a correctly validated argument is still chosen by a steerable model, by deleting that argument.",
    },
    {
      type: "cross-reference",
      targetId: "agent-action-authority-alignment",
      description: "Action-authority alignment treats agent harm as a gap in the authority behind an action; binding scope to a verified credential narrows that gap by fixing resource scope outside anything the model can choose.",
    },
    {
      type: "cross-reference",
      targetId: "agent-tool-schema-interface-invariance",
      description: "Schema invariance studies how functionally equivalent rewrites of a tool schema change agent success; here a schema edit, deleting the tenant parameter, is used deliberately to change what the agent is able to express.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
