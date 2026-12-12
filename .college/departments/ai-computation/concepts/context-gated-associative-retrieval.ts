/**
 * Context-Gated Associative Retrieval -- ai-computation concept (arXiv 18-month scan 2025-2026, Representation Probing wing).
 *
 * Source: arXiv:2605.10970 (2026).
 *
 * @module departments/ai-computation/concepts/context-gated-associative-retrieval
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 85 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const contextGatedAssociativeRetrieval: RosettaConcept = {
  id: "ai-computation-context-gated-associative-retrieval",
  name: "Context-Gated Associative Retrieval",
  domain: 'ai-computation',
  description:
    "Context can act on memory retrieval before and during recall, and not only as part of the query. Most associative-memory models, Hopfield networks and their generalizations among them, treat retrieval as a fixed query-to-memory mapping. A two-stage associative memory architecture (arXiv 2605.10970, 2026) adds a context-gate subcircuit that reshapes the retrieval energy landscape. The results are theoretical, without benchmark figures: context gating increases inter-memory separation while inducing sparsity, translating into exponential improvements in retrieval, and the system admits a unique self-consistent fixed point, driven by both a direct contextual bias and a second-order retrieval-gate feedback loop. A first-order approximation evaluated on Llama-3 confirms that in-context learning acts as context-gated retrieval: context localizes a memory subspace, enabling the zero-shot query to cleanly discriminate. Distinct from the in-context-learning gated key-value lookup, which identifies the component types behind lookup with arbitrary labels: this adds the associative-memory theory in which context itself reshapes the landscape the query retrieves from. Implication for operating LLMs: choose in-context material for the memory subspace it selects, because the context sets which stored associations the query can tell apart.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-icl-gated-key-value-lookup",
      description: "The gated key-value lookup describes in-context learning as an associative lookup built from identifiable component types; context-gated retrieval supplies an associative-memory theory of the gate as a reshaping of the energy landscape.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-contextual-entrainment",
      description: "Contextual entrainment observes that tokens gain probability merely by appearing in context; context gating offers one mechanism for context dependence, in which context localizes the memory subspace that recall draws from.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-short-term-plasticity-trampoline-recall",
      description: "Both make the retrieval energy landscape respond to something beyond the stored memories: there a fast plasticity reacts to recently visited states, here a context gate reshapes the landscape before and during recall.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
