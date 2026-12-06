/**
 * Known-Ordering Benchmark Anchors -- agent-systems concept (November-2026 arXiv, Integration & Evaluation wing).
 *
 * Source: arXiv:2611.18890 (2026).
 *
 * @module departments/agent-systems/concepts/integration-evaluation/known-ordering-benchmark-anchors
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 258 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const knownOrderingBenchmarkAnchors: RosettaConcept = {
  id: "agent-known-ordering-benchmark-anchors",
  name: "Known-Ordering Benchmark Anchors",
  domain: 'agent-systems',
  description:
    "A benchmark can be screened without per-task human labels by requiring it to reproduce orderings already known, such as models of known relative strength. Benchmark Factory (arXiv 2611.18890, 2026), a meta-agent loop with human checkpoints, repairs benchmark candidates until they clear such quality anchors. On configurations never used to build them, its benchmarks ranked Claude Opus 4.7 at high reasoning effort above low effort (60.6% vs. 54.4% of tasks passed, p=0.002) and GPT-5.5 above GPT-5.4 (65.8% vs. 60.5%, p=0.004); 9 of the 10 per-cohort comparisons pointed the same way. The anchors were themselves tested: a deliberately trivial benchmark failed them, five broken graders failed them, and with model labels shuffled so that no true ordering existed, random redraws of a candidate passed in at most 1.4% of simulations. Distinct from the evaluator validity audit, which certifies a scoring harness against expert review: this adds a label-free anchor, agreement with known orderings, with negative controls. Implication for building agent systems: require a private benchmark to reproduce known orderings before trusting it, and treat a pass as necessary, not sufficient.",
  panels: new Map(),
  relationships: [
    {
      type: "cross-reference",
      targetId: "agent-evaluator-validity-audit",
      description: "The evaluator validity audit treats a benchmark's scoring harness as a fallible artifact to be audited; known-ordering anchors screen a whole benchmark, tasks and grader together, by whether it reproduces orderings already known.",
    },
    {
      type: "analogy",
      targetId: "agent-anchored-metric-co-evolution",
      description: "Both keep an evaluation instrument trustworthy by tying it to a fixed reference: there an evolving grader stays anchored, here a newly built benchmark must agree with models of known relative strength.",
    },
    {
      type: "cross-reference",
      targetId: "agent-version-dependent-judge-error",
      description: "A fixed judge's error varies with the agent it scores, so a judged comparison of an upgrade can mislead; known-ordering anchors check whether a benchmark and its grader recover an ordering established beforehand.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
