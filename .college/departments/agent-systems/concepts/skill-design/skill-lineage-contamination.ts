/**
 * Skill Lineage Contamination -- agent-systems concept (August-2026 arXiv scan, Skill Design wing).
 *
 * Source: arXiv:2608.05810 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/skill-lineage-contamination
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 196 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const skillLineageContamination: RosettaConcept = {
  id: "agent-skill-lineage-contamination",
  name: "Skill Lineage Contamination",
  domain: 'agent-systems',
  description:
    "Skill accumulation in a self-evolving agent is not monotonic: past a critical pool size, added skills degrade performance. The cause is lineage. A defective skill in the decision context becomes reference material for distilling later skills, forming cross-round contamination chains, and removing the source cannot erase the flawed reasoning its descendants inherited. Verifier-as-Gatekeeper (VaG) (arXiv 2608.05810, 2026) gates admission before commit with three heterogeneous critics (structural validity, behavioral harmlessness, semantic consistency) and a marginal-gain subset selection. On Terminal-Bench 2, unconditional accumulation peaks and then gives back most of its gains, and post-hoc removal of the culprit skills recovers only a small part of the drop; VaG improves every round, reaching 72% pass@1 with a pool roughly 5x smaller. Distinct from the held-out evolution gate, which admits each evolved artifact on a held-out split and falls back to the last good version: lineage contamination adds that an admitted defect is inherited by skills distilled from it, so removal cannot replace admission control. Implication for building agent systems: vet a skill before it can become source material for another.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-held-out-evolution-gate",
      description: "The held-out gate admits each evolved artifact on a held-out split; lineage contamination explains why that admission step cannot be replaced by later removal, because descendant skills keep the flaw they inherited.",
    },
    {
      type: "cross-reference",
      targetId: "agent-verifiable-skill-contract",
      description: "Both tighten admission of self-evolved skills before they take effect: the contract guards against a mutation that silently violates a safety property, the three-critic gate against a defect that later skills would inherit.",
    },
    {
      type: "analogy",
      targetId: "agent-revoked-skill-resurrection",
      description: "Same shape in a security setting: removing a skill does not remove what it left behind, whether residual carriers an agent can rebuild it from or flawed reasoning inherited by descendant skills.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-self-authored-retrieval-collapse",
      description: "In both, a system's own earlier output re-enters its context as reference material and degrades what it produces next, here through skill distillation and there through retrieval of self-authored documents.",
    },
    {
      type: "cross-reference",
      targetId: "agent-condition-stripped-experience-skill-poisoning",
      description: "Skill lineage contamination argues for vetting a skill before it can become source material for another; condition-stripped experience skill poisoning says what such vetting must include, a check that the conditions of use of a learned skill are evidenced by its source experiences.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
