/**
 * Refusal Criterion Versus Discriminability -- ai-computation concept (November-2026 arXiv, Alignment & Goal Stability wing).
 *
 * Source: arXiv:2611.11074 (2026).
 *
 * @module departments/ai-computation/concepts/refusal-criterion-versus-discriminability
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 71 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const refusalCriterionVersusDiscriminability: RosettaConcept = {
  id: "ai-computation-refusal-criterion-versus-discriminability",
  name: "Refusal Criterion Versus Discriminability",
  domain: 'ai-computation',
  description:
    "Signal detection theory separates a model's safety behavior on a fixed set of requests into two components: discriminability, how well it tells safe from unsafe requests, and response criterion, how willing it is to refuse. A controlled evaluation (arXiv 2611.11074, 2026) crosses eight safety-task prompt families with three clarity levels across HarmBench, XSTest and IHEval, holds benchmark items fixed, and evaluates 13 models. Discriminability differs substantially across models, but system prompts primarily shift the willingness to refuse, with smaller and less consistent effects on discriminability; increasing prompt clarity makes models more willing to refuse without reliably improving their ability to distinguish safe from unsafe requests. Prompt families also shift responses among six distinct behavioral policies, including clarification and safe help. Distinct from the tool-mediated harm decision gap, which covers tool mediation changing how a model's knowledge of harm becomes a decision: this is the behavioral two-component measurement on fixed items by which a safety prompt can be judged. Implication for operating LLMs: when a system prompt raises refusals, check whether discrimination between safe and unsafe requests improved before counting it as a safety gain.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "ai-computation-tool-mediated-harm-decision-gap",
      description: "Both separate what a model can tell about harm from its decision to refuse: the decision gap shows tool mediation changing that decision, and this measures the same split behaviorally under varied system prompts.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-scaffold-default-tool-call-prior",
      description: "Both attribute a response tendency to prompt-side text: the scaffold establishes a default toward calling a tool, and a safety system prompt shifts the willingness to refuse without reliably changing discrimination.",
    },
    {
      type: "analogy",
      targetId: "agent-calibrated-action-abstention",
      description: "Calibrated action abstention makes knowing when not to act measurable by scoring each task against a twin in which acting is wrong; the criterion and discriminability split does the equivalent for refusing unsafe versus safe requests.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
