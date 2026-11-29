/**
 * Mentioned-as-in-Effect Confusion -- agent-systems concept (October-2026 arXiv, Agentic Code Generation wing).
 *
 * Source: arXiv:2610.06496 (2026).
 *
 * @module departments/agent-systems/concepts/agentic-code-generation/mentioned-as-in-effect-confusion
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 230 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const mentionedAsInEffectConfusion: RosettaConcept = {
  id: "agent-mentioned-as-in-effect-confusion",
  name: "Mentioned-as-in-Effect Confusion",
  domain: 'agent-systems',
  description:
    "Whether a requirement is in effect is a status separate from its presence in the dialogue: mentioned-as-in-effect confusion is the failure in which a model on a multi-turn task treats conversational content as an active requirement even after it has been rejected or replaced. Intent-Eval (arXiv 2610.06496, 2026), a controlled benchmark spanning tool actions, code, databases, and mathematics, shows that merely mentioning a change the user proposed and then rejected can derail task execution even when the final intent remains unchanged, that models are vulnerable to both rejected proposals and superseded requirements, and that accuracy degradation can deepen or persist as interaction continues. The authors propose Intent-OPSD, decision-conditioned on-policy self-distillation: a frozen Teacher supervises from the complete task matching the user's decision, training a Student initialized from the same model on the full dialogue. Distinct from intent-revision salvage, which sorts finished work into keep, patch or discard after a revision that took effect: this adds the case where nothing changed and a rejected proposal is still treated as active. Implication for building agent systems: track what remains in effect separately from what has been mentioned.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-intent-revision-salvage",
      description: "Salvage starts from a revision that took effect and decides which finished work to keep, patch or discard; this failure covers a proposed change the user rejected, where execution should continue as if nothing changed.",
    },
    {
      type: "analogy",
      targetId: "agent-memory-validity-gate",
      description: "The validity gate catches a retrieved fact that was true when stored but overturned by a later turn; this is the same in-effect question inside one dialogue, for requirements that were rejected or replaced.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-contextual-entrainment",
      description: "Contextual entrainment is a model assigning elevated probability to tokens simply because they appear in its context; this failure has the same shape at task level, where content acts as a requirement simply because it was mentioned.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
