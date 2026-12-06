/**
 * Prior Pull Skill Erosion -- agent-systems concept (November-2026 arXiv, Skill Design wing).
 *
 * Source: arXiv:2611.25534 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/prior-pull-skill-erosion
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 268 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const priorPullSkillErosion: RosettaConcept = {
  id: "agent-prior-pull-skill-erosion",
  name: "Prior Pull Skill Erosion",
  domain: 'agent-systems',
  description:
    "A skill rewritten without feedback drifts toward the rewriting model's own prior, and the knowledge outside that prior is given up first. A study of feedback-free self-evolution (arXiv 2611.25534, 2026) lets models rewrite expert skills without any task, run or judgment: every model tested performs worse with the rewritten skills on every benchmark, by 15 points on average on SkillsBench after thirty rounds. The prior is sampled as the skills each model writes from the topic alone. Putting the lost knowledge back recovers much of the lost pass rate, so an expert's skill is valuable largely for what the model does not write on its own. SkillDiff marks this knowledge in place and raises the pass rate on SkillsBench by 4.8 points on average without feedback or any change to the skill's text. Distinct from operational anchor preservation, which names typed anchors that a compressing rewrite must keep: this adds why the loss happens and a criterion, the difference from the model's topic-only prior. Implication for building agent systems: before a model rewrites a skill, sample what it writes unaided and protect whatever falls outside that.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-operational-anchor-preservation",
      description: "Anchor preservation protects a skill's typed operational anchors during a compressing rewrite; prior pull identifies what iterated feedback-free rewriting loses first, the content the model would not have written from the topic alone.",
    },
    {
      type: "cross-reference",
      targetId: "agent-label-free-skill-refinement",
      description: "Label-free refinement records that on SkillsBench human-authored skills lift pass rate while LLM-authored ones give no measurable gain; prior pull supplies a mechanism, since a skill's value lies largely outside the model's prior.",
    },
    {
      type: "cross-reference",
      targetId: "agent-held-out-evolution-gate",
      description: "The held-out gate is the admission test a feedback-free rewrite loop lacks: with no task, run or judgment between rounds, nothing rejects a rewrite that gives up out-of-prior knowledge.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
