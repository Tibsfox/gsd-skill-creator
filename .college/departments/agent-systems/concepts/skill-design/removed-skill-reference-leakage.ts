/**
 * Removed Skill Reference Leakage -- agent-systems concept (November-2026 arXiv, Skill Design wing).
 *
 * Source: arXiv:2611.30075 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/removed-skill-reference-leakage
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 270 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const removedSkillReferenceLeakage: RosettaConcept = {
  id: "agent-removed-skill-reference-leakage",
  name: "Removed Skill Reference Leakage",
  domain: 'agent-systems',
  description:
    "A training demonstration must be supported by the context it is paired with: when a model is fine-tuned on its own trajectories generated with a skill in context, and the skill is then removed, the model may learn to reference a skill it no longer has. A study of this common internalization pipeline (arXiv 2611.30075, 2026) names the problem context misalignment (CoMi): across ALFWorld, WebShop, and ARC-AGI-1, skill-removed fine-tuning consistently results in CoMi, with 12.2-46.0% of test trajectories referencing the removed skill. The repair, Context-Grounded Skill Internalization (CGSI), uses a sentence detector to identify unsupported references and then masks or rewrites the selected sentences before fine-tuning; compared with directly fine-tuning with the skill removed, it reduces CoMi at test time by 72.5-94.6% while preserving task success. Distinct from skill internalization, which describes the pipeline that distills skill-guided behavior into a plain policy: this adds the failure in which the student still refers to the absent skill, with a measured rate and a pre-training repair. Implication for building agent systems: before fine-tuning on distilled trajectories, check each for references that its paired context cannot support.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-skill-internalization",
      description: "Builds on the internalization idea of training a model to act without the skill in context, and adds a check that concept does not cover: whether the training trajectories still refer to the removed skill.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-context-removability",
      description: "Context removability concerns a student distilled from privileged context and how it behaves around that context; this is the converse leak, where a student trained with the skill removed still references it at test time.",
    },
    {
      type: "cross-reference",
      targetId: "agent-verified-memory-release",
      description: "Verified memory release decides when an external record may leave retrieval after consolidation; reference leakage is a second thing to verify when a skill leaves the context, that the trained model no longer points at it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
