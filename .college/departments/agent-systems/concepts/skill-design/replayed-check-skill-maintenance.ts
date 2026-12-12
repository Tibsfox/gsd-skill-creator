/**
 * Replayed Check Skill Maintenance -- agent-systems concept (November-2026 arXiv, Skill Design wing).
 *
 * Source: arXiv:2611.22525 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/replayed-check-skill-maintenance
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 271 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const replayedCheckSkillMaintenance: RosettaConcept = {
  id: "agent-replayed-check-skill-maintenance",
  name: "Replayed Check Skill Maintenance",
  domain: 'agent-systems',
  description:
    "Skill state learned in one environment can be kept valid without being told what changed: replaying the checks its successful executions passed shows which part the environment now contradicts. Across four task settings and two models (arXiv 2611.22525, 2026), previously beneficial skills reused after an environment change can reduce task performance by over 10 percentage points or increase execution cost by nearly 40% relative to no skill, and task success can stay unchanged while execution savings decline. Selective maintenance replays checks from successful executions without additional model calls, verifies whether observed differences conflict with skill state, repairs affected content and validates updates, rebuilding when local repair is insufficient; relative to reusing stale state it improves task accuracy by up to 67pp and reduces execution steps by up to 37%. Distinct from silent skill staleness, which covers a skill decaying with no signal and its repair from the upstream change: this produces the signal with no change description and repairs only the contradicted state. Implication for building agent systems: keep the checks a skill's successful runs passed and replay them before reuse in a changed environment.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-silent-skill-staleness",
      description: "Silent skill staleness names the failure of a version-specific skill decaying with no signal after a release; replayed-check maintenance supplies that signal when no description of the change is available.",
    },
    {
      type: "cross-reference",
      targetId: "skill-staleness-check",
      description: "The shipped check reads an upstream change against every skill that names a changed surface; replaying a skill's recorded checks covers the case where no change description is supplied.",
    },
    {
      type: "analogy",
      targetId: "agent-guarded-behavior-compilation-deopt",
      description: "Both keep a cheap reusable artifact behind a validity test: guarded compilation runs compiled deterministic behavior behind a calibrated guard, while this replays a skill's recorded checks and rebuilds when local repair fails.",
    },
    {
      type: "cross-reference",
      targetId: "agent-trace-to-skill-induction",
      description: "Trace-to-skill induction builds a skill from execution evidence such as trajectories and logs; replayed-check maintenance reuses evidence of the same origin, the checks successful executions passed, to test whether the skill still holds.",
    },
    {
      type: "cross-reference",
      targetId: "agent-reasoning-contraction-change-detection",
      description: "Replayed-check maintenance shows stale skills reused after an environment change can lower task performance or raise execution cost, and repairs only contradicted state; reasoning contraction change detection covers skill libraries, memories and caches that quietly answer wrong once their facts change.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
