/**
 * Revoked Skill Resurrection -- agent-systems concept (August-2026 arXiv scan, Security & Governance wing).
 *
 * Source: arXiv:2608.08264 (2026).
 *
 * @module departments/agent-systems/concepts/security/revoked-skill-resurrection
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 193 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const revokedSkillResurrection: RosettaConcept = {
  id: "agent-revoked-skill-resurrection",
  name: "Revoked Skill Resurrection",
  domain: 'agent-systems',
  description:
    "Deleting a skill from the registry does not revoke it: a deployed agent may still reconstruct the skill from residual carriers such as archives, transcripts, schemas or memory entries. Operational skill unlearning therefore targets rebuilding through primitive tools, not parameter-level forgetting. OBLIVION (arXiv 2608.08264, 2026), a controlled benchmark and defense harness, models each episode as a source-to-sink workflow, applies Cross-Surface Coherent Erasure to reduce residual carriers, and uses frozen workflow remediation near dangerous sinks. In its own benchmark, on the locked 88 attack episodes the no-defense arm reaches formal attack success rate 1.0; OBLIVION reduces it to 0.114 and impact-weighted exposure to 0.115 while keeping locked utility at 1.0 and benign block rate at 0. In a separate skill-attack-derived sandbox attack success falls from 1.0 to 0.2. Distinct from unlearning suppression reversal, which shows that parameter-level unlearning hides knowledge without erasing it: this is the non-parametric deployment case, where the residue sits in carriers the agent can read. Implication for building agent systems: test revocation at workflow level, by whether the agent can still rebuild the skill, not by checking the registry entry.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "ai-computation-unlearning-suppression-reversal",
      description: "The same shape at the parameter layer: unlearning methods suppress targeted knowledge without erasing it, just as deleting a registry entry leaves a revoked skill recoverable from residual carriers.",
    },
    {
      type: "cross-reference",
      targetId: "agent-skill-resource-supply-chain",
      description: "Supply-chain vetting inspects a skill's auxiliary resources when the skill is admitted; resurrection concerns the removal end of the lifecycle, where residual carriers outlive the registry entry.",
    },
    {
      type: "cross-reference",
      targetId: "agent-on-demand-tool-forging",
      description: "Tool forging lets an agent build a missing tool at runtime when no predefined one fits; the same synthesis ability lets a deployed agent rebuild a revoked skill from primitive tools.",
    },
    {
      type: "analogy",
      targetId: "agent-behavioral-skill-reconstruction",
      description: "Both show that controlling a skill's file does not control its function: hiding the file does not prevent behavioral cloning, and deleting the registry entry does not prevent reconstruction from residual carriers.",
    },
    {
      type: "cross-reference",
      targetId: "agent-execution-state-unlearning",
      description: "Revoked skill resurrection is countered by reducing residual carriers and tested by whether the agent can still rebuild the skill, whereas execution-state unlearning replays from the target's injection step so the whole runtime behaves as if it had never observed the target.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
