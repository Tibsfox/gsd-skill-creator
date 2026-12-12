/**
 * Model-Scaffold Variance Partition -- agent-systems concept (November-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2611.41619 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/model-scaffold-variance-partition
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 256 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const modelScaffoldVariancePartition: RosettaConcept = {
  id: "agent-model-scaffold-variance-partition",
  name: "Model-Scaffold Variance Partition",
  domain: 'agent-systems',
  description:
    "A coding agent is a language model inside a scaffold, and one resolve rate per agent cannot say how much belongs to each. A cross-classified explanatory item response model (arXiv 2611.41619, 2026) estimates the split: model, scaffold and the model-scaffold pair are crossed random effects on ability and tasks are random items, giving a variance partition and a likelihood ratio test of additivity. On 166 runs of SWE-bench Verified and 143 of Terminal-Bench 2.0, it finds model and scaffold largely confounded on all SWE-bench runs, because most models appear in only one scaffold. Where models and scaffolds cross, the model carries 81% to 91% of the ability variance, the scaffold 5% to 14% and the pair 4% to 5%. Ability is not strictly additive, yet model and scaffold predict a held-out run within 4 to 7 percentage points; adaptive testing recovers full-benchmark ability from 25 tasks with a correlation of .98. Distinct from harness as substrate, which describes the harness's responsibilities: this adds a statistical model that apportions measured ability and shows when a leaderboard cannot identify the split. Implication for building agent systems: run models in more than one scaffold before crediting either.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-harness-as-substrate",
      description: "Harness as substrate names the runtime responsibilities that make up a scaffold; the variance partition measures how much of an agent's benchmark ability the scaffold, the model and their pairing each carry.",
    },
    {
      type: "analogy",
      targetId: "agent-memory-ablation-identifiability-conditions",
      description: "Both state when a study design cannot answer its question: a memory ablation needs a workload with something informative to recall, and a model-scaffold split needs models that appear in more than one scaffold.",
    },
    {
      type: "analogy",
      targetId: "agent-tool-ablation-operational-perceptual-split",
      description: "Both divide one aggregate measurement into attributable parts: the ablation split separates a tool's operational effect from its perceptual effect, and the variance partition separates model, scaffold and pair contributions to ability.",
    },
    {
      type: "cross-reference",
      targetId: "agent-behavioral-signal-sign-reversal",
      description: "Where models and scaffolds cross, the variance partition credits the model with most ability variance, while behavioral signal sign reversal finds framework identity explaining more variation than LLM family, such as 64% of the between-configuration variance for mean turns against the LLM's 10%.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
