/**
 * Role-Wise Capacity Allocation -- agent-systems concept (July-2026 arXiv, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2607.07548 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/role-wise-capacity-allocation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 159 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const roleWiseCapacityAllocation: RosettaConcept = {
  id: "agent-role-wise-capacity-allocation",
  name: "Role-Wise Capacity Allocation",
  domain: 'agent-systems',
  description:
    "In a hierarchical agent, model capacity need not be spread evenly across roles: it pays most at the role that bottlenecks the task, which controlled sweeps on search agents identify as decomposition. A role-factorized study (arXiv 2607.07548, 2026) splits hierarchical search into a delegation role that decomposes the question, an execution role that retrieves and extracts evidence, and an answer-generation role held fixed as a confound control, and sweeps capacity along the first two on five multi-hop QA benchmarks. Role factorization consistently outperforms a single-agent baseline, improving exact match from 4.5 to 8.6 points across six model scales. Scaling the delegation backbone improves EM by ~11 points, whereas scaling the execution sub-agent moves it by only ~2.6, and a 1.7B-parameter executor trained via quality-filtered trajectory distillation matches a frontier sub-agent in accuracy while consuming 37% fewer sub-agent tokens. Distinct from critique-and-route, which rations a stronger model step by step during a run: this is a static, per-role allocation rule from capacity sweeps, evidenced on search agents only. Implication for building agent systems: spend the strong model on decomposition and run small, distilled executors beneath it.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-critique-and-route",
      description: "Critique-and-route is a per-step controller that rations a stronger model dynamically during a run; role-wise allocation fixes model size per role in advance, from sweeps showing delegation is the capacity-sensitive role.",
    },
    {
      type: "cross-reference",
      targetId: "trajectory-escalation-router",
      description: "The shipped router escalates model tier per task after reading a partial trajectory; role-wise allocation is the complementary static choice of which role in the hierarchy deserves the stronger tier.",
    },
    {
      type: "cross-reference",
      targetId: "agent-relay-information-bottleneck",
      description: "The relay bottleneck explains when isolated sub-agents connected by bounded messages help at all; role-wise allocation then sizes the delegating and executing models on either side of that relay.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
