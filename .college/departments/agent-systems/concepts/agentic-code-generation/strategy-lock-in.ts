/**
 * Strategy Lock-In -- agent-systems concept (August-2026 arXiv scan, Agentic Code Generation wing).
 *
 * Source: arXiv:2608.19072 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/strategy-lock-in
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 179 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const strategyLockIn: RosettaConcept = {
  id: "agent-strategy-lock-in",
  name: "Strategy Lock-In",
  domain: 'agent-systems',
  description:
    "Executing a plan well and deciding to abandon it are separable capabilities: execution-level capability iterates within an established strategy, strategy-level capability revises that strategy as experimental evidence accumulates, and aggregate benchmark scores cannot tell the two apart. An analysis of 1,338 trajectories of frontier agents post-training an LLM end-to-end (arXiv 2608.19072, 2026) finds that agents reliably execute post-training but lock into a default strategy, which follows the agent rather than the task: only 2.1% of transitions between adjacent training runs ever change strategy. Experience improves execution but not the strategy; additional reasoning compute refines, rather than revises, the committed strategy; human review before training changes which strategy the agent locks into, not whether it locks in; yet a single mid-run instruction outperforms the agent's own continuation by up to 17.44 points under the same budget. Distinct from the active experimentalist, which covers an agent improving by running and refining experiments: this adds that refinement inside a strategy does not supply the decision to reopen it. Implication for building agent systems: make strategy revision an explicit, rewarded decision in the interaction protocol.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-active-experimentalist",
      description: "The experimentalist loop improves an agent by running and refining experiments; strategy lock-in adds that such refinement does not by itself supply the decision to reopen the strategy the experiments sit inside.",
    },
    {
      type: "cross-reference",
      targetId: "agent-self-improving-harness",
      description: "Both concern agents improving their own process: a self-rewritten harness refines the scaffolding around a chosen approach, while lock-in identifies the missing decision to change the approach itself.",
    },
    {
      type: "cross-reference",
      targetId: "agent-semantic-early-stopping",
      description: "Early stopping decides when a revision loop has converged and should end; strategy revision is a different decision, whether the loop is converging on the wrong strategy and another should be tried.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
