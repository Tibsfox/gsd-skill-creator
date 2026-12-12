/**
 * Tensor Product Representation Unification -- ai-computation concept (arXiv 18-month scan 2025-2026, Representation Probing wing).
 *
 * Source: arXiv:2608.29034 (2026).
 *
 * @module departments/ai-computation/concepts/tensor-product-representation-unification
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 84 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const tensorProductRepresentationUnification: RosettaConcept = {
  id: "ai-computation-tensor-product-representation-unification",
  name: "Tensor Product Representation Unification",
  domain: 'ai-computation',
  description:
    "Separate interpretability methods can be consequences of one hypothesis about what a model's representations are. Tensor Product Representations (TPRs) give a concrete proposal for how compositional structure could be represented in vector space: as filler-role bindings. A unifying analysis (arXiv 2608.29034, 2026) shows both mathematically and empirically that TPRs can unify several prior methods: additive analogies, linear probing, sparse autoencoders, and activation patching. Mathematically, these methods can all be derived from TPRs. Empirically, the derivations are applied to a range of models, from small toy models to LLMs, to construct instances of each method, and the constructed variants perform comparably to their standard variants; the abstract gives no figures. Distinct from sparse autoencoder disentanglement, which covers one method for pulling apart features packed in superposition: this adds the filler-role binding hypothesis from which that method, linear probes, additive analogies and activation patching all follow. Implication for operating LLMs: when two interpretability methods give different pictures of a model, ask what each assumes about how fillers are bound to roles before treating the results as independent evidence.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "ai-computation-sparse-autoencoder-disentanglement",
      description: "Sparse autoencoders are one of the methods this unification derives from filler-role bindings, so the hypothesis gives the method that separates superposed features into interpretable directions a representational account it can be derived from.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-entity-rebinding-circuit",
      description: "The rebinding circuit describes how a model keeps an entity bound to its current attribute; filler-role binding is a general proposal for how any such binding is represented in vector space.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-function-representation-dissociation",
      description: "That concept warns that similar representations need not mean similar function; a single representational hypothesis from which several methods are derived gives a common basis for comparing what those methods report.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-linear-abstraction-learning-dynamics",
      description: "Tensor product representation unification derives linear probing, additive analogies, sparse autoencoders and activation patching from filler-role bindings, whereas linear abstraction learning dynamics solves exactly how abstraction unfolds in linear networks, shaped by data and target geometry, initialization scale and depth.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
