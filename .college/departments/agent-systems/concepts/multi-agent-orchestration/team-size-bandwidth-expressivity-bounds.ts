/**
 * Team Size Bandwidth Expressivity Bounds -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2510.13903 (2025).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/team-size-bandwidth-expressivity-bounds
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 312 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const teamSizeBandwidthExpressivityBounds: RosettaConcept = {
  id: "agent-team-size-bandwidth-expressivity-bounds",
  name: "Team Size Bandwidth Expressivity Bounds",
  domain: 'agent-systems',
  description:
    "Splitting a long-context task across agents has provable capacity limits set by the task's algorithmic family: how many agents are needed, how much communication they need and in what structure, and what speedup is reachable. A theoretical framework for multi-agent expressivity (arXiv 2510.13903, 2025) covers state tracking, recall and k-hop reasoning, deriving bounds on (i) the number of agents required to solve the task exactly, (ii) the quantity and structure of inter-agent communication, and (iii) the achievable speedups as problem size and context scale. It identifies regimes where communication is provably beneficial, delineates tradeoffs between agent count and bandwidth, and exposes intrinsic limitations when either resource is constrained; experiments on pretrained LLMs using controlled synthetic benchmarks confirm the predicted tradeoffs. Distinct from the relay information bottleneck, which gives a criterion for when bounded relay messages between isolated contexts beat one shared context, this bounds agent count, communication and speedup per task family, so the two resources trade against each other. Implication for building agent systems: identify the task's algorithmic family before fixing team size and message budget.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-relay-information-bottleneck",
      description: "The relay bottleneck decides whether bounded relay messages beat one shared context; expressivity bounds go further, stating per task family how many agents and how much communication exact solution requires.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-state-tracking-algebraic-hierarchy",
      description: "The algebraic hierarchy grades how hard state tracking is for a single model; the multi-agent bounds treat state tracking as one of three task families whose structure sets agent count, communication and speedup.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-phase-count-parallelism-threshold",
      description: "Both show that parallel agents cannot freely buy back a scarce resource: extra explorers cannot replace sequential rounds below the horizon, and agent count trades against constrained inter-agent bandwidth.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
