/**
 * Reasoning Contraction Change Detection -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Agent Memory wing).
 *
 * Source: arXiv:2610.17544 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/reasoning-contraction-change-detection
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 299 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const reasoningContractionChangeDetection: RosettaConcept = {
  id: "agent-reasoning-contraction-change-detection",
  name: "Reasoning Contraction Change Detection",
  domain: 'agent-systems',
  description:
    "Thought templates, skill libraries, agent memories and caches turn many reasoning steps into one, a reasoning contraction that saves steps until its facts change, then quietly answers wrong. Counting a memory's successes and failures is a badly tuned change detector: a symmetric counter notices a partial change only after a power of its false-alarm horizon, and an unclipped one may never notice it (arXiv 2610.17544, 2026). On five LLMs answering multi-hop questions over edited facts, ExpeL- and ACE-style counters serve 7.0-13.5x more stale answers than certified memories given the same information, and 35-73x more on code tasks with an exact verifier. When facts change and each memory is judged only by its own verified outcomes, a certification load sets how much reasoning any safe memory can skip. The fix weighs each memory's failures by its own likelihood ratio, certifies utility against live reasoning and restarts the certificate on change. Distinct from replaying a skill's recorded checks before reuse, this designs the running trust statistic as a change detector. Implication for building agent systems: gate reuse on a likelihood-ratio statistic reset on change, not a success count.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-replayed-check-skill-maintenance",
      description: "Replayed checks test whether a learned skill still holds after the environment changes; reasoning contraction adds that the running trust statistic gating reuse is itself a change detector, and success counters tune it badly.",
    },
    {
      type: "cross-reference",
      targetId: "agent-engram-maturation",
      description: "Engram maturation promotes memory records by access count and recency; reasoning contraction warns that trusting a memory by counting its successes and failures detects a change in its facts late or never, so priority earned by use needs a change-sensitive statistic beside it.",
    },
    {
      type: "analogy",
      targetId: "data-science-sequential-testing-by-betting",
      description: "Both monitor a stream of outcomes with likelihood-ratio evidence rather than raw tallies: testing by betting accumulates wealth against a null, and the certified memory weighs each failure by its own likelihood ratio.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
