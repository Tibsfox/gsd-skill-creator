/**
 * Read-Time Memory Curation -- agent-systems concept (September-2026 arXiv, Agent Memory wing).
 *
 * Source: arXiv:2609.27334 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/read-time-memory-curation
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 200 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const readTimeMemoryCuration: RosettaConcept = {
  id: "agent-read-time-memory-curation",
  name: "Read-Time Memory Curation",
  domain: 'agent-systems',
  description:
    "When memory is curated is a design variable: curating at write time forces a system to decide what is worth remembering before the future query is known, irreversibly discarding information. Just-in-Time Memory, or JitMem (arXiv 2609.27334, 2026), retains raw trajectories and defers curation until read time, when a memory curator synthesizes a compact, task-adaptive payload from the retrieved traces and the new task. Because the payload is consumed on the same task, the curator can be trained directly from immediate task success, avoiding delayed utility signals. Across ALFWorld, WebShop and τ²-bench, JitMem outperforms no-memory agents and heuristic and learned write-time methods, improving over the strongest baseline by 16.2, 16.3 and 3.9 absolute success-rate points respectively; even an untrained curator is already competitive with or surpasses these baselines. Distinct from hierarchical memory navigation, which builds its summary hierarchy at write time and trains a navigator to select from it: here all abstraction waits until the task is known. Implication for building agent systems: keep raw traces and summarize on the read path, where the task defines what matters.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-hierarchical-memory-navigation",
      description: "Hierarchical navigation builds its summary hierarchy at write time and selects from it at read time; read-time curation defers all abstraction and synthesizes a task-conditioned payload from raw traces.",
    },
    {
      type: "cross-reference",
      targetId: "agent-anticipatory-memory",
      description: "Anticipatory memory acts at write time by forecasting future needs; read-time curation is the read-side counterpart, waiting until the task is known instead of predicting it.",
    },
    {
      type: "cross-reference",
      targetId: "agent-programmatic-memory-query",
      description: "Programmatic memory query also keeps everything, in a structured log the agent computes over with programmatic tools; read-time curation adds a trainable curator that turns retrieved raw traces into a compact task-adaptive payload.",
    },
    {
      type: "cross-reference",
      targetId: "agent-sufficient-state-memory-filter",
      description: "Read-time memory curation keeps raw traces and summarizes on the read path, where the task defines what matters, whereas the sufficient state memory filter names the state through which a decision sees history and updates it by explicit rule at write time.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
