/**
 * Condition-Before-Context Ordering -- ai-computation concept (September-2026 arXiv, Retrieval-Augmented Generation wing).
 *
 * Source: arXiv:2609.02702 (2026).
 *
 * @module departments/ai-computation/concepts/condition-before-context-ordering
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 66 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const conditionBeforeContextOrdering: RosettaConcept = {
  id: "ai-computation-condition-before-context-ordering",
  name: "Condition-Before-Context Ordering",
  domain: 'ai-computation',
  description:
    "For a causal processor, the order of condition and context matters: for conditional state update tasks, providing the condition first can require exponentially less memory in the worst case than providing it last. Long-context reasoning in a causal transformer may depend on task state discovered only later. Trace as State (arXiv 2609.02702, 2026) uses collected reasoning traces as a textual proxy for that state and places them before the long-context block on a fresh pass. Against Trace Append, a matched control that puts the same proxy after the context, it wins in 26 of 27 reported combinations of model, task and metric across three models and three long-context datasets; on GraphWalks Parents, exact match for DeepSeek V4 Pro Preview rises from 29.2% on the initial pass and 43.0% with Trace Append to 81.8%, and for GLM-5.2 from 66.4% and 83.2% to 100.0%. Distinct from context-resident state, which shows an agent's early plan does not become persistent hidden state: this adds where such state must sit. Implication for operating LLMs: on a retry, place first-pass findings ahead of the long context, not after it.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-context-resident-state",
      description: "Context-resident state establishes that an agent's plan is not carried as persistent hidden state; the ordering principle builds on it by fixing where written state should sit relative to the long context it conditions.",
    },
    {
      type: "cross-reference",
      targetId: "agent-cache-preserving-context-edit",
      description: "Placing derived state ahead of the long context rewrites the prompt prefix, in tension with constraining context mutations so the prompt cache survives; the reasoning gain is traded against cache reuse.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-serialization-attention-decay",
      description: "Both make token order a computational variable for long inputs: serialization decay concerns how a structured input is flattened into a sequence, this concerns whether task state precedes or follows the context.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
