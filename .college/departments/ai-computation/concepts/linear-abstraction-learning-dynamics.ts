/**
 * Linear Abstraction Learning Dynamics -- ai-computation concept (arXiv 18-month scan 3 2025-2026, Representation Probing wing).
 *
 * Source: arXiv:2607.08843 (2026).
 *
 * @module departments/ai-computation/concepts/linear-abstraction-learning-dynamics
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 94 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const linearAbstractionLearningDynamics: RosettaConcept = {
  id: "ai-computation-linear-abstraction-learning-dynamics",
  name: "Linear Abstraction Learning Dynamics",
  domain: 'ai-computation',
  description:
    "The linear concept directions that probing and activation steering rely on are not given; they form during training as concept directions align, a process called abstraction (arXiv 2607.08843, 2026). In a linear network setting the full trajectory of abstraction has exact solutions, revealing three principles: data and target geometry jointly determine abstraction at the end of learning, initialization scale controls the maximum abstraction reached during training, and abstraction improves with network depth. In nonlinear networks ReLU makes abstraction dynamics depend more on input geometry than target geometry, and for a broad class of activation functions abstraction is proved typically weaker in activations than in preactivations, with evidence in Gemma 4 and DINOv3 and an application that improves linear probe generalization in LLMs. Distinct from tensor-product representation unification, which proposes what representations are and derives linear probing from that, this concept explains how linear concept directions form during training and why preactivations typically hold stronger abstraction than activations. Implication for operating LLMs: where a probe or steering vector reads matters, since preactivations typically carry stronger abstraction than activations.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-tensor-product-representation-unification",
      description: "Tensor-product representation unification derives linear probing from a hypothesis about what representations are; abstraction dynamics supplies how such linear concept directions emerge during training and where in a layer they are typically strongest.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-local-linearity-steering",
      description: "Local linearity licenses linear steering in the neighbourhood of a given input at inference time; abstraction dynamics explains how the consistent linear concept directions that steering and probing target come to exist during training.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-feature-use-versus-steering",
      description: "Feature use versus steering warns that reading or pushing a linear direction does not show the model uses it; abstraction dynamics adds that the same concept is typically more linearly abstracted in preactivations than in activations.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
