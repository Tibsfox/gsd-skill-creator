/**
 * Adversarial Parameter Decomposition -- ai-computation concept (Q4-2026 arXiv picks scan, Representation Probing wing).
 *
 * Source: arXiv:2610.20748 (2026).
 *
 * @module departments/ai-computation/concepts/adversarial-parameter-decomposition
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 79 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const adversarialParameterDecomposition: RosettaConcept = {
  id: "ai-computation-adversarial-parameter-decomposition",
  name: "Adversarial Parameter Decomposition",
  domain: 'ai-computation',
  description:
    "How a network computes can be studied in its parameters by splitting the weights into simple subcomponents of which only a few are needed on any input. adVersarial Parameter Decomposition, VPD (arXiv 2610.20748, 2026), decomposes a language model's parameters into subcomponents that each implement only a small part of the learned algorithm, with only a small fraction needed to account for behavior on any input. Faithfulness is optimized adversarially: the decomposition is trained to preserve input-output behavior even when many subcomponents are ablated, including ablations selected to destroy that behavior. This favors short, mechanistically faithful descriptions that should aggregate into more global accounts of the learned algorithm, and studying sequences of interactions between subcomponents on particular inputs enables a new kind of circuit analysis. The abstract reports no quantitative results. Distinct from sparse autoencoder disentanglement, which decomposes activation or embedding features into sparse latents, this concept decomposes the parameters themselves and tests faithfulness under adversarial ablation. Implication for operating LLMs: trust a mechanistic explanation more when it survives ablations chosen to break it.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-sparse-autoencoder-disentanglement",
      description: "Sparse autoencoders disentangle superposed embedding features into sparse latents; adversarial parameter decomposition moves the same sparsity idea from activations to the weights that compute on them.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-distributed-attribute-retrieval",
      description: "Distributed attribute retrieval questions the assumption that a fact lives in one localizable circuit; parameter decomposition offers a way to trace computation through many small subcomponents and their interactions.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-feature-use-versus-steering",
      description: "Feature use versus steering warns that pushing a feature outside its natural range shows control rather than use; adversarial ablation instead tests faithfulness by checking that behavior survives removals chosen to destroy it.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-patterning-data-susceptibility-inversion",
      description: "Adversarial parameter decomposition enables circuit analysis of a learned algorithm through interactions between weight subcomponents; patterning by susceptibility inversion instead acts on training, re-weighting data to accelerate or delay a circuit's formation or to select which algorithm the model learns.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-weight-sparse-interpretable-circuits",
      description: "Adversarial parameter decomposition trains its decomposition to preserve behavior even under ablations selected to destroy it, whereas the weight-sparse interpretable circuits approach trains and prunes sparse transformers, trades capability for interpretability, and has only preliminary results toward explaining existing dense models.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
