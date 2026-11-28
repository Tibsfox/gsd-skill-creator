/**
 * Task State Enforcement Ladder -- agent-systems concept (September-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2609.25686 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/task-state-enforcement-ladder
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 203 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const taskStateEnforcementLadder: RosettaConcept = {
  id: "agent-task-state-enforcement-ladder",
  name: "Task State Enforcement Ladder",
  domain: 'agent-systems',
  description:
    "How strongly task state reaches an agent is a design variable with distinct rungs: a raw transcript, an exact checklist, per-turn directives from a state machine compiled from the brief, or an enforcement gate that refuses state-violating actions. A controlled comparison (arXiv 2609.25686, 2026) reports four findings that hold without per-turn reasoning: displaying accurate state is unreliable, an unverified ledger the agent writes itself beats an accurate checklist it is shown, directives help in proportion to the model's obedience, and enforcement needs no obedience but is bounded by the correctness of its state and its request-to-step matcher. A gate compiled from τ²-bench's airline policy raises a 235B agent's pass^1 from 0.39 to 0.54 but changes nothing for a 35B agent that rarely violates the policy; on PM-Bench, enforcing the matcher's judgement drops a 35B agent below its raw transcript. Distinct from compiled correction enforcement, which compiles corrections into completion gates: the ladder compares the rungs and states when enforcement hurts. Implication for building agent systems: enforce task state where failures are state-decidable and frequent, and not where the gate's judgement is wrong.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-compiled-correction-enforcement",
      description: "Compiled correction enforcement turns corrections into gates an agent must pass before marking a task complete; the ladder's top rung is a gate that refuses state-violating actions, and the ladder measures when enforcing beats showing or directing.",
    },
    {
      type: "cross-reference",
      targetId: "agent-context-resident-state",
      description: "Context-resident state says an agent's plan lives in context text, not in carried hidden state; the ladder's text rungs measure how unreliably state held that way governs the agent's actions.",
    },
    {
      type: "analogy",
      targetId: "agent-cue-anchored-memory-delivery",
      description: "Cue-anchored delivery makes the same move for memory, preferring channels the agent never has to think about; the ladder ranks the equivalent channels for task state from display to enforcement.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
