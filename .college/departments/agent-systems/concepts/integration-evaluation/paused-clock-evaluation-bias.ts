/**
 * Paused Clock Evaluation Bias -- agent-systems concept (October-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2610.20665 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/paused-clock-evaluation-bias
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 235 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const pausedClockEvaluationBias: RosettaConcept = {
  id: "agent-paused-clock-evaluation-bias",
  name: "Paused Clock Evaluation Bias",
  domain: 'agent-systems',
  description:
    "When the environment keeps changing while an agent reasons and calls tools, the value of an action depends on when it arrives: an otherwise correct action may arrive too late. An evaluation that pauses the environment during inference treats deliberation as free, so its model ranking need not hold once the clock runs. RealtimeBench (arXiv 2610.20665, 2026) evaluates agents on 180 tasks across six game types while games continue running during inference; in paired evaluations GPT-6.1-sol outperforms the faster Jev when games are paused but falls behind when they keep running, a reversal shown for one model pair. TORSI, the paper's remedy, has a slow teacher write instructions between attempts for a fast student that acts without teacher calls during gameplay; two rounds raise Jev's average test score from 13.51 to 24.19 on a 0-100 progress scale. Distinct from infrastructure-aware orchestration, which treats latency as a serving cost to trade against accuracy: here inference delay changes the environment state the action lands in. Implication for building agent systems: score agents with the environment running, and move slow deliberation between attempts.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-infrastructure-aware-orchestration",
      description: "Infrastructure-aware orchestration responds to the live state of the serving infrastructure and treats latency as a serving cost; the paused-clock bias adds that delay changes the environment state an action lands in.",
    },
    {
      type: "analogy",
      targetId: "agent-fast-slow-coevolution",
      description: "TORSI's slow teacher and fast student separate deliberation from action across two timescales, the same two-cadence shape as that concept's fast and slow learning loops, applied to keep reasoning off the live path.",
    },
    {
      type: "cross-reference",
      targetId: "agent-evaluator-validity-audit",
      description: "Both treat the evaluation setup as a fallible artifact: the validity audit examines a benchmark's scoring harness, while the paused clock is an environment setting that can reverse a model ranking.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
