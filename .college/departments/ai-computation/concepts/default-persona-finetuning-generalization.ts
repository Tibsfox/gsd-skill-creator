/**
 * Default Persona Finetuning Generalization -- ai-computation concept (October-2026 arXiv, Alignment & Goal Stability wing).
 *
 * Source: arXiv:2610.09384 (2026).
 *
 * @module departments/ai-computation/concepts/default-persona-finetuning-generalization
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 67 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const defaultPersonaFinetuningGeneralization: RosettaConcept = {
  id: "ai-computation-default-persona-finetuning-generalization",
  name: "Default Persona Finetuning Generalization",
  domain: 'ai-computation',
  description:
    "How far a behavior learned by fine-tuning under one fixed context (a generic system prompt, persona or domain-specific instruction) spreads to unseen contexts can be explained by which persona the update changes. The Persona Hierarchy Model (arXiv 2610.09384, 2026) posits a shared default persona that influences behavior across contexts: fine-tuning that modifies it promotes broader transfer, whereas changes to local personas remain more context-specific. Across 120 fine-tuned models spanning four behaviors and 15 training contexts, generalization narrowness positively correlates with the similarity between the training context's persona and the default persona (Pearson's r = 0.72 for Qwen3-4B; the abstract gives this sign without defining its narrowness measure), and prior fine-tuning under the default context can broaden generalization in later training under other contexts. Persona-preserving regularization (PPR) confines undesired contextual generalization: in RL it cuts reward hacking from 42-55% to at most 0.2% under every evaluated prompt while retaining accuracy gains. Distinct from context removability, which keeps a distilled student stable when its internalized context is reinserted: this explains how far fine-tuned behavior spreads and adds a regularizer confining it. Implication for operating LLMs: test a fine-tuned behavior under unseen contexts before assuming it stayed confined.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-context-removability",
      description: "Both concern a behavior's tie to the context it was trained under: context removability keeps a distilled student stable when that context returns, while the persona hierarchy explains how far a fine-tuned behavior spreads beyond it.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-alignment-drift",
      description: "Alignment drift is erosion of instruction fidelity at inference time as conversational context accumulates; this is a training-time counterpart, where a fine-tuned behavior spreads across contexts through the shared default persona.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-inherited-circuit-evasion",
      description: "Both are unintended side effects of fine-tuning: task specialization sharpening an attention circuit inherited from the base model there, and here a tuned behavior spreading to contexts outside the one it was trained under.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
