/**
 * Effect-Typed Agent Programs -- agent-systems concept (July-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2607.17780 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/effect-typed-agent-programs
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 149 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const effectTypedAgentPrograms: RosettaConcept = {
  id: "agent-effect-typed-agent-programs",
  name: "Effect-Typed Agent Programs",
  domain: 'agent-systems',
  description:
    "An agent system is a program, and its language-model queries, tool calls and human approvals can be typed as effects that a compiler checks, instead of opaque library objects. Etas (arXiv 2607.17780, 2026) is an effect-typed language that makes agents, tools, workflows and behavioral specifications first-class constructs. A handler changes how an operation is interpreted without erasing its effect request, and trace specs constrain permitted effect requests and their order. The compiler discharges satisfied trace specs statically and keeps a residual monitor where dynamic paths remain uncertain. Across compiler fixtures and coding-agent scenarios it enforces callable bounds, effect ordering and handled-request visibility with zero mismatches; agent-specific optimizations reduce execution time by 23.2%, combined token optimization passes reduce input tokens by 67.8% on paired-correct executions across 12 workflows, and five harness evolution iterations raise task accuracy from 69.9% to 78.9%. Distinct from formal agent verification, which machine-checks a workflow and its trajectory with a proof assistant: this places the guarantees in the agent program's own type system. Implication for building agent systems: declare model calls, tool calls and approvals as effects the compiler can see.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-formal-agent-verification",
      description: "Both give static assurance about agent behavior; formal verification machine-checks a workflow and its trajectory, while effect typing builds the permitted-effect guarantees into the language the agent is written in.",
    },
    {
      type: "dependency",
      targetId: "agent-llm-as-code",
      description: "Builds on treating the language model as a callable subroutine inside a program, then gives that call, along with tool calls and approvals, an effect type the compiler tracks.",
    },
    {
      type: "cross-reference",
      targetId: "agent-runtime-skill-spec-enforcement",
      description: "Runtime skill-spec enforcement checks agent behavior against a specification as it executes; trace specs move the satisfied part of that check to compile time and leave a residual monitor for uncertain paths.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
