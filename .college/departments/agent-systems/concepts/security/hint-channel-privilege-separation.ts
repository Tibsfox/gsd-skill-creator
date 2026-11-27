/**
 * Hint-Channel Privilege Separation -- agent-systems concept (July-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2607.19595 (2026).
 *
 * @module departments/agent-systems/concepts/security/hint-channel-privilege-separation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 163 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const hintChannelPrivilegeSeparation: RosettaConcept = {
  id: "agent-hint-channel-privilege-separation",
  name: "Hint-Channel Privilege Separation",
  domain: 'agent-systems',
  description:
    "Privilege separation defends an agent against prompt injection by keeping untrusted observations away from privileged execution, and how much information crosses that boundary sets the security-utility tradeoff. Twin Agent (arXiv 2607.19595, 2026) is a general privilege-separation design pattern inspired by residual coding, built from two nearly symmetric agents: an Explore Agent that inspects untrusted information and a Safe Agent that executes privileged actions. The Explore Agent is conditioned on the current context of the Safe Agent and communicates only compact hints about the next action, which reduces the information needed to preserve task utility; the tradeoff is verified by measuring utility and attack success as hint length varies. On SWE-bench Lite, AgentDojo and DecodingTrust-Agent it preserves high task utility while preventing prompt injection attacks, outperforming undefended agents and privilege-separation baselines. Distinct from isolated-planning poison defense, which quarantines the influence of one flagged tool inside a single planner: this splits the agent in two and bounds the channel between the halves. Implication for building agent systems: treat the channel from untrusted reader to privileged executor as an explicit, measured dial.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-isolated-planning-poison-defense",
      description: "Isolated planning quarantines the influence of a flagged tool description inside one planner; the hint channel isolates at the level of the whole agent, separating the reader of untrusted context from the privileged executor.",
    },
    {
      type: "analogy",
      targetId: "agent-relay-information-bottleneck",
      description: "Both treat the bounded message between isolated contexts as the defining design variable: the relay bottleneck studies it as the source of multi-agent gains, the hint channel narrows it to limit what injected content can carry.",
    },
    {
      type: "cross-reference",
      targetId: "agent-capability-gate-authorization",
      description: "The authorization gate decides per call whether an exposed side-effecting tool may run; privilege separation instead keeps untrusted content out of the context of the agent that holds those tools.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
