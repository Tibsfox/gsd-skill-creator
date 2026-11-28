/**
 * Behavioral Skill Reconstruction -- agent-systems concept (August-2026 arXiv scan, Security & Governance wing).
 *
 * Source: arXiv:2608.04192 (2026).
 *
 * @module departments/agent-systems/concepts/security/behavioral-skill-reconstruction
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 188 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const behavioralSkillReconstruction: RosettaConcept = {
  id: "agent-behavioral-skill-reconstruction",
  name: "Behavioral Skill Reconstruction",
  domain: 'agent-systems',
  description:
    "File secrecy does not ensure functional secrecy: a skill whose package stays hidden may still have its function cloned through ordinary use. In behavioral skill reconstruction (BSR), an attacker uses valid task requests and observed responses to build a functional clone of a hidden skill. SkillClone (arXiv 2608.04192, 2026) is a black-box attack that forms an interface hypothesis from the skill's public advertisement, issues structured benign probes, synthesizes an executable replica, and iteratively repairs it through differential validation against the victim skill. Across 30 skills spanning rules, tables, procedures, and algorithms, it achieves exact or partial recovery on held-out inputs for several targets, and iterative requerying closes gaps missed by single-round reconstruction. Because only legitimate interactions are used, disclosure-focused defenses provide limited coverage, and less detailed skill descriptions offer limited protection. Distinct from the skill resource supply chain, which covers malice hidden in a skill's auxiliary files: this is a confidentiality threat to a skill's function under ordinary use. Implication for building agent systems: limit a hosted skill's cumulative information leakage from ordinary use, not only the disclosure of its files.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-skill-resource-supply-chain",
      description: "The supply-chain concept locates the threat in a skill's auxiliary files reaching the agent; behavioral reconstruction runs the other way, with the skill's function leaking out while its files stay hidden.",
    },
    {
      type: "cross-reference",
      targetId: "agent-per-component-skill-identity",
      description: "Per-component identity recognizes a skill by the components it shares with known ones; a behavioral clone is an independent reimplementation that may share no component, close to the from-scratch rewrite in another language that fingerprint does not recover.",
    },
    {
      type: "cross-reference",
      targetId: "agent-in-weight-skill",
      description: "In-weight skills take the skill's plaintext out of the context window; reconstruction works from request-response behavior alone, so hiding a skill's text does not by itself keep its function confidential.",
    },
    {
      type: "analogy",
      targetId: "agent-revoked-skill-resurrection",
      description: "Both rebuild a skill without its package: resurrection reassembles a revoked skill from residual carriers, reconstruction synthesizes a hidden one from observed behavior, so removing or hiding files is not containment.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
