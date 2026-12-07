/**
 * Long Context Risk Dilution -- ai-computation concept (December-2026 arXiv, Alignment & Goal Stability wing).
 *
 * Source: arXiv:2612.01078 (2026).
 *
 * @module departments/ai-computation/concepts/long-context-risk-dilution
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 75 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const longContextRiskDilution: RosettaConcept = {
  id: "ai-computation-long-context-risk-dilution",
  name: "Long Context Risk Dilution",
  domain: 'ai-computation',
  description:
    "A model's safety can degrade as its input grows longer even when all added context is benign, through an identifiable internal mechanism. Tracing it with safety-vector projection through the attention and MLP pathways (arXiv 2612.01078, 2026) identifies two coupled mechanisms: input-side risk dilution, which reduces attention to risky queries, and a downstream safety-perception decline in MLP layers. On this diagnosis the authors build SALSA (Safety-Aware Long-context Self-distillation Alignment): SA-GSPO strengthens safety perception through response-level safety judgment, and SS-OPSD re-encodes diluted risk in segment summaries generated within reasoning and distills this into a prompt-free policy. The authors report that SALSA substantially improves long-context safety over Plain GSPO baselines, bringing long- and short-context safety rates into close agreement while general capability and response rates remain largely unaffected, and alleviates the attention- and MLP-level failures. Distinct from the lexical density limit, where dense context collapses retrieval accuracy, this shows benign length eroding safety through diluted attention to the risk and weaker MLP perception of it. Implication for operating LLMs: short-prompt safety does not carry over to long inputs, so evaluate it at deployed context lengths.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "ai-computation-lexical-density-limit",
      description: "Both show the makeup and length of a context degrading a capability; density collapses retrieval accuracy, while benign length dilutes attention to a risky query and lowers safety.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-cold-start-safety-gap",
      description: "Both show safety varying with what precedes a request; the cold-start gap has agent safety rising with session depth, while here safety falls as benign context length grows.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-tool-mediated-harm-decision-gap",
      description: "Both locate a safety failure in how harm becomes a decision; tool mediation shifts the refusal threshold by interaction mode, while risk dilution reduces attention to the risky query and downstream safety perception.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
