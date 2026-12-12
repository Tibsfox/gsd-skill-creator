/**
 * Integrative Compromise Expert Dilution -- agent-systems concept (arXiv 18-month scan 2025-2026, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2602.01011 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/integrative-compromise-expert-dilution
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 290 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const integrativeCompromiseExpertDilution: RosettaConcept = {
  id: "agent-integrative-compromise-expert-dilution",
  name: "Integrative Compromise Expert Dilution",
  domain: 'agent-systems',
  description:
    "A self-organizing team can know who its best member is and still underperform that member: leveraging expertise is a separate bottleneck from identifying it. A study (arXiv 2602.01011, 2026) tests whether self-organizing LLM teams match or exceed their best individual member across human-inspired and frontier ML benchmarks. Unlike human teams, LLM teams consistently fail to match their expert agent's performance, even when explicitly told who the expert is, incurring performance losses of up to 41.1% on ML benchmarks. Conversational analysis reveals a tendency toward integrative compromise, averaging expert and non-expert views instead of weighting expertise, which increases with team size and correlates negatively with performance. The same consensus-seeking improves robustness to adversarial agents, suggesting a trade-off. Distinct from team-scaling coverage conversion, which asks whether a workflow converts the chance that some agent is right: this names the deliberation mechanism that averages away an already identified expert, and its robustness benefit. Implication for building agent systems: when one member is known to be stronger, give its view explicit weight in the design instead of expecting open discussion to defer to it.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-team-scaling-coverage-conversion",
      description: "Coverage conversion separates a workflow's proposal coverage from the downstream step that must convert it; integrative compromise is a conversion failure inside free-form deliberation, where the expert's correct view is present and still averaged away.",
    },
    {
      type: "cross-reference",
      targetId: "agent-team-safety-responsibility-diffusion",
      description: "Both are team-level losses with no faulty member: responsibility diffusion leaves system-level safety unowned, and integrative compromise leaves the identified expert's judgment under-weighted as the team grows.",
    },
    {
      type: "analogy",
      targetId: "adaptive-systems-trust-weighted-bregman-consensus",
      description: "Trust-weighted consensus has agents with unequal trust replace their estimates round by round; integrative compromise is the observed LLM-team case where the effective weighting is close to an average instead of following expertise.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
