/**
 * Implicit Skill Routing Collapse -- agent-systems concept (October-2026 arXiv, Skill Design wing).
 *
 * Source: arXiv:2610.18522 (2026).
 *
 * @module departments/agent-systems/concepts/skill-design/implicit-skill-routing-collapse
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 244 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const implicitSkillRoutingCollapse: RosettaConcept = {
  id: "agent-implicit-skill-routing-collapse",
  name: "Implicit Skill Routing Collapse",
  domain: 'agent-systems',
  description:
    "Loading skills on demand makes execution depend on implicit routing over skill metadata, and that routing does not scale: as irrelevant skills are added, agents load fewer or no skills even though the relevant ones remain available. A controlled study (arXiv 2610.18522, 2026) holds SkillsBench tasks and their golden skills fixed while adding irrelevant skills, and names the result skill routing collapse. With 1,000 irrelevant skills, loaded-skill recall falls from 73.6% to 27.4% and the zero-load rate rises from 9.3% to 51.6%, whereas explicit selection from the same library retains 73.9% recall. Loading other skills, plausible alternatives included, is too rare to explain the decline; masking only the irrelevant skills' descriptions largely restores loading, yet explicitly asking agents to plan skill use still yields lower recall than preselection. Distinct from skill collision routing, which covers misrouting between two overlapping descriptions: this is a scale failure of in-band routing itself, where the agent increasingly loads fewer skills or none. Implication for building agent systems: track zero-load rate as the library grows and move skill choice into an explicit preselection step, weighing its coverage and latency trade-offs.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-skill-collision-routing",
      description: "Collision routing covers a query sent to the wrong one of two overlapping skill descriptions; routing collapse is a separate failure at scale, where loading other skills stays rare and the agent increasingly loads none.",
    },
    {
      type: "cross-reference",
      targetId: "agent-causal-tool-frontier",
      description: "The tool frontier exposes only the minimal set of causally sufficient next-step tools instead of a full menu; routing collapse measures, for skills, what a growing in-context menu of descriptions costs in loading.",
    },
    {
      type: "analogy",
      targetId: "agent-cue-anchored-memory-delivery",
      description: "Same shape for memory: the dependable channel is one the agent never has to think about, just as skill loading holds up when selection is made explicitly instead of competing with task execution.",
    },
    {
      type: "cross-reference",
      targetId: "generative-skill-composition",
      description: "The shipped skill decides which skills, how many and in what order among candidates that already matched; routing collapse concerns the earlier in-band step that determines whether any skill is loaded at all.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
