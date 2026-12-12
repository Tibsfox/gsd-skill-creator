/**
 * Executable World Model Induction -- agent-systems concept (September-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2609.39140 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/executable-world-model-induction
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 204 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const executableWorldModelInduction: RosettaConcept = {
  id: "agent-executable-world-model-induction",
  name: "Executable World Model Induction",
  domain: 'agent-systems',
  description:
    "An agent's understanding of an unknown environment can be held as executable programs instead of prose notes, which may not give a compact, explicit account of how the environment works. Schema (arXiv 2609.39140, 2026) is an agent harness that organizes learning and action through interactive program induction. The agent decides what to investigate and how to act and expresses its evolving understanding as programs in a persistent workspace, with interfaces for checking those programs against the interaction history, planning within them, and executing plans under step-by-step verification. Schema raises ARC-AGI-3 RHAE from 58.7% to 99.2% with the same base model, solves 100% of the public DiG-bench games, and reaches the median performance of the top-50 human players on MazeBench. Distinct from programmatic memory query, where the agent's code computes over a complete structured log: here the code is itself a predictive model of the environment, checked against that history and used to plan. Implication for building agent systems: have the agent write what it learns as code that is run against the recorded history, and verify plan execution step by step.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-programmatic-memory-query",
      description: "Checking induced programs against the interaction history presupposes a recorded history, like the complete structured log programmatic memory query keeps; program induction adds that the code is itself a predictive model of the environment.",
    },
    {
      type: "cross-reference",
      targetId: "agent-epistemic-working-memory",
      description: "Both make the agent's investigative state an explicit structure it maintains and acts on; here that structure is runnable code checked against history, not a record of confirmed and suspected items.",
    },
    {
      type: "analogy",
      targetId: "log-scientific-reasoning",
      description: "The hypothetico-deductive cycle of observing, forming a hypothesis and testing it has the same shape: an induced program is the hypothesis and the interaction history is the test.",
    },
    {
      type: "cross-reference",
      targetId: "agent-product-level-world-model",
      description: "Executable world-model induction is an agent harness verifying plan execution step by step within a persistent program workspace, whereas the product-level world model is internalized during training, with PreVision writing verified product forecasts into the agent's reasoning at key decision points.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
