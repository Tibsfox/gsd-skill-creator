/**
 * Failure History Context Cost -- agent-systems concept (November-2026 arXiv, Agent Memory wing).
 *
 * Source: arXiv:2611.35727 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/failure-history-context-cost
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 248 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const failureHistoryContextCost: RosettaConcept = {
  id: "agent-failure-history-context-cost",
  name: "Failure History Context Cost",
  domain: 'agent-systems',
  description:
    "The text of failed actions and their feedback, once retained in an agent's context, carries a cost to later decisions beyond its token count, so its share of history is a quantity to measure and manage. The Cost of Failure study (arXiv 2611.35727, 2026) defines Error Token Density (ETD) as the fraction of an interaction history occupied by execution-failure content. On natural ALFWorld rollouts from Qwen3-8B, success is 40.1% at zero ETD and 6.7% when ETD is at least 40%, an association. Controlled continuations that fix environment state and remaining action budget separate that association from the effect of the retained content: inserting failure turns lowers success by 1.9-3.8 percentage points more than token-matched neutral insertions, and deleting existing failure turns yields complementary gains. A training method, TFAS, reduces ETD by 26.5-67.7% relative to outcome-only RL. Distinct from load-bearing eviction, which decides what history must be kept at full fidelity: this adds that retained failure turns are a cost in their own right. Implication for building agent systems: monitor failure-content density and treat keeping or deleting failure turns as a context-management decision.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-load-bearing-eviction",
      description: "Load-bearing eviction treats history management as a fidelity problem of what to keep; the failure-history cost adds a class of content whose retention lowers later success more than token-matched neutral content.",
    },
    {
      type: "cross-reference",
      targetId: "agent-context-proprioception",
      description: "Context proprioception addresses accumulated context blocks burying signal in a bloated window; error token density gives one measurable property of those blocks, the share that is execution-failure content.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-contextual-entrainment",
      description: "Contextual entrainment is a model's tendency to assign elevated probability to tokens, and at sentence level to whole statements, simply because they appear in context; the failure-history cost is measured at trajectory level, where retained failure turns lower later task success.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
