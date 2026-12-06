/**
 * Tool Ablation Operational-Perceptual Split -- agent-systems concept (November-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2611.41327 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/tool-ablation-operational-perceptual-split
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 254 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const toolAblationOperationalPerceptualSplit: RosettaConcept = {
  id: "agent-tool-ablation-operational-perceptual-split",
  name: "Tool Ablation Operational-Perceptual Split",
  domain: 'agent-systems',
  description:
    "Removing a tool and measuring the drop in task success conflates what the tool does with what it lets the agent observe, since many tools also serve as the agent's view of its environment. A read-only substitute that removes the tool's operation while restoring the information it exposes decomposes the ablation effect into operational and perceptual contributions. The study (arXiv 2611.41327, 2026) applies this to a semantic-layer text-to-SQL agent whose SQL translator is its only direct source of physical schema names, on 332 Spider 2.0-Lite tasks. On BigQuery with Gemini 3.1 Pro, a small, non-significant ablation effect (+6.6 percentage points, p=0.07) masks two significant opposing effects: a negative translator contribution (-18.3 points) and a positive schema-access contribution (+24.9 points). A read-only lookup returning semantic-to-physical mappings outperforms the translator across all eight settings, significantly in six. Distinct from counterfactual utility, which scores a skill by the expected change in success rate from adding or retiring it: this splits that net change into two parts that can be significant and opposite in sign. Implication for building agent systems: tool dependence does not necessarily imply operational usefulness; ablate with an information-preserving substitute before crediting the operation.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-counterfactual-utility",
      description: "Builds on the with-and-without measurement of a skill's net effect on success rate, applying it to a tool and adding a third information-preserving condition that separates the net into operational and perceptual contributions.",
    },
    {
      type: "analogy",
      targetId: "agent-memory-ablation-identifiability-conditions",
      description: "Both warn that an ablation null can mislead: there the workload may give memory nothing informative to retrieve, here two significant opposing contributions of one tool cancel in the net.",
    },
    {
      type: "analogy",
      targetId: "skill-causal-curation",
      description: "The shipped skill splits a skill's contribution by task type to expose effects that cancel in the average; this splits a tool's contribution by operation versus observation for the same reason.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
