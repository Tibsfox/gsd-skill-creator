/**
 * Coverage-Constrained Skill Factoring -- agent-systems concept (August-2026 arXiv scan, Skill Design wing).
 *
 * Source: arXiv:2608.11079 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/coverage-constrained-skill-factoring
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 194 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const coverageConstrainedSkillFactoring: RosettaConcept = {
  id: "agent-coverage-constrained-skill-factoring",
  name: "Coverage-Constrained Skill Factoring",
  domain: 'agent-systems',
  description:
    "An accreted skill can be shortened without evaluation by finding its shortest faithful structural explanation: state a repeated rule once at its scope, factor a repeated action sequence into a shared procedure, and keep only the differences as explicit exceptions. Generic prompt compression is ill-suited because a skill is not a flat passage; evaluation-guided compression adds rollouts and cost. SkillZip (arXiv 2608.11079, 2026) formalizes this as a typed minimum description-length objective over a skill contract and a residual, under a hard coverage constraint for every extracted trigger, workflow edge, tool requirement, obligation and output field, which preserves unique rare rules by construction. A continual Zip-on-Write mode integrates each self-evolution patch without replaying tasks. SkillZip's evaluations are reported to show effectiveness in compression performance, generalizability and cost overhead; the abstract gives no figures. Distinct from operational anchor preservation, which names the load-bearing anchors a rewrite must keep and scores it by downstream task cost: this adds an evaluation-free factoring with coverage enforced structurally. Implication for building agent systems: shrink a skill by scoping and sharing its rules, never by deleting one that no sampled task exercised.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-operational-anchor-preservation",
      description: "Both start from the premise that a skill is not a flat passage; anchor preservation judges a rewrite by downstream task cost, while this factoring needs no evaluation and enforces coverage of every extracted element.",
    },
    {
      type: "cross-reference",
      targetId: "agent-instruction-file-catastrophic-remembering",
      description: "Both address instruction text that grows because appending is cheap; that concept explains why deleting is costly, while this factoring removes repetition without deleting any unique rule.",
    },
    {
      type: "analogy",
      targetId: "agent-skill-ir-compilation",
      description: "Both treat a skill as typed structure and not as prose: the typed IR is expressed once and compiled per target framework, while this factoring minimizes a typed objective over a skill contract.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
