/**
 * ICL Gated Key-Value Lookup -- ai-computation concept (November-2026 arXiv, Representation Probing wing).
 *
 * Source: arXiv:2611.05344 (2026).
 *
 * @module departments/ai-computation/concepts/icl-gated-key-value-lookup
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 72 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const iclGatedKeyValueLookup: RosettaConcept = {
  id: "ai-computation-icl-gated-key-value-lookup",
  name: "ICL Gated Key-Value Lookup",
  domain: 'ai-computation',
  description:
    "In-context learning with arbitrary labels is a gated associative lookup built from a few identifiable component types. In few-shot sentence classification in three 3-4B-parameter transformers (arXiv 2611.05344, 2026), each label token's residual stream encodes the label's identity, and middle-layer attention heads write into it the class of the preceding demonstration as its key. Upper-layer heads match the query's class against the stored keys and copy out the matching labels. An early-layer signal encoding whether any label has repeated gates this readout, and a separate set of heads suppresses the most recently seen label. Each step is established causally by activation patching, head ablations and steering; the computation is conserved across the three models, and the same parts, with a causal gate, appear from 0.6B to 8B in one family and survive instruction tuning. Distinct from the entity rebinding circuit, which covers keeping an entity bound to its current attribute as state changes: this is the composed circuit from demonstrations to prediction. Implication for operating LLMs: with arbitrary labels the readout needs a repeated label in the demonstrations, and the most recently seen label is suppressed.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "ai-computation-entity-rebinding-circuit",
      description: "Both are causally established circuits that bind one item to another in context: rebinding ties an entity to its current attribute, while this lookup ties each label token to the class of its demonstration.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-categorical-prior-lock-in",
      description: "Categorical prior lock-in is a structural failure in which in-context learning cannot update a model's prior; the gated lookup describes the mechanism by which in-context learning does acquire an arbitrary label mapping.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-contextual-entrainment",
      description: "Contextual entrainment raises the probability of tokens merely because they appear in context; the lookup circuit contains an opposing component, heads that suppress the most recently seen label.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-composable-latent-operation-interfaces",
      description: "The gated lookup is one composed circuit traced within a single task; composable latent operation interfaces address how separately identified operations pass values to one another and can be linked across tasks.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-context-gated-associative-retrieval",
      description: "The gated key-value lookup establishes its circuit causally with activation patching, head ablations and steering; context-gated associative retrieval is a theory whose first-order approximation on Llama-3 confirms in-context learning acts as gated retrieval, with context localizing a memory subspace.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-geometric-algebraic-inference-tradeoff",
      description: "The gated lookup is a causally established in-context circuit conserved across three transformers and surviving instruction tuning, whereas the geometric-algebraic inference tradeoff reports opposing transitive-inference signatures for familiar and novel relations in humans, networks trained from scratch and LLMs.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
