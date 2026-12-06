/**
 * Composable Latent Operation Interfaces -- ai-computation concept (November-2026 arXiv, Representation Probing wing).
 *
 * Source: arXiv:2611.39310 (2026).
 *
 * @module departments/ai-computation/concepts/composable-latent-operation-interfaces
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 74 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const composableLatentOperationInterfaces: RosettaConcept = {
  id: "ai-computation-composable-latent-operation-interfaces",
  name: "Composable Latent Operation Interfaces",
  domain: 'ai-computation',
  description:
    "Computations a language model has learned can be identified as operations by their causal transformations, not their physical locations, and exchange values through reusable interfaces by which one operation's output becomes another's input. A causal framework (arXiv 2611.39310, 2026) recovers typed program states, discovers state-dependent operations and their interfaces, and tests reuse through predicted intermediate states, causal execution and recompilation. In controlled transformers it discovers ground-truth operation classes and composition laws; in pretrained Qwen, Gemma and Llama models it finds SELECT and LOAD operations connected by a reusable record-reference interface, and native-mediation experiments show the models' own computations use the recovered consumer-interface subspaces. Three operations qualified independently from separate tasks were linked to execute semantically distinct tasks with no target-task fitting, a scoped form of neural programmability; the chain achieves 81% accuracy against a 90% model-native oracle. Distinct from reusable abstract code representations, which covers one representation of a computation shared across surface forms: this adds the interface through which separately found operations pass arguments. Implication for operating LLMs: treat a located computation as incomplete until the interface carrying its output onward is identified and tested.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-reusable-abstract-code-representations",
      description: "Reusable abstract code representations show one computation represented across programming languages and implementation strategies; composable interfaces add how separately identified operations hand values to one another and execute together.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-program-of-layers",
      description: "Program-of-Layers treats whole layers as reusable modules of the forward pass; composable operation interfaces work at a finer grain, on operations identified by causal transformation and the subspaces through which they exchange values.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-feature-use-versus-steering",
      description: "Feature use versus steering warns that steering alone does not show a model uses a feature; the native-mediation experiments here address that by showing the models' own computations use the recovered interface subspaces.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-icl-gated-key-value-lookup",
      description: "The gated key-value lookup is a single composed circuit within one task; composable interfaces generalize the question to how independently qualified operations are linked across tasks with no target-task fitting.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
