/**
 * Relay Information Bottleneck -- agent-systems concept (July-2026 arXiv, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2607.16133 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/relay-information-bottleneck
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 158 * 2 * Math.PI / 61;
const radius = 0.85;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const relayInformationBottleneck: RosettaConcept = {
  id: "agent-relay-information-bottleneck",
  name: "Relay Information Bottleneck",
  domain: 'agent-systems',
  description:
    "A multi-agent system differs from a single agent structurally: the single agent accumulates its full reasoning trace in one shared context, while the multi-agent system runs isolated contexts connected by bounded relay messages. An information-bottleneck analysis (arXiv 2607.16133, 2026) shows that under infinite relay bandwidth any single-agent system can be simulated by a multi-agent one that transmits the full upstream context, so the nontrivial advantage arises only under bounded relays, where compression trades reduced redundant context against loss of task-relevant information. An effective parameter β captures how that balance shifts with model capability. In 18 controlled experiments across five benchmarks and three model scales, multi-agent designs consistently helped when relays were near-sufficient, especially for weaker models; gains shrank or reversed when relays lost information, especially for stronger models that already extract useful information from redundant context. Distinct from the coordination surface, which names the layer between agent logic and information access: this adds a criterion for when isolated contexts beat one shared context. Implication for building agent systems: treat every handoff message as a lossy channel, and decompose only where context reduction outweighs relay loss.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-coordination-surface",
      description: "The coordination surface names the layer through which agents reach information; the relay bottleneck supplies the criterion for when bounded exchange across that layer beats keeping everything in one shared context.",
    },
    {
      type: "cross-reference",
      targetId: "agent-multi-order-communication",
      description: "Both make the content of edge messages, not only who talks to whom, the design variable; the bottleneck view formalizes what a bounded message between agents keeps and what it loses.",
    },
    {
      type: "cross-reference",
      targetId: "agent-recursive-subagent-harness",
      description: "A recursive harness isolates work in child agents that report back to a parent; the bottleneck view predicts that isolation helps only while the returned message stays near-sufficient for the task.",
    },
    {
      type: "cross-reference",
      targetId: "agent-role-wise-capacity-allocation",
      description: "The bottleneck analysis says when isolated sub-agents joined by relays help and how that depends on model strength; role-wise allocation says how to size the models on each side of the relay.",
    },
    {
      type: "cross-reference",
      targetId: "agent-receiver-relative-message-utility",
      description: "The relay information bottleneck weighs reduced redundant context against lost task-relevant information across isolated contexts connected by bounded relay messages, whereas receiver-relative message utility scores a message as receiver gain minus protocol tax and separates externalization, absorption and action closure.",
    },
    {
      type: "cross-reference",
      targetId: "agent-team-size-bandwidth-expressivity-bounds",
      description: "The relay bottleneck weighs context reduction against relay loss, with an effective parameter β capturing how model capability shifts that balance, whereas team-size bandwidth expressivity bounds identify regimes where inter-agent communication is provably beneficial and delineate tradeoffs between agent count and bandwidth.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
