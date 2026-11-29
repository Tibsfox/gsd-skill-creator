/**
 * LLM Call-Site Contract -- agent-systems concept (October-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2610.24545 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/llm-call-site-contract
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 225 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const llmCallSiteContract: RosettaConcept = {
  id: "agent-llm-call-site-contract",
  name: "LLM Call-Site Contract",
  domain: 'agent-systems',
  description:
    "Where a program replaces part of its logic with an LLM call, the guarantee that logic provided must come from the program around the call site, as a contract of pre-conditions, prompt constraints and post-conditions. An empirical study (arXiv 2610.24545, 2026) of 496 LLM call sites in 40 open-source agentic systems derives an expected contract per call site without access to its code and compares it with the contract the code implements. Of LLM outputs, 48% reach control flow or execution; 67% of the constraints in the prompt are only requested from the model. Although 82% of call sites are checked before and after the call, 63% of the expected constraints are unmet and only 5.3% of call sites satisfy their whole contract; a small code fix enforcing the expected constraint stops all 38 gap mechanisms that trigger at runtime. Distinct from LLM-as-code, which gives control flow to a deterministic program around model calls: this adds a contract per call site and measures how far existing checks fall short. Implication for building agent systems: the presence of checks says little about their adequacy; enforce each expected constraint in code.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-llm-as-code",
      description: "LLM-as-code has a deterministic program own the looping, branching and sequencing around model calls; the call-site contract states what that program must guarantee at each individual call.",
    },
    {
      type: "cross-reference",
      targetId: "agent-effect-typed-agent-programs",
      description: "Effect-typed agent programs have a compiler check language-model queries, tool calls and human approvals as typed effects; call-site contracts audit the guarantees around model calls in existing code.",
    },
    {
      type: "analogy",
      targetId: "agent-task-state-enforcement-ladder",
      description: "The enforcement ladder treats how strongly task state reaches an agent as distinct rungs; the call-site study measures a similar distinction for constraints, finding 67% of those in the prompt only requested from the model.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
