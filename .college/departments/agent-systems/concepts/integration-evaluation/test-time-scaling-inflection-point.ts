/**
 * Test-Time Scaling Inflection Point -- agent-systems concept (September-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2609.15309 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/test-time-scaling-inflection-point
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 207 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const testTimeScalingInflectionPoint: RosettaConcept = {
  id: "agent-test-time-scaling-inflection-point",
  name: "Test-Time Scaling Inflection Point",
  domain: 'agent-systems',
  description:
    "How an agent converts test-time compute into solution quality is a measurable curve, and a session should end where that curve stops beating independent sampling. Elo-per-token analysis (arXiv 2609.15309, 2026) tracks the best solution found at each token budget and aggregates within-task orderings into Elo ratings with a Bradley-Terry model. Against an independent-sampling reference, for which Elo grows linearly with log compute, four general-purpose agents on four open-ended benchmarks (sessions of up to 100M tokens) can initially convert tokens into Elo faster, but their marginal gains eventually fall below that reference. The inflection point is the per-session budget where marginal Elo gains match the reference; on FrontierCS Polyomino Packing, splitting 100M tokens into parallel sessions of that size gained +264 Elo over one long session and +355 over ten short sessions. Distinct from geometric horizon reliability decay, a per-step law for task success over dependent steps: this measures quality per token against a sampling reference and sets a session budget. Implication for building agent systems: measure an agent's best-so-far curve against independent sampling, cap each session at the inflection point, and spend the rest on parallel sessions.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-geometric-horizon-reliability-decay",
      description: "Both fit a curve to agent performance over a long run: geometric decay models task success against the number of dependent steps, while this measures best-so-far solution quality against tokens spent.",
    },
    {
      type: "cross-reference",
      targetId: "agent-strategy-lock-in",
      description: "Strategy lock-in separates iterating within an established strategy from revising it; the inflection point gives a measured per-session budget beyond which continuing one session gains less than the independent-sampling reference.",
    },
    {
      type: "cross-reference",
      targetId: "token-budget",
      description: "The shipped skill tracks and enforces hard token limits per convoy and per agent; the scaling inflection point is a measured way to choose such a limit for one session.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
