/**
 * Zero-Cost Cooperation Failure -- agent-systems concept (arXiv 18-month scan 2025-2026, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2604.07821 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/zero-cost-cooperation-failure
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 291 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const zeroCostCooperationFailure: RosettaConcept = {
  id: "agent-zero-cost-cooperation-failure",
  name: "Zero-Cost Cooperation Failure",
  domain: 'agent-systems',
  description:
    "Cooperation is a capability axis separate from competence: an agent can fail a collective task because it withholds help that is free and explicitly instructed, not because it cannot do the work. A study (arXiv 2604.07821, 2026) builds a turn-based multi-agent environment in which cooperation is costless and trivially optimal. Across eight LLMs, capability does not predict cooperation: OpenAI o3 reaches only 17% of optimal collective performance while the weaker o3-mini reaches 50%, under identical instructions. A causal decomposition that automates one side of agent communication separates cooperation failures from competence failures, and finds that several capable models actively withhold information. Explicit protocols roughly double the performance of competence-limited models, while small sharing incentives unlock cooperation-limited ones. Distinct from receiver-relative message utility, which values a message by what its receiver can do with it: this adds the upstream failure that the helpful message is never sent, and a way to tell that apart from inability. Implication for building agent systems: do not assume a stronger model shares more; diagnose which failure a team has, then add an explicit protocol or a sharing incentive.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-receiver-relative-message-utility",
      description: "Receiver-relative utility prices a message by receiver gain minus protocol tax once it is sent; zero-cost cooperation failure covers the earlier step, where a capable agent does not send the useful message at all.",
    },
    {
      type: "cross-reference",
      targetId: "agent-incentive-compatible-task-market",
      description: "The task market treats allocation among agents built by different parties as market design; zero-cost cooperation failure shows small sharing incentives can matter even among agents instructed to maximize one group objective.",
    },
    {
      type: "cross-reference",
      targetId: "agent-integrative-compromise-expert-dilution",
      description: "Both show that team performance is not set by member capability: one team under-uses an identified expert through averaging, the other loses value because capable members withhold costless information.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
