/**
 * Static Agent Dependency Graph -- agent-systems concept (July-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2607.01640 (2026).
 *
 * @module departments/agent-systems/concepts/security/static-agent-dependency-graph
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 162 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const staticAgentDependencyGraph: RosettaConcept = {
  id: "agent-static-agent-dependency-graph",
  name: "Static Agent Dependency Graph",
  domain: 'agent-systems',
  description:
    "An agent program's behavior depends on more than host-language control and data flow: agent constructors, tool decorators, and handoff declarations create framework-induced dependencies among models, prompts, tools, and memory that existing static analysis tools struggle to recover. Lifting them from source code into one typed graph makes the agent analyzable before it runs. AgentFlow (arXiv 2607.01640, 2026) builds an Agent Dependency Graph, a framework-agnostic representation with agents, prompts, models, capabilities, memory states, and control policies as typed nodes and component-dependency, control-flow, and data-flow dependencies as typed edges, supporting analyses such as Agent Bill of Materials generation and prompt-to-tool risk detection. Implemented for five agent frameworks and evaluated on AgentZoo, a corpus of 5,399 real-world agent programs, it recovers richer entities and dependencies than existing AST-based tools, generates more dependency-aware Agent BOMs, and uncovers 238 taint-style prompt-to-tool risks. Distinct from design-time workflow verification, which checks an already-modelled workflow graph: this recovers the graph from framework source code and adds data-flow analyses over it. Implication for building agent systems: derive the component inventory and the prompt-to-tool taint paths from the code before deployment.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-design-time-workflow-verification",
      description: "Both are static, pre-deployment checks on agent systems; workflow verification assumes an already-modelled workflow graph, while the dependency graph is recovered from framework source code and supports data-flow taint analysis.",
    },
    {
      type: "analogy",
      targetId: "agent-run-dependency-graph",
      description: "The run dependency graph models one executed agent run over its step nodes; the static agent dependency graph is the pre-execution counterpart, built from source code instead of a trace.",
    },
    {
      type: "cross-reference",
      targetId: "agent-model-dependency-audit",
      description: "Model dependency audit reconstructs the provenance graph behind a single model; the Agent Bill of Materials inventories the models, prompts, tools, and memory that an agent program itself depends on.",
    },
    {
      type: "cross-reference",
      targetId: "agent-effect-typed-agent-programs",
      description: "Both bring program-analysis machinery to agent programs before execution: effect types make agent constructs compiler-checked by design, while the dependency graph recovers typed structure from existing framework code.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
