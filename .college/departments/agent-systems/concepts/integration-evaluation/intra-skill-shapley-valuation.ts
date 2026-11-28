/**
 * Intra-Skill Shapley Valuation -- agent-systems concept (August-2026 arXiv scan, Integration & Evaluation wing).
 *
 * Source: arXiv:2608.04562, arXiv:2608.13173 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/intra-skill-shapley-valuation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 180 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const intraSkillShapleyValuation: RosettaConcept = {
  id: "agent-intra-skill-shapley-valuation",
  name: "Intra-Skill Shapley Valuation",
  domain: 'agent-systems',
  description:
    "Credit for what a skill contributes can be assigned to its internal units — rules, examples, scripts and heuristics — under a fixed agent and held-out task distribution. Skill units are structured: they may depend on other units, belong to a document hierarchy, trigger agent behavior and consume limited prompt context. SkillSV (arXiv 2608.04562, 2026) compiles a skill into units, dependencies and hierarchy so that only valid counterfactual skills are evaluated, uses paired deletion and length-neutral padding to separate content value from context cost, and estimates values with a rollout-budgeted estimator; on four agentic benchmarks it recovers unit interactions, preserves aggregate skill lift, and guides safe pruning and compression. SkillShapley (arXiv 2608.13173, 2026) attributes at step level on skills from SkillsBench, sampling coalitions adaptively because discretized benchmark rewards create sharp performance cliffs and step interactions are largely additive rather than synergistic. Distinct from counterfactual utility, which measures the success change from adding or retiring a whole skill: this assigns credit to the parts inside one skill. Implication for building agent systems: value a skill's units before pruning or compressing it.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-counterfactual-utility",
      description: "Counterfactual utility scores the expected success change of adding or retiring a whole skill; intra-skill valuation carries the same present-versus-absent comparison down to the units inside one skill.",
    },
    {
      type: "cross-reference",
      targetId: "agent-operational-anchor-preservation",
      description: "Anchor preservation holds that a skill's sparse operational anchors are load-bearing and must survive a rewrite; unit-level valuation is a measurement of which units carry that load before anything is cut.",
    },
    {
      type: "cross-reference",
      targetId: "agent-skill-coverage-metric",
      description: "Coverage sorts a skill's instructions by whether a trajectory exercised or violated them, a test-adequacy question; Shapley valuation instead estimates how much each unit contributes to the task outcome.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
