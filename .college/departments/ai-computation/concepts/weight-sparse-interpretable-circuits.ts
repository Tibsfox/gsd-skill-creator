/**
 * Weight-Sparse Interpretable Circuits -- ai-computation concept (arXiv 18-month scan 3 2025-2026, Representation Probing wing).
 *
 * Source: arXiv:2511.13653 (2025).
 *
 * @module departments/ai-computation/concepts/weight-sparse-interpretable-circuits
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 93 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const weightSparseInterpretableCircuits: RosettaConcept = {
  id: "ai-computation-weight-sparse-interpretable-circuits",
  name: "Weight-Sparse Interpretable Circuits",
  domain: 'ai-computation',
  description:
    "Interpretability can be built into a language model during training: constraining most weights to zero, so each neuron has only a few connections, makes a task's circuit small enough to read. Gao et al. (arXiv 2511.13653, 2025) train such weight-sparse transformers and prune them to isolate the part responsible for each of several hand-crafted tasks. The circuits often contain neurons and residual channels that correspond to natural concepts, joined by a small number of straightforwardly interpretable connections. Making weights sparser trades off capability for interpretability, while scaling model size improves the capability-interpretability frontier; scaling sparse models beyond tens of millions of nonzero parameters while preserving interpretability remains a challenge. Preliminary results suggest the method can also be adapted to explain existing dense models. Distinct from adversarial parameter decomposition, which splits an already-trained dense model's weights into simple subcomponents after the fact, weight-sparse training builds the sparsity in from the start, so circuits can be read directly. Implication for operating LLMs: readable circuits cost capability and are hard to keep at larger scale, so the approach suits small components that must be auditable.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-adversarial-parameter-decomposition",
      description: "Parameter decomposition splits a trained dense model's weights into simple subcomponents after training; weight-sparse training imposes sparsity from the start, so pruned task circuits can be read directly without post-hoc decomposition.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-sparse-autoencoder-disentanglement",
      description: "Sparse autoencoders recover interpretable axes from superposed dense embeddings after the fact; weight-sparse transformers pursue the same readability by restricting connectivity during training, at an explicit capability cost.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-patterning-data-susceptibility-inversion",
      description: "Patterning intervenes in training data to obtain a desired generalization instead of reverse-engineering a finished network; weight-sparse training likewise intervenes during training, on connectivity, so the resulting circuits are readable.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
