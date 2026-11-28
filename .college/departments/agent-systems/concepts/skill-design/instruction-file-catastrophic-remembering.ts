/**
 * Instruction File Catastrophic Remembering -- agent-systems concept (August-2026 arXiv scan, Skill Design wing).
 *
 * Source: arXiv:2608.11095 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/instruction-file-catastrophic-remembering
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 198 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const instructionFileCatastrophicRemembering: RosettaConcept = {
  id: "agent-instruction-file-catastrophic-remembering",
  name: "Instruction File Catastrophic Remembering",
  domain: 'agent-systems',
  description:
    "An agentic instruction file grows without bound because, under imperfect recall, adding and removing are asymmetric: appending an instruction is always cheap, but once its latent reasoning is gone, deleting it without risking a regression costs O(2^|D|) in a prompt of |D| instructions. Successive edits destroy that reasoning, additions outrun deletions, and prompts grow until agents become non-functional: catastrophic remembering (arXiv 2608.11095, 2026). Across 247,694 instruction lifetimes in 1,867 repositories, agentic prompts like CLAUDE.md grow nearly monotonically, more than tripling over their lifetime (+226%) at +4.7 net instructions per commit, and deletion hazard decays geometrically with instruction age. Prompt comments encoding the latent reasoning can halt the growth: in verifiable worlds built by inverting IFEval they remove 99.3% of excess size (+211.3% to +1.4%). Distinct from persistent decision history, which keeps each skill revision's decision trail for later revisions: catastrophic remembering adds the append-versus-delete cost asymmetry that explains the growth, and shows rationale kept in comments beside the instructions can halt it. Implication for building agent systems: record why each instruction exists next to it, so a later editor can delete it.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-persistent-decision-history",
      description: "Persistent decision history keeps the reasoning behind each skill revision; catastrophic remembering shows what an instruction file becomes when that reasoning is lost and applies the remedy at the grain of a single instruction.",
    },
    {
      type: "cross-reference",
      targetId: "agent-operational-anchor-preservation",
      description: "Anchor preservation says which parts of a skill must survive a rewrite; catastrophic remembering explains why, without recorded rationale, an editor cannot tell what is safe to cut, so deletions fall behind additions.",
    },
    {
      type: "cross-reference",
      targetId: "agent-coverage-constrained-skill-factoring",
      description: "Both shrink instruction text without dropping what it requires: skill factoring compresses by stating repeated rules once at their scope, while rationale comments keep the reasoning an editor needs to delete an individual instruction outright.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
