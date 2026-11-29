/**
 * Failure-Derived Experience Transfer Gap -- agent-systems concept (October-2026 arXiv, Skill Design wing).
 *
 * Source: arXiv:2610.22984 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/failure-derived-experience-transfer-gap
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 245 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const failureDerivedExperienceTransferGap: RosettaConcept = {
  id: "agent-failure-derived-experience-transfer-gap",
  name: "Failure-Derived Experience Transfer Gap",
  domain: 'agent-systems',
  description:
    "What a self-evolution loop can deliver is bounded by the kind of evidence it learns from: experience distilled only from failures tends to repair the tasks that failed without building capability that carries to new ones. Cold-Start Failure-Only Evolution, CFOE (arXiv 2610.22984, 2026), starts agents without accumulated experience and lets them learn only from failed interactions, without privileged guidance. Across three self-evolving paradigms, multiple LLM backbones and four interactive environments it uncovers a consistent repair-generalization gap: failure-derived experience can help repair previously failed tasks but rarely yields sustained improvements on unseen tasks. Agents often misinterpret failures, and even verified-correct experience remains difficult to transfer; relaxing the setting shows that verifier feedback and additional interaction provide limited gains, whereas successful trajectories substantially improve transfer. Distinct from experience internalization collapse, which concerns repeated fine-tuning of accumulated experience into weights: this isolates what failure-only experience at cold start can do and states it as a repair-versus-transfer result. Implication for building agent systems: score repair and transfer separately, and seed or wait for successful trajectories before trusting failure-driven evolution to generalize.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "agent-experience-internalization-collapse",
      description: "Both find that accumulating experience does not by itself compound capability: that concept for repeated fine-tuning of experience into weights, this one for experience distilled from failures alone at cold start.",
    },
    {
      type: "cross-reference",
      targetId: "agent-held-out-evolution-gate",
      description: "The held-out gate is the admission test that would expose this gap, since it judges a self-evolved artifact away from the tasks it was derived from, where failure-derived experience rarely yields improvement.",
    },
    {
      type: "cross-reference",
      targetId: "agent-self-improving-harness",
      description: "An agent rewriting its own operating harness is a self-evolving loop to which the same scoring rule applies: report gains on the tasks that prompted an edit separately from gains on unseen tasks.",
    },
    {
      type: "cross-reference",
      targetId: "agent-condition-stripped-experience-skill-poisoning",
      description: "Both place the weak point of experience-driven self-improvement in how experience generalizes: there verified successes are generalized too broadly once conditions are removed, here failure-derived lessons rarely generalize to unseen tasks.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
