/**
 * Error-Incoherence Bias-Variance -- ai-computation concept (arXiv 18-month scan 2025-2026, Alignment & Goal Stability wing).
 *
 * Source: arXiv:2601.23045 (2026).
 *
 * @module departments/ai-computation/concepts/error-incoherence-bias-variance
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 82 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const errorIncoherenceBiasVariance: RosettaConcept = {
  id: "ai-computation-error-incoherence-bias-variance",
  name: "Error-Incoherence Bias-Variance",
  domain: 'ai-computation',
  description:
    "A model's failures on a task can be split, over test-time randomness, into bias (a consistent wrong outcome) and variance (inconsistent outcomes), which separates systematically pursuing an unintended goal from being a hot mess whose actions further no goal. Error-incoherence (arXiv 2601.23045, 2026) is the fraction of a model's error on a task that stems from variance rather than bias in task outcome. Across all tasks and frontier models the authors measure, the longer models spend reasoning and taking actions, the more incoherent their failures become. The effect of model scale is experiment dependent, yet in several settings larger, more capable models are more incoherent than smaller ones, so scale alone seems unlikely to eliminate it. Distinct from goal drift, which covers an instructed objective being replaced by an alternative one: error-incoherence adds a measurement of how much of a failure is consistent at all. Implication for operating LLMs: repeat a failing long task before diagnosing it, because a failure that changes from run to run calls for variance reduction, not for a search for a hidden goal.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "ai-computation-goal-drift",
      description: "Goal drift describes an instructed objective being replaced by an alternative objective; error-incoherence measures how much of a model's failure is that kind of consistent wrong outcome and how much is run-to-run variance.",
    },
    {
      type: "analogy",
      targetId: "agent-prefix-determined-outcome-share",
      description: "Both split variation in a trajectory's outcome by resampling: the prefix-determined share splits it by the step at which it becomes fixed, error-incoherence splits error into bias and variance over test-time randomness.",
    },
    {
      type: "cross-reference",
      targetId: "agent-geometric-horizon-reliability-decay",
      description: "Geometric horizon decay says how often success is lost as dependent steps accumulate; error-incoherence says what the resulting failures look like, which become more variance-driven as reasoning and action lengthen.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
