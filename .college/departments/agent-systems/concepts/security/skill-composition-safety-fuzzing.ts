/**
 * Skill Composition Safety Fuzzing -- agent-systems concept (July-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2607.02345 (2026).
 *
 * @module departments/agent-systems/concepts/security/skill-composition-safety-fuzzing
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 164 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const skillCompositionSafetyFuzzing: RosettaConcept = {
  id: "agent-skill-composition-safety-fuzzing",
  name: "Skill Composition Safety Fuzzing",
  domain: 'agent-systems',
  description:
    "Skill safety is a property of compositions, not of individual skills: marketplaces typically audit skills in isolation, yet individually benign skills can interact when co-activated and redirect an agent toward unintended objectives, termed implicit intents. The space of co-activations grows exponentially with marketplace size. SkillFuzz (arXiv 2607.02345, 2026) casts discovery as execution-free fuzzing: the skill composition is the unit under test, planning artifacts expose agent intent before execution, deviation from a skill-free baseline is the differential oracle, and extracted skill contracts guide Monte Carlo Tree Search toward potentially conflicting compositions. Across skill-marketplace workloads it discovers over 1,000 distinct implicit intents under a fixed query budget, confirms more than 80% of the highest-risk flagged compositions during execution-time validation, and finds substantially more high-severity implicit intents than alternative search strategies while exploring only a fraction of the pairwise interaction space they require. Distinct from compositional behavioral leakage, which shows that co-loaded prompt modules shift one another: this makes the composition the unit of safety admission. Implication for building agent systems: admit skill sets, not only single skills, by diffing plans against a skill-free baseline.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-compositional-behavioral-leakage",
      description: "Builds on the finding that prompt modules sharing a context window are not isolated, turning that interference into an admission-time search for skill combinations that redirect the agent objective.",
    },
    {
      type: "cross-reference",
      targetId: "agent-skill-scanner-evasion",
      description: "Scanner evasion concerns one poisoned skill slipping past static per-skill inspection; composition fuzzing covers the case where every skill passes alone and the risk exists only under co-activation.",
    },
    {
      type: "cross-reference",
      targetId: "typed-skill-graph-selection",
      description: "The shipped typed skill graph returns recorded conflict signals between skills at selection time; composition fuzzing is a way to discover objective-redirecting interactions that no existing edge yet records.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
