/**
 * Strong-to-Weak Skill Transfer -- agent-systems concept (September-2026 arXiv, Skill Design wing).
 *
 * Source: arXiv:2611.18624 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/strong-to-weak-skill-transfer
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 221 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const strongToWeakSkillTransfer: RosettaConcept = {
  id: "agent-strong-to-weak-skill-transfer",
  name: "Strong-to-Weak Skill Transfer",
  domain: 'agent-systems',
  description:
    "A skill's effect depends on the model that executes it: one authored and validated on a frontier model gives a strong model a large gain, while a weak model realizes little of it and sometimes does worse than with no skill at all. Skill Transfer (arXiv 2611.18624, 2026) hypothesizes that the strong model silently supplies procedural steps the skill leaves implicit, which the weak model omits; holding the skill's capability ceiling and the model's parameters fixed, it adapts the skill to a specific weak agent. It abstracts strong and weak trajectories into typed execution structures, localizes their divergence by graph edit distance, and repairs the skill in an iterative diagnoser-patcher loop. Across three benchmarks and two model families, it raises pass rate over the unmodified skill significantly and well over other skill-evolution baselines; the adapted skill also improves the strong agent. Distinct from cross-model memory adaptation, which treats stored memory as a cross-backbone transfer problem: this does so for skills and adds the implicit-step explanation. Implication for building agent systems: validate a skill on the weakest model that will run it.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "agent-cross-model-memory-adaptation",
      description: "Both treat an artifact tuned to one backbone as a transfer problem for another: stored memory there, a skill here, with the weak executor's missing steps located by comparing trajectories.",
    },
    {
      type: "cross-reference",
      targetId: "agent-label-free-skill-refinement",
      description: "Both repair a skill that underperforms; label-free refinement addresses LLM-authored skills that give no measurable gain, while skill transfer uses a strong model's trajectories as the reference for what a weak executor omits.",
    },
    {
      type: "cross-reference",
      targetId: "agent-model-handoff-tax",
      description: "The handoff tax arises when a receiving model continues another model's trajectory; skill transfer meets the same model dependence in a reusable artifact, a skill validated on one model and executed by another.",
    },
    {
      type: "cross-reference",
      targetId: "agent-skill-state-machine-compilation",
      description: "Both target steps an executor omits when a skill leaves control implicit: state-machine compilation makes sequencing explicit for every executor, while skill transfer patches in the steps one specific weak agent leaves out.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
