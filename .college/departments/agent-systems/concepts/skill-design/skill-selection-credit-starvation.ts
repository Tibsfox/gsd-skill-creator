/**
 * Skill Selection Credit Starvation -- agent-systems concept (August-2026 arXiv scan, Skill Design wing).
 *
 * Source: arXiv:2608.18852 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/skill-selection-credit-starvation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 197 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const skillSelectionCreditStarvation: RosettaConcept = {
  id: "agent-skill-selection-credit-starvation",
  name: "Skill Selection Credit Starvation",
  domain: 'agent-systems',
  description:
    "Which skill to read is a decision an agent's policy makes mid-episode, and outcome-rewarded reinforcement learning cannot teach it. The structural reason is selector credit starvation: under a broadcast, sequence-level advantage, the few tokens naming the chosen skill carry a vanishing share of the loss, and the credit they inherit is increasingly wrong-signed as trajectories lengthen, so a correct choice is punished whenever the execution after it fails. SkillGate (arXiv 2608.18852, 2026) splits the token support into two disjoint credit channels: outcome credit reaches only execution tokens, and a separate action-local advantage reaches exactly the skill-naming tokens. On five agentic benchmarks under a 16-candidate slate it lifts a 9B policy from 40.8% to 53.2% trial success while cutting exposure to misleading candidates by two thirds. Distinct from counterfactual utility, which values adding, refining or retiring a skill to inform skill-edit decisions: credit starvation concerns training the in-episode selection itself, and why a shared outcome signal mis-signs it. Implication for building agent systems: give sparse, high-leverage decision tokens their own locally judged credit, not the episode outcome.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-counterfactual-utility",
      description: "Counterfactual utility values adding, refining or retiring a skill against a fixed probe bank; credit starvation addresses the separate problem of crediting the in-episode choice of which skill to read during policy training.",
    },
    {
      type: "cross-reference",
      targetId: "agent-skill-internalization",
      description: "Internalization removes the inference-time skill bank an agent must query on every task; credit starvation applies when skills stay external and the policy must be trained to choose which one to read.",
    },
    {
      type: "analogy",
      targetId: "agent-intra-skill-shapley-valuation",
      description: "The same credit-assignment question at a different grain: Shapley valuation divides a skill's outcome among its internal units, while disjoint credit channels keep a trajectory's outcome credit on execution tokens and give selection tokens a separate action-local advantage.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
