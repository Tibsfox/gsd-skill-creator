/**
 * Message Sequence Chart Projection -- agent-systems concept (arXiv 18-month scan 2025-2026, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2604.17612 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/message-sequence-chart-projection
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 292 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const messageSequenceChartProjection: RosettaConcept = {
  id: "agent-message-sequence-chart-projection",
  name: "Message Sequence Chart Projection",
  domain: 'agent-systems',
  description:
    "Coordination among LLM agents can be specified once as a global message-passing structure and projected into one local program per agent, so that structural properties hold by construction. ZipperGen (arXiv 2604.17612, 2026) is an open-source Python implementation of a domain-specific language based on message sequence charts (MSCs) that separates message-passing structure from LLM calls, tool calls and human control points, whose outcomes remain unpredictable; a syntax-directed projection then generates deadlock-free local agent programs from global coordination specifications. The approach is illustrated with a diagnosis consensus protocol, showing how coordination properties can be established independently of LLM nondeterminism, and a runtime planning extension lets an LLM dynamically generate a coordination workflow for which the same structural guarantees apply. Distinct from declarative protocol enactment, which makes a protocol data that an LLM selects and enacts at runtime: projection adds a global specification from which deadlock-free local programs are generated, whatever the models output. Implication for building agent systems: put the message-passing skeleton in a projected global specification and leave only the content of each step to the model.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-declarative-protocol-enactment",
      description: "Declarative protocol enactment makes a protocol data that an LLM selects and enacts at runtime; message sequence chart projection adds a global specification from which deadlock-free local agent programs are generated.",
    },
    {
      type: "cross-reference",
      targetId: "agent-design-time-workflow-verification",
      description: "Design-time workflow verification is a static pre-deployment check of a multi-agent workflow; projection instead generates the local agent programs from the global specification, so deadlock freedom needs no separate check.",
    },
    {
      type: "analogy",
      targetId: "agent-effect-typed-agent-programs",
      description: "Both separate what is unpredictable from what can be checked: effect typing marks language-model queries, tool calls and human approvals as effects, and the chart language keeps them apart from message-passing structure.",
    },
    {
      type: "cross-reference",
      targetId: "agent-formal-agent-verification",
      description: "Formal agent verification aims to prove an agent's plan internally consistent instead of auditing observed traces; projection establishes coordination properties independently of LLM nondeterminism, including for workflows an LLM generates at runtime.",
    },
    {
      type: "cross-reference",
      targetId: "agent-work-division-as-message",
      description: "Chart projection generates deadlock-free local programs from a global specification, leaving only each step's content to the model; work division as message has agents exchange work proposals in Short DSL, and a complete request lets a deterministic receiver proceed without another model call.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
