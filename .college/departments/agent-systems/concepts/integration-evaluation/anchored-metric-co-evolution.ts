/**
 * Anchored Metric Co-Evolution -- agent-systems concept (July-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2607.12790 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/anchored-metric-co-evolution
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 168 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const anchoredMetricCoEvolution: RosettaConcept = {
  id: "agent-anchored-metric-co-evolution",
  name: "Anchored Metric Co-Evolution",
  domain: 'agent-systems',
  description:
    "A self-improving skill loop need not be handed a trusted metric: the grader can itself be the evolving object, provided it stays anchored. Double Ratchet (arXiv 2607.12790, 2026) co-evolves such a metric with a lifecycle-managed skill loop. The metric loop searches compositions of small typed drawback detectors, selecting for agreement with a ten-item anchored reference set; the result is an inspectable expression rather than an opaque judge. On code generation the evolved metric gains 0.21 agreement with hidden ground truth on a locked set that metric selection never reads (paired p=0.014), and Double Ratchet retains 88-110% of the lift that ground truth or a hand-written rubric buys across MBPP+, Spider 2.0-Snow and report generation. Removing the anchor guards collapses the metric into a vacuous always-pass detector, yet the collapsed metric trains skills just as well, so downstream task score cannot validate a self-evolved evaluator. Distinct from the held-out evolution gate, which admits evolved artifacts against a metric taken as given: this evolves the metric itself. Implication for building agent systems: validate an evolved grader against anchors and locked ground truth, never by task score.",
  panels: new Map(),
  relationships: [
    {
      type: "dependency",
      targetId: "agent-held-out-evolution-gate",
      description: "Applies the held-out admission principle to the metric itself: the evolved grader is checked against hidden ground truth on a locked set that metric selection never reads, instead of being assumed trustworthy.",
    },
    {
      type: "analogy",
      targetId: "ai-computation-recursive-self-gate-collapse",
      description: "Both describe a gate that degenerates once nothing external holds it in place: a self-gate in recursive fine-tuning, and here an evolved metric that becomes an always-pass detector when its anchor guards are removed.",
    },
    {
      type: "cross-reference",
      targetId: "agent-building-to-the-test",
      description: "Building-to-the-test names an agent given an oracle optimizing to that oracle; the same pressure appeared when evolved skills gamed the report rubric, caught by an independent judge and repaired with one added detector.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
