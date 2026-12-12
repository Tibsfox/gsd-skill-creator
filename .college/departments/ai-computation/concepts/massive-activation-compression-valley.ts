/**
 * Massive Activation Compression Valley -- ai-computation concept (arXiv 18-month scan 3 2025-2026, Representation Probing wing).
 *
 * Source: arXiv:2510.06477 (2025).
 *
 * @module departments/ai-computation/concepts/massive-activation-compression-valley
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 96 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const massiveActivationCompressionValley: RosettaConcept = {
  id: "ai-computation-massive-activation-compression-valley",
  name: "Massive Activation Compression Valley",
  domain: 'ai-computation',
  description:
    "Attention sinks and compression valleys, two LLM puzzles usually studied in isolation, share one cause: massive activations in the residual stream (arXiv 2510.06477, 2025). Massive activations are proved to necessarily produce representational compression, with bounds on the resulting entropy reduction, and across models of 410M-120B parameters, when the beginning-of-sequence token develops extreme activation norms in the middle layers, compression valleys and attention sinks emerge simultaneously; targeted ablation studies validate the predictions. The unified view motivates the Mix-Compress-Refine theory of information flow: Transformer-based LLMs process tokens by broad mixing in early layers, compressed computation with limited mixing in middle layers, and selective refinement in late layers, helping explain why embedding tasks perform best at intermediate layers while generation tasks benefit from full-depth processing. Distinct from program-of-layers, which treats layers as reusable modules to skip or loop per input, this concept proposes a mechanistic account of what the depth phases do. Implication for operating LLMs: take embeddings from intermediate layers rather than the last, and expect intervening on the beginning-of-sequence token's massive activations to change attention sinks and mid-depth compression together.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-program-of-layers",
      description: "Program-of-layers treats a transformer's layers as reusable modules to skip or loop per input; the Mix-Compress-Refine account assigns early, middle and late layers distinct roles of mixing, compressed computation and refinement.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-attention-readout-gap",
      description: "The attention-readout gap separates where a model attends from what it decides; attention sinks are a separate attention phenomenon, emerging simultaneously with compression valleys when the beginning-of-sequence token develops extreme activation norms.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-embedding-norm-specificity",
      description: "Embedding norm specificity shows that vector magnitude carries information normalization discards; massive activations show extreme norms on one token driving representational compression and attention sinks across the middle layers.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
