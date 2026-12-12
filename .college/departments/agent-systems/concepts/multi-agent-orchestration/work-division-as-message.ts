/**
 * Work Division as Message -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2608.22055 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/work-division-as-message
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 311 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const workDivisionAsMessage: RosettaConcept = {
  id: "agent-work-division-as-message",
  name: "Work Division as Message",
  domain: 'agent-systems',
  description:
    "When agents hold private task information, the coordination message can be the division of work itself: a proposal pairs the sender's own action path with its partner's continuation, so inference goes into choosing and revising work rather than dialogue. GenCoord (arXiv 2608.22055, 2026) writes proposals in Short DSL, a compact language for joint work; compatible paths form commitments linking the sender's delivery to the partner's work after verified receipt, fulfillment is checked separately from original-task success, and a complete request lets a deterministic receiver proceed without another model call. In Minecraft, trained local 0.8B agents match the task success of controlled free-form communication while reducing median commitment time by 68.2%. With the same prompted DeepSeek model both protocols complete nearly all tasks, but dialogue generates 2.8 times as many output tokens. Multistep commitments raise held-out-template success from 91.3% to 98.1% with fewer decisions. Distinct from message-sequence-chart projection, which projects each agent's program from one global message structure, designer-written or LLM-generated, this has the agents negotiate the split between themselves as executable commitments. Implication for building agent systems: send the proposed split of work as the message and check its fulfillment on its own.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-message-sequence-chart-projection",
      description: "Projection derives each agent's local program from one global message chart, whether written by a designer or generated at runtime by an LLM planner; work-division messages are negotiated between the agents themselves as commitments whose fulfillment is checked separately.",
    },
    {
      type: "cross-reference",
      targetId: "agent-emergent-symbolic-protocol",
      description: "Both shrink inter-agent messages: an emergent symbolic protocol compresses the wording agents invent, while work-division messages change what is sent, the joint work plan itself written in a compact DSL.",
    },
    {
      type: "cross-reference",
      targetId: "agent-receiver-relative-message-utility",
      description: "Receiver-relative utility prices a message as receiver gain minus protocol tax; work-division messages cut that tax, matching free-form task success with 68.2% lower median commitment time, and dialogue needs 2.8 times the output tokens.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
