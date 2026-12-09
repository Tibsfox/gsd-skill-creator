/**
 * Spurious Forgetting -- ai-computation concept (memory-2025-2026, Representation Probing wing).
 *
 * Source: arXiv:2610.08718 (2026).
 *
 * @module departments/ai-computation/concepts/spurious-forgetting
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 81 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const spuriousForgetting: RosettaConcept = {
  id: "ai-computation-spurious-forgetting",
  name: "Spurious Forgetting",
  domain: 'ai-computation',
  description:
    "Forgetting during finetuning is two processes: a shared, reversible loss of access to old knowledge and a slow erosion of individual facts, and only the erosion is catastrophic. In a study of spurious forgetting (arXiv 2610.08718, 2026), finetuning on new facts can make old-fact recall collapse, recover as training continues on new facts alone, and only then erode for good. A minimal associative memory reproduces these dynamics from three ingredients: shared-structure keys, concentrated new values and network normalization. Finetuning moves all old representations along a common direction, hiding the old facts while preserving their relative geometry; normalization withdraws this shift once the new facts are learned, whereas fact-specific changes accumulate. Subtracting the common shift eliminates the collapse in a Transformer trained on synthetic data, and removing a single direction from each weight update restores old facts in a pretrained language model. Distinct from unlearning suppression reversal, which shows deliberate unlearning only suppresses knowledge, this concept splits ordinary finetuning loss into a reversible shift and permanent erosion. Implication for operating LLMs: before concluding finetuning destroyed knowledge, test whether recall returns with further training or with the common update direction removed.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-unlearning-suppression-reversal",
      description: "Both find that knowledge which seems gone can remain stored and be recovered; suppression reversal concerns deliberate unlearning, spurious forgetting concerns finetuning on new facts.",
    },
    {
      type: "cross-reference",
      targetId: "agent-experience-internalization-collapse",
      description: "Repeatedly finetuning experience into weights can collapse performance; spurious forgetting separates which part of such loss is a reversible common shift and which is permanent erosion.",
    },
    {
      type: "analogy",
      targetId: "agent-semantic-interference-collapse",
      description: "Both trace loss of old facts to keys with shared structure in associative memory: semantic interference makes it permanent collapse, while a common finetuning shift can be withdrawn.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
