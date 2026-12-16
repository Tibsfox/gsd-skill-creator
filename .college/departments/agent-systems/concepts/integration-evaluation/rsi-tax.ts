/**
 * RSI Tax -- agent-systems concept (self-improving agents 2026-12, Integration & Evaluation wing).
 *
 * Source: arXiv:2611.13524, arXiv:2610.22466 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/rsi-tax
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 322 * 2 * Math.PI / 61;
const radius = 0.65;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const rsiTax: RosettaConcept = {
  id: "agent-rsi-tax",
  name: "RSI Tax",
  domain: 'agent-systems',
  description:
    "A self-improvement procedure is worth adopting only if its gain survives end-to-end accounting, with tokens spent improving the agent counted beside tokens spent serving tasks. The RSI Tax is that improvement cost, rejected updates included, measured on continual task streams in which each task is scored before its feedback is used (arXiv 2611.13524, 2026). Across six methods and two language models, a bounded-note baseline, Simple Reflection with Notes, matches or exceeds the observed accuracy of Meta-Harness, EvoSkill and RRSI with mean total-token savings of 65.6-71.0%. For those three methods verification accounts for 74.8-93.6% of the aggregate tax, the tax exceeds task-execution cost in all four settings, and 23.70% to 52.78% of it is associated with states or artifacts not used in later tasks. Gains need scrutiny too: Harness-Delta Attribution splits a harness-evolution gain into overfitting, test-time scaling and a residual that only upper-bounds generalizable improvement; across 21 settings with significant search-set gains overfitting and test-time scaling account for 54% and 14% of the gain on average (arXiv 2610.22466, 2026). Distinct from improvement dynamics forecasting, which predicts a modification's task-level outcomes before paying to evaluate it, this charges the whole improvement process against the deployed gain. Implication for building agent systems: report self-improvement as net gain per total token, against a cheap note baseline and a compute-matched control.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-improvement-dynamics-forecasting",
      description: "Improvement dynamics forecasting predicts a modification's task-level outcomes before paying to evaluate it; the RSI Tax measures what such evaluation costs, finding verification is 74.8-93.6% of the aggregate tax for three costly methods.",
    },
    {
      type: "analogy",
      targetId: "agent-harness-resource-theory",
      description: "Harness resource theory charges explicitly for harness-level resources at a fixed model; the RSI Tax applies the same charging to the self-improvement process, splitting its tokens into verification, exploration and writing.",
    },
    {
      type: "cross-reference",
      targetId: "agent-test-time-scaling-inflection-point",
      description: "The inflection point measures when extra tokens stop beating independent sampling; Harness-Delta Attribution compute-matches the baseline harness so that gains reproducible by test-time compute alone are not credited to evolution.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
