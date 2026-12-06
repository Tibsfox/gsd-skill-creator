/**
 * Taint-Triggered Capability Confinement -- agent-systems concept (August-2026 arXiv scan, Security & Governance wing).
 *
 * Source: arXiv:2608.30041 (2026).
 *
 * @module departments/agent-systems/concepts/security/taint-triggered-capability-confinement
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 190 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const taintTriggeredCapabilityConfinement: RosettaConcept = {
  id: "agent-taint-triggered-capability-confinement",
  name: "Taint-Triggered Capability Confinement",
  domain: 'agent-systems',
  description:
    "An agent's future authority should depend on what has entered its state: when untrusted data lands in the execution context, treat it as contamination and restrict capabilities until the resulting state is disconnected from deployer-defined forbidden states. SkillGuard (arXiv 2608.30041, 2026) is a harness-level layer that, given sound skill summaries and policies, represents security-relevant transitions with a Skill Impact Graph, specifies admissible control over skill parameters via steerability signatures, and mediates invocations with an inline reference monitor, computing binary, fractional, or fractional-flow restrictions. Under AgentDojo's Tool Knowledge attacks with Gemini 2.5 Flash and Llama3.3-70B, it eliminates attack success on three of four suites for both backends and reduces it to 4.8% and 14.3% on Slack; fractional-flow restriction preserves substantially more capabilities than binary restriction at the same attack success rate, and SkillGuard adds no model calls or token overhead. Distinct from capability-gate authorization, which authorizes each call against a fixed grant: confinement is stateful and graded, contracting the grant after contamination. Implication for building agent systems: have the harness narrow the capability set when untrusted output enters context, not only classify content or authorize single calls.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-capability-gate-authorization",
      description: "Capability-gate authorization decides each call against a fixed grant; confinement keeps an inline monitor on every invocation but makes the grant itself shrink once untrusted data has entered the agent's state.",
    },
    {
      type: "cross-reference",
      targetId: "agent-hint-channel-privilege-separation",
      description: "Privilege separation keeps untrusted observations away from privileged execution by architecture; confinement lets them enter the context and then removes the capabilities that could carry the contaminated state to a forbidden one.",
    },
    {
      type: "cross-reference",
      targetId: "agent-static-agent-dependency-graph",
      description: "Both reason over a graph of what can influence what; the static dependency graph is analyzed before deployment, while the Skill Impact Graph is consulted at runtime to restrict capabilities after contamination.",
    },
    {
      type: "cross-reference",
      targetId: "agent-skill-permission-dual-plane",
      description: "The system here shares the name SkillGuard with the separate manifest-based permission system cited there; that one governs what a skill may influence and do, this one contracts authority after untrusted skill output arrives.",
    },
    {
      type: "cross-reference",
      targetId: "agent-reference-relative-injection-security",
      description: "Taint-triggered capability confinement computes binary, fractional or fractional-flow restrictions once untrusted data lands in the execution context, while reference-relative injection security judges an agent by whether every leak it has is one a reference agent that never obeys untrusted content already has.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
