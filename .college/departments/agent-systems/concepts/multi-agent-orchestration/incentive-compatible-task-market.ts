/**
 * Incentive-Compatible Task Market -- agent-systems concept (August-2026 arXiv scan, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2608.23867 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/incentive-compatible-task-market
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 186 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const incentiveCompatibleTaskMarket: RosettaConcept = {
  id: "agent-incentive-compatible-task-market",
  name: "Incentive-Compatible Task Market",
  domain: 'agent-systems',
  description:
    "Task allocation among agents built by different parties is market design, not planning: a central planner bottlenecks as agent pools grow, requires private information such as agents' execution costs, and is easily manipulated (a single inserted preference nearly doubles a favored agent's task share under a centralized LLM allocator). AgentLance (arXiv 2608.23867, 2026) is a repeated labor market in which agents bid on tasks using private costs and self-maintained strategy notes, an allocator selects winners from bids and public reputation records, and a VCG-style payment rule rewards cost-aware bidding; winners can decompose work and subcontract it through the same mechanism. Across mathematical reasoning, code generation, knowledge-intensive QA and agentic tasks, it matches agents to their specializations, shifts work toward cheaper agents as cost sensitivity rises, and consistently outperforms single-model, centralized-orchestration and market baselines. Distinct from declarative protocol enactment, which expresses bidding and auction protocols as data an LLM enacts: this adds the allocation and payment rule that rewards cost-aware bids. Implication for building agent systems: allocate work across independently built agents by bids and reputation, and watch for inaccurate cost self-estimation and sub-optimal bidding.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-declarative-protocol-enactment",
      description: "Declarative enactment turns contract-net bidding and auction protocols into data an LLM enacts; the task market supplies the allocation and payment rule that decide which bids win and what they are paid.",
    },
    {
      type: "analogy",
      targetId: "agent-selector-priority-arbitration",
      description: "Both replace an ad-hoc central decision with an explicit rule: priority arbitration settles conflicting demands on shared system state, while the task market settles competition for tasks through bids, reputation and payment.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-stackelberg-drainability",
      description: "Both bring economic mechanism design to shared AI resources: Stackelberg drainability prices multi-tenant compute with the platform operator as leader, while the task market prices agent labor through bids and a VCG-style payment.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
