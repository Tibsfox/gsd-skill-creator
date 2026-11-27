/**
 * Narrative Framing Priors -- ai-computation concept (July-2026 arXiv, Alignment & Goal Stability wing).
 *
 * Source: arXiv:2607.18566 (2026).
 *
 * @module departments/ai-computation/concepts/narrative-framing-priors
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 62 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const narrativeFramingPriors: RosettaConcept = {
  id: "ai-computation-narrative-framing-priors",
  name: "Narrative Framing Priors",
  domain: 'ai-computation',
  description:
    "The story framing of a task activates systematic action tendencies in LLM agents, independent of its decision structure, and these narrative priors can matter more than the assigned persona. The effect is isolated through structural isomorphism (arXiv 2607.18566, 2026): three investigation games share the same action space, stage progression and resource constraints and vary only the narrative (disease investigation, IT troubleshooting, murder mystery). Across 1,890 sessions spanning 3 models and 10 personas, narrative priors explain 5-31x more behavioral variance than persona, are consistent across model architectures, and in two of three domains are negatively associated with task success. Persona effects that do transfer arise from behavioral anchors, persona descriptions whose language maps directly onto shared actions; removing anchor words from a high-transfer persona reduces cross-narrative consistency by 95%. Distinct from the lexical anchor probe, which measures benchmark accuracy lost when causal variable names are anonymised: this measures how story framing shifts the action policy of an interactive agent relative to persona steering. Implication for operating LLMs: ground steering text in concrete actions, not abstract descriptions, and test behaviour under reframing.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "ai-computation-lexical-anchor-probe",
      description: "Same design of holding structure fixed while varying surface semantics: the lexical probe anonymises causal variable names to expose an accuracy gap, narrative priors swap the story to expose an action-policy shift.",
    },
    {
      type: "cross-reference",
      targetId: "agent-operational-anchor-preservation",
      description: "Both find that concrete operational language carries behaviour: skill rewriting must preserve operational anchors, and persona effects transfer across narratives only through anchor words that map onto shared actions.",
    },
    {
      type: "cross-reference",
      targetId: "ai-computation-contextual-entrainment",
      description: "Contextual entrainment raises the probability of tokens present in context; narrative priors are a task-level counterpart in which the surrounding story shifts which actions an agent takes.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
