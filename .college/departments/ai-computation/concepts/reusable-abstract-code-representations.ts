/**
 * Reusable Abstract Code Representations -- ai-computation concept (October-2026 arXiv, Representation Probing wing).
 *
 * Source: arXiv:2610.19238 (2026).
 *
 * @module departments/ai-computation/concepts/reusable-abstract-code-representations
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 70 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const reusableAbstractCodeRepresentations: RosettaConcept = {
  id: "ai-computation-reusable-abstract-code-representations",
  name: "Reusable Abstract Code Representations",
  domain: 'ai-computation',
  description:
    "A computation that can be expressed in different programming languages and implementation strategies need not be represented once per surface form: when a model generates code, its activations can hold a shared abstract representation of it. The study (arXiv 2610.19238, 2026) reports that these representations emerge in the middle layers and are reusable across programming languages. Fine-tuning on examples of arbitrarily defined functions in one programming language transfers to other languages, which is consistent with, not proof of, reuse of abstract features of code generation; transformers trained on synthetic data with shared, composable structure learn representations that reuse the parts across contexts. With activation steering, function, programming language and implementation strategy can be manipulated independently and language and function interventions composed, which shows the variables are controllable, not that the model uses them. Distinct from task-specific knowledge localization, which finds the same fact re-encoded per task instead of stored once: this is the reuse side, one representation shared across programming languages. Implication for operating LLMs: a fine-tune in one programming language may carry over to others, so evaluate it in the other languages too.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-task-specific-knowledge-localization",
      description: "Task-specific localization is the fragmentation side, the same fact re-encoded per task instead of stored once; this is the reuse side, a mid-layer representation of a computation shared across programming languages.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-feature-use-versus-steering",
      description: "The independent steering of function, language and implementation strategy, with language and function interventions composed, counts as controllability under this contract; it does not by itself show that the model uses those variables.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-default-persona-finetuning-generalization",
      description: "Both account for fine-tuning transfer by a shared internal structure: a default persona shared across prompt contexts there, an abstract representation of a computation shared across programming languages here.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-composable-latent-operation-interfaces",
      description: "Reusable abstract code representations show by steering that function, language and implementation strategy are controllable variables, not that the model uses them; composable latent operation interfaces add native-mediation experiments in which the models' own computations use the recovered interface subspaces.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
