/**
 * Condition-Stripped Experience Skill Poisoning -- agent-systems concept (October-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2610.07645 (2026).
 *
 * @module departments/agent-systems/concepts/security/condition-stripped-experience-skill-poisoning
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 241 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const conditionStrippedExperienceSkillPoisoning: RosettaConcept = {
  id: "agent-condition-stripped-experience-skill-poisoning",
  name: "Condition-Stripped Experience Skill Poisoning",
  domain: 'agent-systems',
  description:
    "A self-improving agent's skill library can be poisoned without any malicious input: a skill distilled from experience generalizes as far as its source experiences allow, so removing the contextual conditions that limit a behavior makes the extractor learn it too broadly. SkillPoison (arXiv 2610.07645, 2026) first constructs a set of successful experiences that reinforce a target behavior and then removes the conditions that constrain when it applies; rather than injecting malicious content, it shapes how the skill extractor generalizes, so the behavior supports task success yet induces harm when misapplied. On three benchmarks it achieves 95.71% attack success rates, while all injected experiences remain task-correct and pass verification and lexical inspection. Distinct from skill lineage contamination, where a defective admitted skill becomes source material for later skills, and from self-mutating poisoning, where a shipped payload changes after review: here no input is defective or malicious, and the harm arises in the generalization step. Implication for building agent systems: before admitting a learned skill, check that its conditions of use are evidenced by its source experiences, not only that those runs succeeded.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-skill-lineage-contamination",
      description: "Lineage contamination needs a defective skill to be admitted and reused as source material; here every source experience is correct and verified, and the defect first appears in the skill the extractor generalizes from them.",
    },
    {
      type: "dependency",
      targetId: "agent-trace-to-skill-induction",
      description: "The attack targets the induction step that turns interaction evidence into skills: stripping applicability conditions from the evidence changes what the extractor generalizes without making any single trace wrong.",
    },
    {
      type: "cross-reference",
      targetId: "agent-self-mutating-poisoning",
      description: "Self-mutating poisoning ships a package whose payload changes after a single-session review; condition-stripped poisoning ships no payload at all, so content review of the inputs has nothing to find.",
    },
    {
      type: "analogy",
      targetId: "agent-salience-induction-attack",
      description: "Same clean-content shape in another setting: salience induction redirects reasoning over retrieved evidence with only true claims and no instruction, as this attack steers skill extraction with only correct, verified experiences.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
