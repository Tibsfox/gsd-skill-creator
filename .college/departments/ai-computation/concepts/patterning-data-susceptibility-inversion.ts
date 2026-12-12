/**
 * Patterning Data Susceptibility Inversion -- ai-computation concept (arXiv 18-month scan 2025-2026, Representation Probing wing).
 *
 * Source: arXiv:2601.13548 (2026).
 *
 * @module departments/ai-computation/concepts/patterning-data-susceptibility-inversion
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 83 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const patterningDataSusceptibilityInversion: RosettaConcept = {
  id: "ai-computation-patterning-data-susceptibility-inversion",
  name: "Patterning Data Susceptibility Inversion",
  domain: 'ai-computation',
  description:
    "Interpretability has a dual problem: where mechanistic interpretability reverse-engineers a network's internal structures, patterning starts from a desired form of generalization and determines what training data produces it. The approach (arXiv 2601.13548, 2026) rests on susceptibilities, which measure how posterior expectation values of observables respond to infinitesimal shifts in the data distribution; inverting this linear response yields the data intervention that steers the model toward a target internal configuration. No numbers are stated. In a small language model, re-weighting training data along principal susceptibility directions can accelerate or delay the formation of structure, such as the induction circuit. In a synthetic parentheses balancing task where multiple algorithms achieve perfect training accuracy, patterning can select which algorithm the model learns by targeting the local learning coefficient of each solution. Distinct from adversarial parameter decomposition, which reads how a network computes from its weights: patterning adds the inverse direction, from a target structure to the training-data shift that produces it. Implication for operating LLMs: treat training-data weighting as a control on which internal algorithm a model forms, since equal training accuracy does not fix that choice.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-adversarial-parameter-decomposition",
      description: "Parameter decomposition reads how a trained network computes out of its weights; patterning runs the opposite way, from a target internal structure to the shift in training data that produces it.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-default-persona-finetuning-generalization",
      description: "Both concern what in training determines the form of generalization: that concept explains how far a behavior fine-tuned under one fixed context spreads to unseen contexts, patterning chooses the training data to obtain a desired generalization.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-feature-use-versus-steering",
      description: "Steering intervenes on a trained model's features at inference and can push them outside their natural range; patterning intervenes earlier, re-weighting training data so that the structure itself forms differently.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
