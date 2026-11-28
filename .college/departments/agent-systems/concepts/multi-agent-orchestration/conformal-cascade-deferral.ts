/**
 * Conformal Cascade Deferral -- agent-systems concept (July-2026 arXiv, Multi-Agent Orchestration wing).
 *
 * Source: arXiv:2607.25018 (2026).
 *
 * @module departments/agent-systems/concepts/multi-agent-orchestration/conformal-cascade-deferral
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 160 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const conformalCascadeDeferral: RosettaConcept = {
  id: "agent-conformal-cascade-deferral",
  name: "Conformal Cascade Deferral",
  domain: 'agent-systems',
  description:
    "A model cascade can decide when to defer without trusting raw confidence: accept a tier's answer when its calibrated conformal prediction set collapses to a single answer, and defer otherwise. Conformal Cascade (arXiv 2607.25018, 2026) replaces the confidence threshold tuned per model pair and domain with this set-size rule and gains a distribution-free, finite-sample guarantee: by a per-tier union bound, the prediction set at the accepting tier covers the correct answer with probability at least 1 - Kα for any user-specified α, tightening to 1 - α under a selection-preservation condition its marginal coverage results do not strictly imply. Expected cost is explicit in α and the calibration-set acceptance rate. On two-tier cascades from four open-weight model families across 18 multiple-choice benchmarks, it strictly improves over the strongest calibration-tuned heuristic cascade on the majority of family-benchmark pairs. Distinct from conformal prediction, which supplies calibrated sets with coverage: this turns set size into a routing rule with a cascade accuracy bound. Implication for building agent systems: on multiple-choice decisions, escalate on calibrated set size with only black-box API access and no training; open-ended generation awaits an answer-clustering step.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "data-science-conformal-prediction",
      description: "Builds directly on calibrated conformal prediction sets, reusing their distribution-free coverage and adding the singleton-or-not set size as the accept-or-defer signal between tiers of a model cascade.",
    },
    {
      type: "cross-reference",
      targetId: "trajectory-escalation-router",
      description: "The shipped router escalates from a cheap model after reading a partial trajectory; conformal deferral escalates on calibrated set size and attaches a finite-sample accuracy bound to that decision.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-recall-controlled-abort-cascade",
      description: "Both are calibrated cascades run against an explicit error budget: there per-round failure detectors abort episodes under recall budgets, here set size defers queries to a larger model under a user-specified error level α.",
    },
    {
      type: "cross-reference",
      targetId: "agent-checkability-gated-local-inference",
      description: "Conformal cascade deferral attaches a distribution-free, finite-sample guarantee to its set-size rule on multiple-choice decisions, whereas checkability-gated local inference supplies a task-level criterion for whether cheap-first is viable at all, escalating inputs its intrinsic checks leave unresolved.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
