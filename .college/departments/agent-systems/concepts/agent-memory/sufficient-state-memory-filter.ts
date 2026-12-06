/**
 * Sufficient State Memory Filter -- agent-systems concept (November-2026 arXiv, Agent Memory wing).
 *
 * Source: arXiv:2611.02361, arXiv:2611.31800 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/sufficient-state-memory-filter
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 246 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const sufficientStateMemoryFilter: RosettaConcept = {
  id: "agent-sufficient-state-memory-filter",
  name: "Sufficient State Memory Filter",
  domain: 'agent-systems',
  description:
    "A decision depends on history only through a state sized by its tracked keys, so agent memory is the recursive filter maintaining that state. On an executable access-log benchmark (arXiv 2611.02361, 2026), open models of 7 to 32 billion parameters reading full histories fall from 72 to 86 percent after eight or sixteen events to 48 to 55 percent after 256, while reasoning-trained 32B models reading the current state reach 96 and 98 percent; a 120B reasoning model trails the state by about ten points at 1,024 events. A filter in which a model parses each line and an explicit rule applies the updates answers 80 to 89 percent at 256 events. A second study (arXiv 2611.31800, 2026) learns state abstractions as inspectable recursive programs, reducing mean policy input by up to 71% and 57% on ALFWorld and ScienceWorld, respectively, while preserving near-reference task success. Distinct from read-time memory curation, which treats curation timing as a design variable: this adds a sufficiency criterion and a reader-dependent horizon beyond which explicit state outlasts long context. Implication for building agent systems: name the state a decision depends on and update it by explicit rule at write time.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-read-time-memory-curation",
      description: "Read-time curation warns that curating at write time decides what to remember before the query is known; the sufficient-state filter names the case where write-time selection by the state's dependencies needs no query.",
    },
    {
      type: "analogy",
      targetId: "agent-event-sourced-memory",
      description: "Both derive current state from an event log by deterministic rules; the filter account adds how large that state must be and when reading it beats reading the full history.",
    },
    {
      type: "cross-reference",
      targetId: "agent-partitioned-memory-overwrite-shielding",
      description: "Overwrite shielding bounds by architecture what each update to a recurrent memory may overwrite; the sufficiency criterion says how many component records that memory must hold to avoid capacity-set forgetting.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
