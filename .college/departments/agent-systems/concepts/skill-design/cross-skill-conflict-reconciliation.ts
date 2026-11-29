/**
 * Cross-Skill Conflict Reconciliation -- agent-systems concept (October-2026 arXiv, Skill Design wing).
 *
 * Source: arXiv:2610.15481 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/cross-skill-conflict-reconciliation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 243 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const crossSkillConflictReconciliation: RosettaConcept = {
  id: "agent-cross-skill-conflict-reconciliation",
  name: "Cross-Skill Conflict Reconciliation",
  domain: 'agent-systems',
  description:
    "Independently authored skills do not compose by concatenation: loaded together they can impose incompatible requirements, competing preferences and redundant instructions, so composition needs an explicit reconciliation step. SkillFusion (arXiv 2610.15481, 2026) is an offline compiler that reconciles these interactions into a reusable merged skill, making composition decisions explicit through typed, scoped constraints linked to their source directives. A type-scope gate selects candidate interactions, a classifier identifies interaction types and an adversarial verifier re-examines uncertain judgments; the resolver applies conditional routing or explicit priorities to hard conflicts, verified abstraction to soft conflicts, and deduplication to redundant instructions. It achieves the highest mean Success among evaluated non-oracle methods on all three agent benchmarks and on both transfer benchmarks across three executor models, and over 2.5 times the Success of unresolved multi-skill loading at the largest tested instruction configurations. Distinct from compositional skill evolution, whose merge operation fuses near-duplicate skills: this resolves incompatible directives between different skills, with a resolution rule for each interaction class. Implication for building agent systems: once co-loaded skills are found to interact, compile the resolution once into a merged, source-linked skill.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-compositional-skill-evolution",
      description: "Its merge operation combines skills inside one self-evolving library; reconciliation adds the resolution of incompatible and competing directives between independently authored skills, typed by interaction class and linked to source directives.",
    },
    {
      type: "cross-reference",
      targetId: "agent-skill-composition-safety-fuzzing",
      description: "Fuzzing establishes that individually benign skills can interact when co-activated and detects such compositions; reconciliation is the step after detection, resolving each interaction by class into one merged skill.",
    },
    {
      type: "analogy",
      targetId: "agent-coverage-constrained-skill-factoring",
      description: "Factoring restructures a single accreted skill by stating each repeated rule once at its scope; reconciliation applies scoped, typed structure across several skills, where directives can disagree and need a resolution operator.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
