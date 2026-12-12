/**
 * Causal Abstraction Collective Agency -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2605.00248 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/causal-abstraction-collective-agency
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 310 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const causalAbstractionCollectiveAgency: RosettaConcept = {
  id: "agent-causal-abstraction-collective-agency",
  name: "Causal Abstraction Collective Agency",
  domain: 'agent-systems',
  description:
    "Whether a group of agents forms a collective agent can be decided behaviorally: ascribe collective agency when viewing the group's joint actions as rational and goal-directed successfully predicts its behavior. A causal framework (arXiv 2605.00248, 2026) formalizes this with causal games, which are causal models of strategic multi-agent interaction, and causal abstraction, which states when a simple high-level model faithfully captures a more complex low-level one, so the question becomes whether a model of the group as one goal-directed agent faithfully abstracts the multi-agent game. A key motivation is safety: simpler agents might inadvertently form a collective with capabilities and goals distinct from those of any individual. The framework is used to solve a puzzle about multi-agent incentives in actor-critic models and to make quantitative assessments of the degree of collective agency exhibited by different voting mechanisms. Distinct from the information-decomposition emergence test, which checks behavioral data for integrated cross-agent synergy, this asks whether the group is goal-directed as a unit and grades how far it is. Implication for building agent systems: check a multi-agent system for emergent collective goals, not only each member's alignment.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-information-decomposition-emergence-test",
      description: "The emergence test asks from behavioral data whether a group carries integrated cross-agent synergy; collective agency asks a further question, whether that group behaves as one rational, goal-directed agent under a faithful abstraction.",
    },
    {
      type: "analogy",
      targetId: "agent-plan-tensor-rank",
      description: "Both quantify how far a group departs from a set of independent individuals: plan tensor rank reads the coupling of joint plans, collective agency reads whether one goal-directed model predicts the group's behavior.",
    },
    {
      type: "cross-reference",
      targetId: "agent-team-safety-responsibility-diffusion",
      description: "Responsibility diffusion is a team-level safety failure among individually aligned agents; emergent collective agency names another, a group acquiring capabilities and goals that no individual member holds.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
