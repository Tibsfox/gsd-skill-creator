/**
 * Geometric Horizon Reliability Decay -- agent-systems concept (August-2026 arXiv scan, Integration & Evaluation wing).
 *
 * Source: arXiv:2609.01660 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/geometric-horizon-reliability-decay
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 184 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const geometricHorizonReliabilityDecay: RosettaConcept = {
  id: "agent-geometric-horizon-reliability-decay",
  name: "Geometric Horizon Reliability Decay",
  domain: 'agent-systems',
  description:
    "Agent task success decays geometrically with the number of dependent steps: one per-step reliability parameter governs the curve, and any value below 1 guarantees eventual collapse at a sufficiently long horizon. A controlled study (arXiv 2609.01660, 2026) measures this across nine models (six open models from 1.2B to 671B parameters and three deployed proprietary systems), four task families, five horizons and three context regimes. Per-step reliability rises with model scale but saturates well below 1 even for the strongest models; on the agentic tool-use task every model tested falls from near-perfect success to near zero within sixteen steps (n=10,664 analyzed trajectories). Degradation is driven by step count, not context length: bounding the context window steepens decay (logit slope -0.69 vs. -0.44, p=3x10-6). Projected reliability falls from 0.42 at GAIA-length horizons to 0.24 at hundred-step production horizons. Distinct from the long-range dependency benchmark, which shows performance falling with dependency depth: this adds a single-parameter law in step count that supports projection and budgeting. Implication for building agent systems: evaluate by horizon and budget per-step reliability for the target step count, not an aggregate pass rate.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-long-range-dependency",
      description: "The depth-tiered stress benchmark shows that performance falls as dependency chains lengthen; the geometric law adds a functional form in step count, governed by a single per-step reliability parameter.",
    },
    {
      type: "analogy",
      targetId: "agent-correlated-failure-reliability-composition",
      description: "Both treat reliability as a product of per-unit terms: the geometric law multiplies per-step reliability along a horizon, while correlated-failure composition warns that multiplying component reliabilities assumes an independence that shared models break.",
    },
    {
      type: "cross-reference",
      targetId: "agent-context-resident-state",
      description: "Context-resident state says an agent's early plan lives in its context and not in persistent hidden state; the horizon study fits that view, finding that bounding the context window steepens decay.",
    },
    {
      type: "cross-reference",
      targetId: "agent-test-time-scaling-inflection-point",
      description: "Geometric horizon reliability decay describes task success with one per-step reliability parameter, to be budgeted for the target step count, whereas the test-time scaling inflection point sets a per-session token budget where marginal Elo gains match an independent-sampling reference.",
    },
    {
      type: "cross-reference",
      targetId: "agent-harness-resource-theory",
      description: "Geometric horizon reliability decay is a single-parameter law measured in a controlled study, used to budget per-step reliability for a target step count; harness resource theory derives bounds from a formal machine model and budgets context capacity, persistent memory and verification interval.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
