/**
 * Receiver-Relative Message Utility -- agent-systems concept (September-2026 arXiv, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2610.03769 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/receiver-relative-message-utility
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 211 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const receiverRelativeMessageUtility: RosettaConcept = {
  id: "agent-receiver-relative-message-utility",
  name: "Receiver-Relative Message Utility",
  domain: 'agent-systems',
  description:
    "A message between agents is worth what its receiver can do with it: utility is receiver gain minus protocol tax. Receiver-relative bounded coordination (arXiv 2610.03769, 2026) pairs a sender with broad context and an executor with a limited local view: compression beats raw context when tax savings exceed losses from omitted information and decoder mismatch. Even Bayes-sufficient compression can fail when a bounded executor cannot use its surface form. A three-stage decomposition separates externalization, absorption and action closure, explaining how errors remain after the correct content reaches the receiver; under a single-crossing condition, sender upgrades help above a receiver-burden threshold. Across six benchmarks, the same Qwen protocol raises ContextBench joint accuracy from 0.633 to 0.775 but lowers ToolSandbox from 0.889 to 0.653, and fixed-message replay reveals closure failures despite correct artifact recovery. Distinct from the relay information bottleneck, which makes near-sufficiency of a bounded relay message the test for delegating: this adds that a sufficient message can still fail at the receiver. Implication for building agent systems: judge a handoff by the receiver's next decision, and choose compressed or raw context per receiver and task.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-relay-information-bottleneck",
      description: "Builds on the view of a handoff as a bounded relay message and qualifies its sufficiency criterion: a message that carries the needed content can still be unusable by a bounded receiver.",
    },
    {
      type: "cross-reference",
      targetId: "agent-model-handoff-tax",
      description: "Both price a handoff at the receiving side: the handoff tax is the cost of continuing another model's trajectory, the protocol tax is what is subtracted from the receiver's gain to give a message's utility.",
    },
    {
      type: "cross-reference",
      targetId: "relay-sufficiency-gate",
      description: "The shipped gate checks that a brief or report is near-sufficient before delegating; this concept adds a second check, whether the receiver can absorb the message and close on an action.",
    },
    {
      type: "cross-reference",
      targetId: "agent-pull-based-inbox",
      description: "Receiver-relative utility judges a handoff by what the receiver can do with the message; the pull-based agent inbox treats reading as the scarce resource in large agent groups, holding messages outside the context so the recipient's private rules decide what it reads and keeps.",
    },
    {
      type: "cross-reference",
      targetId: "agent-zero-cost-cooperation-failure",
      description: "Receiver-relative utility splits a handoff into externalization, absorption and action closure to locate where errors remain; zero-cost cooperation failure uses a causal decomposition that automates one side of agent communication to separate withheld information from inability to do the work.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
