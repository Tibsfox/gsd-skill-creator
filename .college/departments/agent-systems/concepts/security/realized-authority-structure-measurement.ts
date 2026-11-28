/**
 * Realized Authority Structure Measurement -- agent-systems concept (September-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2609.32378 (2026).
 *
 * @module departments/agent-systems/concepts/security/realized-authority-structure-measurement
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 213 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const realizedAuthorityStructureMeasurement: RosettaConcept = {
  id: "agent-realized-authority-structure-measurement",
  name: "Realized Authority Structure Measurement",
  domain: 'agent-systems',
  description:
    "The authority an agent system holds must be measured: workflow roles, permission settings and review mechanisms do not necessarily reflect the authority realized in practice. AuthorityLens (arXiv 2609.32378, 2026) derives three measurements from the minimal combinations of participants sufficient to realize each outcome across admissible runtime states: System Authority (what the system is authorized to do), Authority Separation (how much joint participation is required) and Principal Authority (how much each participant holds). Across 13 operating configurations of Codex, OpenCode and Gemini CLI: in Codex, Full Access changes System Authority only marginally while substantially concentrating authority in the executing Assistant; OpenCode's Build and Plan have the same System Authority and Authority Separation; in Gemini CLI, model-based review increases Authority Separation without changing System Authority. Spawned or delegated agents can become alternative holders of the same authority without increasing the required joint participation. Distinct from action-authority alignment, which judges one action against its grant: this measures the whole system and tells authority replication from authority separation. Implication for building agent systems: count a reviewer or subagent as a control only if it raises required joint participation.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-action-authority-alignment",
      description: "Action-authority alignment judges one action's exercised authority against its grant; this measures across the whole system which minimal sets of participants can realize each outcome.",
    },
    {
      type: "cross-reference",
      targetId: "agent-capability-gate-authorization",
      description: "Capability-gate authorization separates exposing a tool from authorizing a specific call; AuthorityLens measures, above single calls, whether permission settings match the authority a system realizes across runtime states.",
    },
    {
      type: "cross-reference",
      targetId: "agent-governance-taxonomy",
      description: "The governance taxonomy scores five agent-interoperability protocols on six dimensions of what a governed community of agents needs; this adds a measurement of who can jointly realize an outcome and how much each principal holds.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
