/**
 * Geometric-Algebraic Inference Tradeoff -- ai-computation concept (arXiv 18-month scan 3 2025-2026, Representation Probing wing).
 *
 * Source: arXiv:2611.00387 (2026).
 *
 * @module departments/ai-computation/concepts/geometric-algebraic-inference-tradeoff
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 97 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const geometricAlgebraicInferenceTradeoff: RosettaConcept = {
  id: "ai-computation-geometric-algebraic-inference-tradeoff",
  name: "Geometric-Algebraic Inference Tradeoff",
  domain: 'ai-computation',
  description:
    "Inference from limited data can run on two strategies with opposite costs. Geometric inference gradually shapes representational geometry to reflect relational structure, making subsequent inference cheap; algebraic inference flexibly attends to and reasons over novel relations given in context, but costs additional computation at inference time. This framework (arXiv 2611.00387, 2026) predicts geometric dominance for familiar relations and algebraic inference for de novo inferences drawn in context, with opposing signatures in transitive inference demonstrated in humans, neural networks trained from scratch and LLMs. Causal interventions in the networks tie the strategies to representational geometry and selective attention mechanisms respectively, and the framework unifies content effects in human and LLM reasoning with data-distribution effects in machine learning. Distinct from ICL gated key-value lookup, which gives the circuit for in-context lookup, this concept names the trade-off between inference from learned geometry and attention over in-context relations, with signatures showing which is in use. Implication for operating LLMs: a model can succeed on familiar relations yet need costlier in-context reasoning when the same task uses novel relations, so test reasoning on both.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-icl-gated-key-value-lookup",
      description: "ICL gated key-value lookup gives a circuit for attention-based in-context lookup; the geometric-algebraic tradeoff places that algebraic route opposite inference read from learned geometry, with signatures showing which one runs.",
    },
    {
      type: "analogy",
      targetId: "agent-in-weight-skill",
      description: "In-weight skills move reusable procedures from context into parameters to save per-step tokens; geometric inference is the same move inside a network, where learned representational geometry makes later inference cheap.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-narrative-framing-priors",
      description: "Narrative framing priors show task content shifting LLM behaviour independently of decision structure; the geometric-algebraic framework claims to unify such content effects in human and LLM reasoning with data-distribution effects in machine learning.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
