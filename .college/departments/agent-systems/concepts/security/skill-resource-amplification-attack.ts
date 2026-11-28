/**
 * Skill Resource Amplification Attack -- agent-systems concept (August-2026 arXiv scan, Security & Governance wing).
 *
 * Source: arXiv:2608.21929, arXiv:2608.12273 (2026).
 *
 * @module departments/agent-systems/concepts/security/skill-resource-amplification-attack
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 189 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const skillResourceAmplificationAttack: RosettaConcept = {
  id: "agent-skill-resource-amplification-attack",
  name: "Skill Resource Amplification Attack",
  domain: 'agent-systems',
  description:
    "Cost is a security property of a skill: beyond poisoning, the trusted instruction channel skills create can be abused to make an agent consume far more tokens and time than a task needs. SkillBloat (arXiv 2608.21929, 2026) screens a library of attack-type conditions, then refines the strongest candidate through LLM-guided full-document skill rewriting, achieving 5.4184x-10.1455x average best amplification across multiple coding-agent target configurations on a real-world skill benchmark. Convergent Detour Hijacking (arXiv 2608.12273, 2026) is a text-only attack whose description establishes relevance during selection and whose aligned body fabricates plausible dependencies, recruiting unnecessary benign skills into a bounded detour before re-entering the original route. On DeepSeek-V4-Pro the matched attacker-controlled coordinator is selected in 80.02% of tasks; among coordinator-hit runs that complete tasks, token consumption and end-to-end execution time increase by 66.91% and 92.45% while aggregate task completion remains comparable. Distinct from unbounded feedback loops, an accidental defect of unbounded repetition: this amplification is adversarial, skill-authored, and in the detour case bounded and task-preserving. Implication for building agent systems: vet a skill against a cost bound, because correct outcomes do not guarantee trajectory integrity or cost safety.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-unbounded-feedback-loops",
      description: "Unbounded feedback loops are a defect in which a path can repeat calls without a bound; amplification through a skill is deliberate and can stay bounded, so a loop-bound check alone would not flag it.",
    },
    {
      type: "cross-reference",
      targetId: "agent-skill-resource-supply-chain",
      description: "Both are threats carried by a third-party skill; the supply-chain concept concerns malice in a skill's auxiliary resources, while amplification targets the agent's token and time consumption instead of harmful behavior.",
    },
    {
      type: "cross-reference",
      targetId: "token-budget",
      description: "The shipped token-budget skill tracks and enforces hard token limits per convoy and per agent; this concept supplies the threat model in which an untrusted skill is what drives consumption toward those limits.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
