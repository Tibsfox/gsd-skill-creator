/**
 * Metacognitive Self-Modification -- agent-systems concept (self-improving agents 2026-12, Skill Design wing).
 *
 * Source: arXiv:2603.19461, arXiv:2608.24735, arXiv:2610.35434, arXiv:2612.06167, arXiv:2410.04444, arXiv:2612.10785 (2024, 2026).
 *
 * @module departments/agent-systems/concepts/skill-design/metacognitive-self-modification
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 327 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const metacognitiveSelfModification: RosettaConcept = {
  id: "agent-metacognitive-self-modification",
  name: "Metacognitive Self-Modification",
  domain: 'agent-systems',
  description:
    "An agent can make its improvement procedure editable, not only its task behaviour, but whether the edited improver improves better must be measured separately; the evidence is mixed. Hyperagents (arXiv 2603.19461, 2026) merge task and meta agent into one editable program; fixing the meta agent leaves 0.0 on paper review and 0.213 on robotics reward design, significantly below the full system. Gödel Agent (arXiv 2410.04444, 2024) recursively rewrites its policy and its learning algorithm, beating Meta Agent Search by 11% on MGSM. Skill∞ (arXiv 2610.35434, 2026) optimizes its meta-skill by the procedure that meta-skill defines, reaching a 60.7% pass rate on SkillsBench against 55.9% with its seed meta-skill. Meta^n (arXiv 2608.24735, 2026) keeps its meta-operation fixed and recurses on its input, outperforming prior self-improving agents on all eight benchmark families. Editor swaps on identical targets (arXiv 2612.06167, 2026) find evolved editors not consistently better, and a simple prompt change substantially narrows their reported advantage; on RSI4S-Bench (arXiv 2612.10785, 2026) a self-modifying Meta Agent is ahead of a fixed one in 162 of 336 comparisons and behind in 150. Distinct from the self-improving harness, which rewrites scaffolding through a fixed mine-propose-validate loop, this makes the loop itself editable. Implication for building agent systems: test an edited improver as an editor of the same targets before it replaces a fixed one.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-self-improving-harness",
      description: "The self-improving harness rewrites scaffolding through a fixed mine, propose and validate loop; metacognitive self-modification makes that loop editable too and asks whether the edited loop produces better edits.",
    },
    {
      type: "cross-reference",
      targetId: "agent-orchestration-meta-skill",
      description: "The orchestration meta-skill is an evolvable artifact refined by a closed optimization loop; Skill∞ goes one level further, revising its meta-skill with the very procedure that meta-skill defines.",
    },
    {
      type: "cross-reference",
      targetId: "agent-metaproductivity-performance-mismatch",
      description: "Both separate solving from improving: a variant's score weakly predicts its descendants' gains, and self-modification raised validation task performance while evolved editors did not consistently produce better edits.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
