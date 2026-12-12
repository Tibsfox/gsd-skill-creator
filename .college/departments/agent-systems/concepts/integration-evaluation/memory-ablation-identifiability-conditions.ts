/**
 * Memory Ablation Identifiability Conditions -- agent-systems concept (October-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2610.07782 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/memory-ablation-identifiability-conditions
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 236 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const memoryAblationIdentifiabilityConditions: RosettaConcept = {
  id: "agent-memory-ablation-identifiability-conditions",
  name: "Memory Ablation Identifiability Conditions",
  domain: 'agent-systems',
  description:
    "An ablation can show a persistent memory tier's benefit only if the workload gives recall something informative to retrieve; otherwise a null may be structural. On one three-tier agent architecture (arXiv 2610.07782, 2026), decomposing inference across agents delivers (peak KV working set 14.3 MiB per query against 35.5 and 35.3 MiB for baselines) but the persistent tier does not: across eight controlled dataset pairs at n=100 per arm it costs +0.368 MiB of peak cache with no detectable accuracy change (+0.015, 95% CI [-0.011, +0.046]). The authors argue single-question benchmarks give each item its own evidence and score it independently, and correctness requires resetting stored traces between conditions. Reaching the null took four measurement corrections, three inflating the apparent benefit, none visible in the results table; the paper states conditions a memory ablation must satisfy. Distinct from auditing a benchmark's scoring harness, which examines the scorer: this asks whether the experiment's design leaves any memory effect to detect. Implication for building agent systems: check that one item's stored trace can inform another before trusting a memory ablation, and note that a gain on independent items may indicate a defect in the ablation.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-evaluator-validity-audit",
      description: "The validity audit treats a benchmark's scoring harness as fallible; these conditions examine the experiment's design, asking whether item independence and trace resets leave any memory effect for a scorer to detect.",
    },
    {
      type: "analogy",
      targetId: "agent-counterfactual-audit",
      description: "Both judge a component by comparing runs with and without it; the counterfactual audit does so for a skill, while these conditions add a requirement on the workload before a memory comparison is informative.",
    },
    {
      type: "cross-reference",
      targetId: "agent-memory-depth",
      description: "Memory depth separates durable, goal-conditioned memory from retrieval access; the identifiability conditions ask whether a benchmark's items depend on each other enough for an ablation to show such memory helping.",
    },
    {
      type: "cross-reference",
      targetId: "agent-delivered-memory-use-audit",
      description: "The identifiability conditions ask whether an ablation's design leaves any memory effect to detect, whereas the delivered memory use audit works inside one recorded trajectory, comparing each memory delivery with what the agent could already see and following it through later actions.",
    },
    {
      type: "cross-reference",
      targetId: "agent-experience-memory-reference-leakage",
      description: "The identifiability conditions require resetting stored traces between conditions and checking that one item's stored trace can inform another, while experience memory reference leakage asks for held-out tasks split by target group and a model-free copy baseline beside any memory gain.",
    },
    {
      type: "cross-reference",
      targetId: "agent-retention-selection-disentanglement",
      description: "These conditions ask whether a workload leaves any memory effect for an ablation to detect, while retention selection disentanglement splits a reported memory gain into what was retained, what was selected once a query appeared, and what history was accessible.",
    },
    {
      type: "cross-reference",
      targetId: "agent-retrieval-level-positivity-violation",
      description: "Where the ablation identifiability conditions guard a memory ablation by resetting stored traces between conditions and checking that one item's trace can inform another, retrieval-level positivity violation is repaired by intervening on retrieval, reserving context slots for memories sampled with known propensities.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
