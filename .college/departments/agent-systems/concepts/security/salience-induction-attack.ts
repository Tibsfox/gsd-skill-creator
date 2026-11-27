/**
 * Salience Induction Attack -- agent-systems concept (July-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2607.17535 (2026).
 *
 * @module departments/agent-systems/concepts/security/salience-induction-attack
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 165 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const salienceInductionAttack: RosettaConcept = {
  id: "agent-salience-induction-attack",
  name: "Salience Induction Attack",
  domain: 'agent-systems',
  description:
    "Retrieved evidence can redirect agent reasoning through a salience channel even when every claim is true and no instruction is present: fact position, emphasis, framing and semantic proximity steer which attribute a multi-hop chain binds. Salience Induction (arXiv 2607.17535, 2026) formalizes this third attack surface, beside content poisoning and prompt injection, as truth-preserving edits that leave the retrieval trace semantically intact, with six salience-editing operator classes and the decoy-annotated SalientWiki-MH benchmark. Across five frontier model families and three agent architectures, a 30% edit budget achieves an 83.3% attack success rate, and the strongest evaluated baseline defense leaves 75.7%; untargeted rewriting reduces attacks further only by degrading neutral task success. The input-side defense, Salience Normalization, reduces attack success to 15.3% under standard attacks and 23.6% under an adaptive attack. Distinct from contextual entrainment, a non-adversarial bias toward tokens present in context, and from stored prompt injection, which needs a directive payload: this is an adversarial channel built only from true statements. Implication for building agent systems: truthfulness checks and instruction filtering are not enough; defend retrieved context against salience decoupled from relevance.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-contextual-entrainment",
      description: "Contextual entrainment is a non-adversarial tendency to favour tokens merely present in context; salience induction is a deliberate attack that arranges true facts so position, emphasis and framing misbind multi-hop attributes.",
    },
    {
      type: "cross-reference",
      targetId: "agent-stored-prompt-injection",
      description: "Stored prompt injection persists adversarial directives across sessions; salience induction carries no directive at all, so instruction filtering aimed at the former leaves this channel open.",
    },
    {
      type: "cross-reference",
      targetId: "agent-retriever-weight-editing-attack",
      description: "Both attack retrieval-augmented agents, but the weight-editing attack injects malicious knowledge by editing the retriever, whereas salience induction edits only how true retrieved facts are positioned, emphasized and framed.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
