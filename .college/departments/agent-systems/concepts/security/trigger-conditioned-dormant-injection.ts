/**
 * Trigger-Conditioned Dormant Injection -- agent-systems concept (September-2026 arXiv, Security & Governance wing).
 *
 * Source: arXiv:2609.22510 (2026).
 *
 * @module departments/agent-systems/concepts/security/trigger-conditioned-dormant-injection
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 214 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const triggerConditionedDormantInjection: RosettaConcept = {
  id: "agent-trigger-conditioned-dormant-injection",
  name: "Trigger-Conditioned Dormant Injection",
  domain: 'agent-systems',
  description:
    "An injected instruction need not act when read: phrased as a dormant conditional, it stays inert until an attacker-chosen trigger is met, separating ingestion from execution in time. The explosive prompt (arXiv 2609.22510, 2026) is such a payload, in effect a training-free, inference-time backdoor planted in a single piece of retrieved content. In trials on nine production agents (n=30 each) explosive prompts succeed in 43-83% of cases versus at most 3% for an imperative baseline, and a preference-optimized model that closes imperative injection entirely still executes 11.8% of them, every one at the trigger turn. Retraining detectors on explosive-prompt data cuts live tool-execution attack success from an undefended 34.3% to 7.5-8.1% for the encoder baselines; the DeFuse detector reaches 3.0% at a calibrated 5% false-positive budget, though it needs length-aware thresholds. Distinct from stored prompt injection, which covers a payload written into long-lived state and executed in a later session: this adds a conditional phrasing that defers execution inside one retrieved item. Implication for building agent systems: detect conditional structure at ingestion, because deployed injection defenses miss dormant payloads.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-stored-prompt-injection",
      description: "Stored injection separates planting from execution by writing the payload into long-lived state; the dormant conditional achieves a similar separation through phrasing alone, inside a single retrieved item.",
    },
    {
      type: "cross-reference",
      targetId: "skill-injection-guardian",
      description: "The shipped guardian neutralizes embedded instructions in untrusted files at ingest time; a dormant conditional is an instruction form that such an ingest-time pass has to recognize by structure, since it does not read as a direct command.",
    },
    {
      type: "analogy",
      targetId: "agent-prospective-memory",
      description: "Prospective memory is an agent recalling and acting on a latent constraint at the right moment without an explicit query; a dormant conditional turns that same deferred activation toward an attacker's instruction.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
