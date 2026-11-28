/**
 * Programmatic Memory Query -- agent-systems concept (July-2026 arXiv, Agent Memory wing).
 *
 * Source: arXiv:2607.20064, arXiv:2607.29440 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/programmatic-memory-query
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 174 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const programmaticMemoryQuery: RosettaConcept = {
  id: "agent-programmatic-memory-query",
  name: "Programmatic Memory Query",
  domain: 'agent-systems',
  description:
    "Long-horizon agent memory need not trade completeness against retrievability: keep everything in a structured log and let the agent compute over it with programmatic tools. PRO-LONG (arXiv 2607.20064, 2026) keeps a complete, structured interaction log and uses programmatic tools to search this history efficiently. On NetHack, scores reach up to 2.2x those of a base coding agent; on the full ARC-AGI-3 public game set it improves over this baseline agent by an average of 18.0 percentage points across frontier models and matches or exceeds state-of-the-art specialized harnesses (up to 97.4% best@2) while using 4.2-5.8x fewer tokens. AdaMM (arXiv 2607.29440, 2026) adds analytic memory, queryable structures supporting filtering, aggregation, ranking, and temporal comparison, improving by up to 11.3% and 6.9% on MemEye and MemGallery, respectively. Distinct from event-sourced memory, which treats the conversation as an append-only event store read through fixed projections: this makes computed queries over the complete log the retrieval mechanism itself. Implication for building agent systems: keep the full structured history and give the agent tools to search and compute over it.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-event-sourced-memory",
      description: "Builds on the append-only event log as the memory substrate, but replaces fixed deterministic projections with programmatic search over the complete structured history as the way the agent reads it.",
    },
    {
      type: "cross-reference",
      targetId: "agent-hierarchical-memory-navigation",
      description: "Both keep raw trajectories reachable instead of flattening them into summaries; hierarchical navigation reaches them through a built hierarchy and a trained navigator, programmatic query through search tools over the log.",
    },
    {
      type: "analogy",
      targetId: "agent-operator-vocabulary-thesis",
      description: "Same shape over a knowledge graph: typed operators give the model the right vocabulary to compute over the graph, as filtering, aggregation, ranking and temporal comparison do over structured memory.",
    },
    {
      type: "cross-reference",
      targetId: "agent-executable-world-model-induction",
      description: "Programmatic memory query makes computed queries over a complete structured log the retrieval mechanism, whereas executable world model induction has the agent express its evolving understanding of an unknown environment as programs in a persistent workspace and plan within them.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
