/**
 * Sparse Autoencoder Disentanglement concept -- dictionary learning over embedding superposition.
 *
 * A top-k sparse autoencoder decomposes superposed dense-embedding features into
 * human-interpretable semantic, syntactic, and pragmatic concepts; clamping an
 * individual latent feature then steers and re-ranks retrieval (arXiv 2607.00023).
 *
 * @module departments/ai-computation/concepts/sparse-autoencoder-disentanglement
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

// theta ~8*2pi/23, radius ~0.84 (mechanistic interpretability, abstract)
const theta = 8 * 2 * Math.PI / 23;
const radius = 0.84;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const sparseAutoencoderDisentanglement: RosettaConcept = {
  id: 'ai-computation-sparse-autoencoder-disentanglement',
  name: 'Sparse Autoencoder Disentanglement',
  domain: 'ai-computation',
  description: 'Dense sentence embeddings pack many features into few dimensions by superposition, so no ' +
    'single axis is interpretable — the entanglement that makes retrieval-augmented generation opaque and ' +
    'hard to control. A top-k sparse autoencoder (SAE) attacks this by learning an overcomplete dictionary ' +
    '(far more latent units than input dimensions), trained to reconstruct the embedding while a top-k ' +
    'constraint keeps only the k largest latent activations nonzero on each input. That ' +
    'reconstruction-versus-sparsity trade-off forces every latent to activate rarely and to align with a ' +
    'single human-readable concept; applied to a sentence transformer such as E5, the recovered latents ' +
    'sort into semantic, syntactic, and pragmatic categories (arXiv 2607.00023, 2026). Because each concept ' +
    'is now a named, sparse direction, clamping one latent to a fixed value is a precise, backbone-frozen ' +
    'intervention: it re-ranks retrieval results along that single interpretable axis — e.g. forcing a ' +
    'pragmatic constraint up or down to match user intent — rather than applying an opaque, entangled ' +
    'embedding shift, and it needs no retraining of the underlying model.',
  panels: new Map(),
  relationships: [
    {
      type: 'cross-reference',
      targetId: 'ai-computation-local-linearity-steering',
      description: 'The SAE latents are steerable directions; clamping a single interpretable feature is a local-linearity steering intervention with a named, sparse target',
    },
    {
      type: 'cross-reference',
      targetId: 'ai-computation-semantic-channel',
      description: 'Disentanglement splits the semantic channel into separable semantic/syntactic/pragmatic sub-features rather than one entangled bundle',
    },
    {
      type: 'cross-reference',
      targetId: 'ai-computation-attention-readout-gap',
      description: 'Both are mechanistic-interpretability probes: the readout gap localizes a decision fault, sparse-autoencoder disentanglement localizes and names the feature directions themselves',
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-task-specific-knowledge-localization",
      description: "Both concern locating and naming feature directions in activation space: SAE disentanglement factors activations into monosemantic directions, while task-specific knowledge localization identifies where a capability lives in that same space. The SAE basis gives the coordinate system in which localization is expressed.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-unlearning-suppression-reversal",
      description: "Unlearning-suppression-reversal shows that suppressing a feature direction rather than removing it leaves the knowledge recoverable — a direct consequence of how cleanly (or not) SAE disentanglement isolates that direction. Poorly disentangled directions make suppression leaky and reversible.",
    },
    {
      type: 'cross-reference',
      targetId: 'ai-computation-adversarial-parameter-decomposition',
      description: 'A top-k sparse autoencoder factors superposed embedding features into rarely active, human-readable latents that can be clamped to steer retrieval; adversarial parameter decomposition splits a language model\'s weights into simple subcomponents and tests faithfulness under ablations selected to destroy behavior.',
    },
    {
      type: 'cross-reference',
      targetId: 'ai-computation-tensor-product-representation-unification',
      description: 'Sparse autoencoder disentanglement trains an overcomplete dictionary under a top-k constraint to recover human-readable latents; the tensor product representation unification constructs its own sparse autoencoder variants in models from small toy models to LLMs and finds they perform comparably to standard ones.',
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
