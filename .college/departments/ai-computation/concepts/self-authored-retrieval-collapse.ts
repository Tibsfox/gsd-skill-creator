/**
 * Self-Authored Retrieval Collapse -- ai-computation concept (August-2026 arXiv scan, Retrieval-Augmented Generation wing).
 *
 * Source: arXiv:2608.22118 (2026).
 *
 * @module departments/ai-computation/concepts/self-authored-retrieval-collapse
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 64 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const selfAuthoredRetrievalCollapse: RosettaConcept = {
  id: "ai-computation-self-authored-retrieval-collapse",
  name: "Self-Authored Retrieval Collapse",
  domain: 'ai-computation',
  description:
    "An LLM-based system that retrieves references it authored itself can enter a self-reinforcing feedback loop in which its responses collapse. This is the retrieval counterpart of model collapse, in which an LLM recursively trained on its own output gives less diverse responses. RAG collapse (arXiv 2608.22118, 2026) is demonstrated in three types of simulations of AI systems retrieving references they generated, using three model families and 1,019 information-seeking prompts, totaling 1,528 simulations and over one million LLM API calls; 79.6% (1,216/1,528) of simulations end in collapse. Even a single self-authored reference can trigger collapse because the LLM disproportionately cites its own content, and this self-bias persists even after controlling for reference quality. Distinct from recursive self-gate collapse, a training-time loop in which a model fine-tuned on its own gated generations collapses: self-authored retrieval collapse adds a loop that runs through a search tool instead of training and can start from one retrieved document. Implication for operating LLMs: record authorship on whatever a system writes to a store it later searches, and down-weight self-authored references at retrieval.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "ai-computation-recursive-self-gate-collapse",
      description: "The same self-reinforcing loop in a different place: self-gate collapse arises when a code LLM is fine-tuned on its own generations, this collapse when a system retrieves and cites its own earlier outputs.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-self-recognition-signatures",
      description: "Self-recognition signatures show that models embed signals letting them recognize their own outputs, one candidate mechanism for why an LLM disproportionately cites references it authored.",
    },
    {
      type: "analogy",
      targetId: "agent-skill-lineage-contamination",
      description: "In both, a system's own earlier output re-enters its context as reference material and degrades what it produces next, there through distilling skills from defective skills and here through retrieval.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
