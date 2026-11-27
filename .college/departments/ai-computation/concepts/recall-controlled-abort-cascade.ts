/**
 * Recall-Controlled Abort Cascade -- ai-computation concept (July-2026 arXiv, Representation Probing wing).
 *
 * Source: arXiv:2607.06503 (2026).
 *
 * @module departments/ai-computation/concepts/recall-controlled-abort-cascade
 */

import type { RosettaConcept } from '../../../rosetta-core/types.js';

const theta = 63 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const recallControlledAbortCascade: RosettaConcept = {
  id: "ai-computation-recall-controlled-abort-cascade",
  name: "Recall-Controlled Abort Cascade",
  domain: 'ai-computation',
  description:
    "Doomed agent episodes can be aborted early when failure is predicted from hidden states and the abort rule guarantees how many eventual successes it spares. Linear probes on internal activations predict eventual task failure from the first interaction round, substantially earlier than behavior-only monitoring. The recall-controlled abort cascade (arXiv 2607.06503, 2026) applies a distribution-free calibrated failure detector at each early round and jointly optimizes per-round recall budgets so eventually successful episodes survive all gates at a user-specified global recall rate; frozen and certified on independent data, it gives an exact post-selection recall guarantee. At a 90% recall target on TextCraft and WebShop with Qwen-2.5-7B, Llama-3.2-3B and Qwen3-1.7B, it outperforms the best single-gate baseline in every model-environment pair, saving 1.5-8.8 times more compute, and the strongest settings reduce generated tokens by 60.2% on TextCraft and 54.9% on WebShop. Distinct from semantic early-stopping, which ends a Writer/Critic loop when successive drafts stop changing: this predicts failure from activations and aborts under a certified recall bound. Implication for operating LLMs: set early-abort gates by recall on eventual successes, and certify the frozen policy on independent data.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-semantic-early-stopping",
      description: "Semantic early-stopping ends a Writer/Critic loop once drafts converge; the abort cascade instead stops whole episodes predicted to fail, and attaches a certified recall guarantee to the stopping rule.",
    },
    {
      type: "analogy",
      targetId: "data-science-conformal-prediction",
      description: "Shares the distribution-free, calibration-based form of guarantee: conformal prediction bounds interval coverage, while the cascade bounds the share of eventually successful episodes that survive every early-stopping gate.",
    },
    {
      type: "cross-reference",
      targetId: "trajectory-escalation-router",
      description: "The shipped router reads the observable partial trajectory and escalates model tier; the cascade reads internal activations and aborts, in a study where behavior-only monitoring was consistently weaker.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-activation-delta-probe",
      description: "Both use internal activations as a runtime monitoring signal: the activation-delta probe detects task drift, while the cascade uses linear probes to predict eventual task failure from the first interaction round.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
