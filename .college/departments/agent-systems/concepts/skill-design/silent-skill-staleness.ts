/**
 * Silent Skill Staleness -- agent-systems concept (August-2026 arXiv scan, Skill Design wing).
 *
 * Source: arXiv:2608.21964 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/silent-skill-staleness
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 195 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const silentSkillStaleness: RosettaConcept = {
  id: "agent-silent-skill-staleness",
  name: "Silent Skill Staleness",
  domain: 'agent-systems',
  description:
    "Externalizing version-specific knowledge into a skill can make its decay invisible: the version specificity that makes a repository skill useful also makes it fragile, and after a release it may go stale with no explicit signal while still providing obsolete guidance. Repo2Skill-Evo (arXiv 2608.21964, 2026) casts each release transition as a skill-maintenance task: given a V1 skill set and the official V1-to-V2 patch, an agent must update obsolete content while preserving valid guidance. Across 57 real-world repositories and 105 selected release transitions, every evaluated transition invalidates part of the V1 skill set, yet six frontier agents reach only 29.9%-69.7% avg@3 macro F1 under a patch-grounded removal metric that balances stale-content recall against over-editing precision. Incomplete coverage of affected files leaves stale content untouched, while overbroad editing is associated with higher recall but lower precision. Distinct from bi-temporal fact invalidation, which retires a stored memory fact when a new fact contradicts it: skill staleness is induced by an upstream release and arrives with no contradicting signal. Implication for building agent systems: tie each skill to the release it describes and review it against every upstream patch.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "agent-bi-temporal-fact-invalidation",
      description: "The same staleness problem in memory: a stored fact is retired when a new fact contradicts it, whereas a version-specific skill is invalidated by an upstream release that produces no contradicting signal.",
    },
    {
      type: "cross-reference",
      targetId: "agent-spec-anchored-drift-enforcement",
      description: "Spec-anchored enforcement keeps code coupled to an evolving specification; skill staleness is the reverse direction, where the code moves at a release and the skill written about it is left behind.",
    },
    {
      type: "cross-reference",
      targetId: "agent-same-capability-risk-retrieval",
      description: "Same-capability retrieval can return a family-correct but stale sibling skill at fetch time; silent staleness names how such skills arise and places the repair at release time, before retrieval.",
    },
    {
      type: "cross-reference",
      targetId: "agent-replayed-check-skill-maintenance",
      description: "Silent skill staleness frames maintenance as updating obsolete skill content from the official patch between releases while preserving valid guidance, whereas replayed check skill maintenance replays the checks a skill's successful executions passed to show which part the environment now contradicts.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
