/**
 * Stepping-Stone Archives -- agent-systems concept (self-improving agents 2026-12, Skill Design wing).
 *
 * Source: arXiv:1504.04909, arXiv:2004.12919, arXiv:2306.01711, arXiv:2505.22954, arXiv:2602.04837, arXiv:2506.13131 (2015, 2020, 2023, 2025, 2026).
 *
 * @module departments/agent-systems/concepts/skill-design/stepping-stone-archives
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 316 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const steppingStoneArchives: RosettaConcept = {
  id: "agent-stepping-stone-archives",
  name: "Stepping-Stone Archives",
  domain: 'agent-systems',
  description:
    "An open-ended improvement loop should archive diverse past variants, not only its current best, because the next gain can run through variants scoring below the incumbent. MAP-Elites (arXiv 1504.04909, 2015) keeps one elite per cell of a feature space and finds stepping stones to top solutions spread across it; Go-Explore (arXiv 2004.12919, 2020) hypothesises that exploration fails when algorithms forget how to reach visited states, and by remembering and returning to promising ones solves all heretofore unsolved Atari games; OMNI (arXiv 2306.01711, 2023) has a foundation model judge which tasks are interesting, learning 14 interesting Crafter tasks against 9 for learning progress alone. The Darwin Gödel Machine (arXiv 2505.22954, 2025) grows an archive of self-modifying coding agents and lifts SWE-bench from 20.0% to 50.0%, whereas keeping only the latest agent reaches 23.0%. Group-Evolving Agents (arXiv 2602.04837, 2026) find tools explored in isolated branches failing to propagate, and by sharing experience across a group reach 71.0% on SWE-bench Verified against 56.7% for state-of-the-art self-evolving methods. AlphaEvolve (arXiv 2506.13131, 2025) samples a parent plus inspirations from its program database. Distinct from integrate-not-select self-improvement, which merges mechanisms of sibling variants into one descendant, this governs which variants stay available as parents. Implication for building agent systems: keep lower-scoring and dead-end variants selectable, and let branches read each other's experience.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-integrate-not-select-self-improvement",
      description: "Integrate-not-select advances a self-improving lineage by merging mechanisms from sibling variants into one descendant; a stepping-stone archive instead keeps the variants themselves, weaker ones included, available as future parents.",
    },
    {
      type: "cross-reference",
      targetId: "agent-search-provenance-hypergraph",
      description: "The provenance hypergraph records which prior candidates could have fed each new solution and counts redundant rediscovery; a stepping-stone archive supplies the population of retained candidates whose influence it traces.",
    },
    {
      type: "cross-reference",
      targetId: "agent-held-out-evolution-gate",
      description: "The held-out gate commits a candidate only if it does not regress and otherwise falls back to the last good version; an open-ended archive also retains variants that score lower, as stepping stones for later gains.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
