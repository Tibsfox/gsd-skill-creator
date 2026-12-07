/**
 * Permitted Call Backend Overreach -- agent-systems concept (December-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2612.04826 (2026).
 *
 * @module departments/agent-systems/concepts/security/permitted-call-backend-overreach
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 274 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const permittedCallBackendOverreach: RosettaConcept = {
  id: "agent-permitted-call-backend-overreach",
  name: "Permitted Call Backend Overreach",
  domain: 'agent-systems',
  description:
    "A check that reads only a tool call's name and arguments cannot bound what the call reaches, because the backend resolves related objects the policy never sees. OverReach (arXiv 2612.04826, 2026) calls such a permitted call an over-reach, as when a permitted read of one issue returns the issue that blocks it, and measures what a permitted call returns or changes: policy authors do not see the test cases, benign and violating calls are compared at the policy decision point, and a database oracle decides the outcome. Behind ToolHive and agentgateway, blind policies permitted over-reach on four backends. On Gitea, reads delivered another user's private issue in 10 of 10 repetitions per gateway, with benign and violating calls identical on every attribute the policies read. Neither response-side control stopped the writes; a GitLab project token stopped every measured cross-project disclosure and write, but its unit is the project. Distinct from action-authority-alignment, which enforces exercised-versus-granted authority at the call boundary, this names the backend resolution that defeats an argument-level boundary. Implication for building agent systems: test authorization on what a permitted call returns or changes.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-action-authority-alignment",
      description: "Builds on aligning exercised with granted authority at the call boundary, and shows that an argument-level boundary cannot see the authority actually exercised once the backend resolves related objects.",
    },
    {
      type: "cross-reference",
      targetId: "agent-credential-bound-tool-scope",
      description: "Binding scope to the credential is the partial remedy measured here: the user's own credential removed cross-user cases and a project token stopped cross-project ones, leaving reach within the credential's unit.",
    },
    {
      type: "cross-reference",
      targetId: "agent-capability-gate-authorization",
      description: "Per-call authorization on concrete argument values is exactly the check over-reach passes, since the benign and violating calls are identical on every attribute such a gate reads.",
    },
    {
      type: "analogy",
      targetId: "agent-operational-ambiguity-guarantee-placement",
      description: "Both rest on indistinguishability: calls that look the same to the deciding layer have different effects, so the guarantee must come from a layer that sees the effect.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
