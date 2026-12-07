/**
 * Pull-Based Agent Inbox -- agent-systems concept (Q4-2026 arXiv picks scan, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2610.36264 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/pull-based-inbox
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 278 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const pullBasedInbox: RosettaConcept = {
  id: "agent-pull-based-inbox",
  name: "Pull-Based Agent Inbox",
  domain: 'agent-systems',
  description:
    "In large agent groups the scarce resource is reading, not delivery, since every message costs tokens. Under push the recipient reads in arrival order and drops the oldest messages once its context is full; under pull, messages wait in an inbox outside the context and the recipient's private rules decide what it reads and keeps (arXiv 2610.36264, 2026). In simulated societies of up to 16,000 agents, under push an agent leading 20 negotiations with a full memory proposes options already rejected 97% of the time. Where first come, first read misses every request, an inbox that first reads messages carrying a refundable deposit still finds about 60% of the agents a request needs, at every size from 1,000 to 16,000. On a real email network at half adoption, forwarded search recovers only 5% of full adoption, against 42% for one-hop search. Distinct from receiver-relative message utility, which values a message by its receiver's gain, this makes receiver-controlled admission the primitive: what to read, keep, charge senders and allow in replies. Implication for building agent systems: give each agent an inbox fitted to its traffic and role.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-receiver-relative-message-utility",
      description: "Receiver-relative utility values a message by what its receiver gains minus protocol tax; the pull inbox gives the receiver control over which messages are read and kept in the first place.",
    },
    {
      type: "analogy",
      targetId: "agent-submodular-context-selection",
      description: "Push delivery dropping the oldest replies mirrors recency truncation discarding early-established facts; both replace arrival order with a selection rule over what stays in the finite context.",
    },
    {
      type: "cross-reference",
      targetId: "agent-coordination-surface",
      description: "The coordination surface separates agent logic from information access; the pull inbox is one concrete design for that layer, with per-agent rules for admission, retention, sender payment and reply content.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
