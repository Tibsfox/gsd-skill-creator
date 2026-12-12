/**
 * Potemkin Understanding -- ai-computation concept (arXiv 18-month scan 3 2025-2026, Representation Probing wing).
 *
 * Source: arXiv:2506.21521 (2025).
 *
 * @module departments/ai-computation/concepts/potemkin-understanding
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 92 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const potemkinUnderstanding: RosettaConcept = {
  id: "ai-computation-potemkin-understanding",
  name: "Potemkin Understanding",
  domain: 'ai-computation',
  description:
    "A benchmark built to test people supports an inference that an LLM understands a concept only if the model misunderstands concepts in ways that mirror human misunderstandings; otherwise success demonstrates only potemkin understanding, an illusion of understanding driven by answers irreconcilable with how any human would interpret the concept. A formal framework (arXiv 2506.21521, 2025) states when answers to a curated question set, such as AP exams, justify inferences about an LLM's capabilities. Two procedures quantify potemkins: a specially designed benchmark in three domains, and a general procedure that provides a lower bound on their prevalence. Potemkins prove ubiquitous across models, tasks and domains, and the failures reflect not just incorrect understanding but deeper internal incoherence in concept representations. Distinct from the lexical anchor probe, which exposes one shortcut, familiar variable names in causal reasoning, this concept states the general condition under which any human-designed test licenses an understanding claim for an LLM. Implication for operating LLMs: count a high score on an exam written for people as understanding only after checking that the model's errors resemble human ones.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-lexical-anchor-probe",
      description: "The lexical anchor probe exposes one benchmark shortcut, familiar variable names in causal reasoning; potemkin understanding gives the general human-mirroring condition any human-designed benchmark must meet before it licenses an understanding claim.",
    },
    {
      type: "cross-reference",
      targetId: "data-science-benchmark-convergent-discriminant-validity",
      description: "Convergent and discriminant validity checks a benchmark through correlations among instruments; potemkin understanding adds a validity condition specific to reusing human tests on LLMs, that model errors mirror human misunderstandings.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-error-incoherence-bias-variance",
      description: "Both treat incoherence as diagnostic: error incoherence separates consistent from inconsistent failures over test-time randomness, while potemkin understanding traces benchmark-passing failures to incoherent internal concept representations.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
