/**
 * Behavioral Signal Sign Reversal -- agent-systems concept (arXiv 18-month scan 2025-2026, Integration & Evaluation wing).
 *
 * Source: arXiv:2605.18332 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/behavioral-signal-sign-reversal
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 288 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const behavioralSignalSignReversal: RosettaConcept = {
  id: "agent-behavioral-signal-sign-reversal",
  name: "Behavioral Signal Sign Reversal",
  domain: 'agent-systems',
  description:
    "The correlation between an observable trajectory feature and task success is a property of the agent configuration, not of the feature: the same signal can carry opposite meaning under different model-plus-framework pairings. A cross-framework analysis (arXiv 2605.18332, 2026) of 64,380 SWE-bench runs from 126 agent configurations spanning 43 frameworks measures one behavior-outcome effect per configuration. On most signals configurations disagree in direction, not merely in magnitude: 47 configurations resolve more issues when their error rate is lower, while 48 resolve more when it is higher, and five other continuous features and three of seven binary patterns from prior SE literature show similar disagreement. Framework identity accounts for more of the variation than LLM family: for mean turns, framework explains 64% of the between-configuration variance against the LLM's 10%. Distinct from the model-scaffold variance partition, which apportions a resolve rate between model and scaffold: this adds that the direction of a behavior-outcome rule itself changes across configurations. Implication for building agent systems: validate a trajectory heuristic on the configuration it will run under before acting on it.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-model-scaffold-variance-partition",
      description: "The variance partition splits one resolve rate between language model and scaffold; sign reversal shows the scaffold also changes which direction a trajectory feature points, so a behavioral rule derived under one scaffold may not transfer to another.",
    },
    {
      type: "cross-reference",
      targetId: "agent-trace-corpus-behavior-automaton",
      description: "The behavior automaton recovers structure visible only across a trace corpus; sign reversal warns that outcome associations read from such cross-run structure hold only for the configurations that produced the corpus.",
    },
    {
      type: "analogy",
      targetId: "agent-version-dependent-judge-error",
      description: "Both deny that a measuring instrument is invariant to the agent measured: a frozen judge's error depends on the agent it scores, and a behavioral signal's meaning depends on the configuration that emits it.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
