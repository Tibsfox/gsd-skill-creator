/**
 * Verification Discount Trust Measure -- agent-systems concept (arXiv 18-month scan 3 2025-2026, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2606.14923 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/verification-discount-trust-measure
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 308 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const verificationDiscountTrustMeasure: RosettaConcept = {
  id: "agent-verification-discount-trust-measure",
  name: "Verification Discount Trust Measure",
  domain: 'agent-systems',
  description:
    "Trust between agents can be measured behaviorally: when checking a teammate's work is costly and trusting a wrong answer can be fatal, the drop in verification relative to a memoryless copy of the same model measures trust. A study (arXiv 2606.14923, 2026) applies it to six frontier model snapshots in a cooperative survival game. Paired with a consistently reliable teammate, four snapshots (Claude Opus 4.6, Claude Sonnet 4.6, GPT-5.1 and Gemini 3.1 Pro) reduce verification by roughly 60-85%, while two smaller snapshots show little or no such adjustment. Failures reverse the discount; some models refocus scrutiny on the culprit, others grow cautious toward the entire team. Recovery is slower than formation, and clustered failures sustain suspicion far longer than the same number spread apart. Trust-forming models decide more quickly and earn higher payoffs in that environment, while persistent over-verification is associated with indecision rather than safety. Distinct from dynamic autonomy, which adjusts the autonomy a human grants an agent, this measures trust between agents and its slow recovery. Implication for building agent systems: measure each model's trust disposition before deployment and govern toward calibrated verification, not maximal suspicion.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "agent-dynamic-autonomy",
      description: "Both treat trust as a quantity updated by observed outcomes: dynamic autonomy tightens or loosens what a human lets an agent do, the verification discount measures how far one agent stops checking another.",
    },
    {
      type: "cross-reference",
      targetId: "agent-team-safety-responsibility-diffusion",
      description: "Responsibility diffusion explains team members checking less because no one owns system safety; the verification discount gives a behavioral baseline, a memoryless copy, against which any drop in a teammate's checking can be measured.",
    },
    {
      type: "cross-reference",
      targetId: "redundancy-independence-check",
      description: "The shipped skill asks what a second checker adds when it shares failure modes with the maker; the verification discount adds that a checking agent may verify far less once its teammate has proved reliable.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
