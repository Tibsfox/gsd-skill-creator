/**
 * Delivered Memory Use Audit -- agent-systems concept (November-2026 arXiv, Agent Memory wing).
 *
 * Source: arXiv:2611.01718 (2026).
 *
 * @module departments/agent-systems/concepts/agent-memory/delivered-memory-use-audit
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 249 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const deliveredMemoryUseAudit: RosettaConcept = {
  id: "agent-delivered-memory-use-audit",
  name: "Delivered Memory Use Audit",
  domain: 'agent-systems',
  description:
    "A delivered memory is not a used memory: task success, retrieval quality and cost do not show whether an agent used an entry or what followed. MemUse (arXiv 2611.01718, 2026) compares each memory delivery in a recorded trajectory with what the agent could already see and follows it through later actions and their consequences. An agentic judge rates each entry's relevance, accuracy, novelty, influence and observed effect, under programmatic reading checks and fixed aggregation rules. On 8,000 SWE-bench Verified episodes from three memory systems, resolve rates stay within 0.4 percentage points of a no-memory baseline, yet most delivered entries were irrelevant, most relevant entries went unused, and in two systems most deliveries restated content the agent could still see; 23.2% of episodes with beneficial memory use still failed, and 5 of 16 with harmful use still succeeded. Distinct from memory ablation identifiability conditions, which concern when an ablation can show a memory tier's benefit: this audits each delivery inside one trajectory. Implication for building agent systems: check each delivery's novelty and downstream use before crediting or blaming memory.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-memory-ablation-identifiability-conditions",
      description: "The ablation conditions say a null memory result may be structural when the workload gives recall nothing informative; the delivery audit looks inside the run to show which entries were irrelevant, redundant or unused.",
    },
    {
      type: "dependency",
      targetId: "agent-cue-anchored-memory-delivery",
      description: "Cue-anchored delivery treats reliable memory as a delivery problem; the use audit starts where delivery ends, checking whether an entry that did arrive was novel and influenced later actions.",
    },
    {
      type: "analogy",
      targetId: "agent-counterfactual-audit",
      description: "Counterfactual audit defines a skill by the difference between its presence and absence across paired runs; the delivery audit follows each delivered memory within one recorded trajectory to find effects the resolve rate hides.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-matched-evidence-utilization",
      description: "Both address a blind spot of outcome and retrieval metrics: matched-evidence utilization asks whether supplied evidence is converted into the answer, the delivery audit whether a delivered memory changed the agent's later actions.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
