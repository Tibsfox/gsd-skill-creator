/**
 * Provider-Side Tool Memory -- agent-systems concept (July-2026 arXiv, Agent Memory wing).
 *
 * Source: arXiv:2607.11126 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/provider-side-tool-memory
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 176 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const providerSideToolMemory: RosettaConcept = {
  id: "agent-provider-side-tool-memory",
  name: "Provider-Side Tool Memory",
  domain: 'agent-systems',
  description:
    "Reusable tool knowledge belongs with the tool provider, not with each agent that calls the tool. Agent-side approaches (parameter updates, prompt refinement, agent-side memory) make tool knowledge difficult to share and limit it to behaviors observed in past tasks. ToolAtlas (arXiv 2607.11126, 2026) is a graph-based framework that builds a persistent provider-side tool memory of tool capabilities, failure boundaries, and cross-tool compositions through execution-verified probing; at inference time agents query it via adaptive graph traversal. Across two MCP-based benchmarks spanning eight services it outperforms tool-side optimization and agent-side memory baselines by up to 21.61% in pass@1 and 18.61% in pass@4, and the same memory transfers across environment instances and agent frameworks without retraining or task-time exploration, yielding up to 24.16%/16.22% and 17.49%/14.27% relative gains in pass@1/pass@4, respectively. Distinct from tool contract inference, which infers per-tool contracts from documentation and observed execution traces: this places tool knowledge in a provider-owned graph built by execution-verified probing and shared by every caller. Implication for building agent systems: ship tool servers with a probed, queryable memory of capabilities and failure boundaries.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-tool-contract-inference",
      description: "Contract inference recovers per-tool contracts (preconditions, effects, risk, cost) from documentation and observed execution traces; provider-side memory instead has the tool provider acquire capabilities, failure boundaries and cross-tool compositions by execution-verified probing.",
    },
    {
      type: "cross-reference",
      targetId: "agent-intention-graph-tool-discovery",
      description: "Both organize tool knowledge as a graph consulted during tool use; intention-graph discovery links user intentions, tool capabilities and tool collaboration patterns in a continuously updated graph that candidate tools are matched against, whereas this graph is provider-owned, built by execution-verified probing, and records failure boundaries.",
    },
    {
      type: "analogy",
      targetId: "agent-transactive-memory",
      description: "Transactive memory shares task trajectories between agents so a group performs as one system; provider-side tool memory shares tool knowledge by placing it with the provider every agent already calls.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
