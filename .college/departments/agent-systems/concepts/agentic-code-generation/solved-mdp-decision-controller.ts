/**
 * Solved MDP Decision Controller -- agent-systems concept (October-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2610.24871 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/solved-mdp-decision-controller
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 227 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const solvedMdpDecisionController: RosettaConcept = {
  id: "agent-solved-mdp-decision-controller",
  name: "Solved MDP Decision Controller",
  domain: 'agent-systems',
  description:
    "Separated from generation, the decision space of a bounded agent workflow starts approaching saturation, so its decisions can be solved once as an optimization problem and reused, not re-derived every turn. Discretize, Then Decide (arXiv 2610.24871, 2026) reads logs or agent runs into discrete states, estimates outcome probabilities and move costs until no new states appear, solves the resulting Markov decision process, and runs the solution as a controller sending moves whose content is fixed in the state and returning unseen states to the LLM, making it a Bellman language model (BLM). On tau2-bench telecom the controller with no model solves 79% of tasks; as a BLM, Qwen3.8-27B goes from 29% to 96% with 93% fewer model calls, and Claude Opus 5.5 cuts model calls and cost per task by about 98%. Where the hard part is writing content, a BLM helps little. Distinct from guarded behavior compilation, which runs witnessed-deterministic spans at parity behind a calibrated guard: here the moves are solved from an estimated decision process. Implication for building agent systems: test whether a workflow's decision states saturate before paying a model to re-derive them.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-guarded-behavior-compilation-deopt",
      description: "Shares the shape of compiling observed agent behavior into a cheap path with the model as fallback, but solves an estimated decision process, so its fixed moves are optimized instead of replayed at parity.",
    },
    {
      type: "analogy",
      targetId: "agent-trace-corpus-behavior-automaton",
      description: "Both collapse many agent runs into one discrete state structure; the automaton serves next-step prediction across a trace corpus, while the solved controller attaches outcome probabilities and move costs to states and acts on them.",
    },
    {
      type: "analogy",
      targetId: "agent-critique-and-route",
      description: "Both pose agent control as a Markov decision process; critique-and-route decides at each step from the current draft, while this solves the process once over discretized conversation states and reuses the solution.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
