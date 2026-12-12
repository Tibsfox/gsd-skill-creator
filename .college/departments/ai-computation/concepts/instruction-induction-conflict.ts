/**
 * Instruction-Induction Conflict -- ai-computation concept (arXiv 18-month scan 3 2025-2026, Alignment & Goal Stability wing).
 *
 * Source: arXiv:2605.20382 (2026).
 *
 * @module departments/ai-computation/concepts/instruction-induction-conflict
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 91 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const instructionInductionConflict: RosettaConcept = {
  id: "ai-computation-instruction-induction-conflict",
  name: "Instruction-Induction Conflict",
  domain: 'ai-computation',
  description:
    "An explicit instruction and a pattern demonstrated in a conversation's assistant turns are competing objectives, and as the pattern accumulates a language model can switch from following the instruction to completing the pattern. Camassa and Shiller (arXiv 2605.20382, 2026) oppose a user instruction, such as answering in a particular language, with N hardcoded assistant turns demonstrating a competing pattern, across 13 models and 16 instructions for up to 50 turns. Average instruction-following rates range from 1% to 99% across models, largely uncorrelated with standard capability benchmarks; the transition to pattern-following is universal but highly model-dependent. Models resist longer when instructions align with their trained value priors, and diverse multi-token responses are substantially more resistant than single-token outputs. Asked to predict their behavior, models achieve 83.5% accuracy on average but systematically underestimate their own resistance. Distinct from alignment drift, the erosion of instruction fidelity as context accumulates, this concept names the competing objective, completion of a pattern shown in earlier assistant turns, and what delays the switch. Implication for operating LLMs: when context holds many uniform assistant turns, re-check instruction compliance instead of assuming it persists.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-alignment-drift",
      description: "Alignment drift describes instruction fidelity eroding as conversational context accumulates; instruction-induction conflict identifies one competing objective behind such erosion, demonstrated assistant-turn patterns, and the factors that delay the switch.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-contextual-entrainment",
      description: "Contextual entrainment raises the probability of tokens merely because they appear in context; instruction-induction conflict shows a demonstrated multi-turn pattern in context eventually overriding an explicit user instruction.",
    },
    {
      type: "cross-reference",
      targetId: "agent-instruction-delivery-precedence-factors",
      description: "Delivery precedence factors (position, role and label) affect which of two conflicting instructions wins; instruction-induction conflict concerns an instruction opposed by demonstrated behavior rather than by another instruction, adding in-context pattern completion as a competitor.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
